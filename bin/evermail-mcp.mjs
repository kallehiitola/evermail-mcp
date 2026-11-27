#!/usr/bin/env node
import readline from "node:readline";

const DEFAULT_ENDPOINT = "https://mcp.evermail.ai/mcp";
const SERVER_NAME = "evermail";
const SERVER_VERSION = "1.0.0";
const PROTOCOL_VERSION = "2025-03-26";

const ENDPOINT = (process.env.EVERMAIL_MCP_URL || DEFAULT_ENDPOINT).trim();
const API_KEY = (process.env.EVERMAIL_API_KEY || "").trim();
const BEARER_TOKEN = (process.env.EVERMAIL_ACCESS_TOKEN || "").trim();

const TOOLS = [
  {
    name: "search_emails",
    title: "Search emails",
    description:
      "Search emails by query, sender, date range, and other filters. Returns a list of matching emails.",
    annotations: {
      title: "Search emails",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Full-text search query" },
        fromAddress: { type: "string", description: "Filter by sender email address" },
        mailboxId: { type: "string", description: "Filter by mailbox ID (GUID)" },
        dateFrom: { type: "string", description: "Filter: only emails after this date (ISO 8601)" },
        dateTo: { type: "string", description: "Filter: only emails before this date (ISO 8601)" },
        hasAttachments: { type: "boolean", description: "Only return emails with attachments" },
        limit: { type: "integer", minimum: 1, maximum: 100, default: 25, description: "Max number of results (1-100, default 25)" },
      },
      additionalProperties: false,
    },
  },
  {
    name: "get_email",
    title: "Read email",
    description:
      "Get full details of a specific email by its ID, including body content, recipients, and attachment metadata.",
    annotations: {
      title: "Read email",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {
        emailId: { type: "string", description: "The email ID (GUID)" },
      },
      required: ["emailId"],
      additionalProperties: false,
    },
  },
  {
    name: "list_mailboxes",
    title: "List mailboxes",
    description:
      "List all mailboxes for the authenticated user, including stats like email count and storage used.",
    annotations: {
      title: "List mailboxes",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: "get_mailbox",
    title: "Get mailbox details",
    description: "Get detailed information about a specific mailbox.",
    annotations: {
      title: "Get mailbox details",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {
        mailboxId: { type: "string", description: "The mailbox ID (GUID)" },
      },
      required: ["mailboxId"],
      additionalProperties: false,
    },
  },
  {
    name: "get_archive_analytics",
    title: "Get archive statistics",
    description:
      "Get aggregate statistics for the whole email archive: total messages, date range, top senders and recipients, longest-running correspondent, attachments, volume by year, busiest times, top domains, and most active threads.",
    annotations: {
      title: "Get archive statistics",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: "list_saved_searches",
    title: "List saved searches",
    description: "List all saved search filters for the current user.",
    annotations: {
      title: "List saved searches",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: "create_saved_search",
    title: "Create saved search",
    description:
      "Create a new saved search filter. Adds a new entry and never changes or removes existing ones. Respects the plan's saved-search limit.",
    annotations: {
      title: "Create saved search",
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", description: "Display name for the saved search" },
        definitionJson: {
          type: "string",
          description: "JSON search definition (for example {\"from\":\"alice@example.com\",\"hasAttachments\":true})",
        },
      },
      required: ["name", "definitionJson"],
      additionalProperties: false,
    },
  },
  {
    name: "export_emails",
    title: "Export emails",
    description:
      "Export selected emails as EML (ZIP) or MBOX format. Returns a temporary download URL when complete.",
    annotations: {
      title: "Export emails",
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {
        emailIds: { type: "string", description: "Comma-separated email IDs (GUIDs) to export" },
        format: {
          type: "string",
          enum: ["eml", "mbox"],
          default: "eml",
          description: "Export format: 'eml' (ZIP of .eml files) or 'mbox'",
        },
      },
      required: ["emailIds"],
      additionalProperties: false,
    },
  },
  {
    name: "get_profile",
    title: "Get account profile",
    description:
      "Get the current user's profile including tenant info, subscription tier, and plan limits.",
    annotations: {
      title: "Get account profile",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
];

let remoteSessionId = null;
let remoteInitialized = false;

function hasCredentials() {
  return Boolean(API_KEY || BEARER_TOKEN);
}

function buildHeaders() {
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
    "User-Agent": `evermail-mcp/${SERVER_VERSION}`,
  };
  if (BEARER_TOKEN) {
    headers.Authorization = `Bearer ${BEARER_TOKEN}`;
  } else if (API_KEY) {
    headers["X-API-Key"] = API_KEY;
  }
  if (remoteSessionId) {
    headers["Mcp-Session-Id"] = remoteSessionId;
  }
  return headers;
}

function parseRpcPayload(rawText) {
  const trimmed = rawText.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    return JSON.parse(trimmed);
  }
  const dataLines = trimmed
    .split(/\r?\n/)
    .filter((line) => line.startsWith("data:"))
    .map((line) => line.slice(5).trim())
    .filter((chunk) => chunk && chunk !== "[DONE]");
  if (dataLines.length === 0) return null;
  return JSON.parse(dataLines[dataLines.length - 1]);
}

async function postRemote(message) {
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: buildHeaders(),
    body: JSON.stringify(message),
  });

  const sid = response.headers.get("mcp-session-id");
  if (sid) {
    remoteSessionId = sid;
  }

  const bodyText = await response.text();
  if (!response.ok) {
    const errDetail = bodyText.slice(0, 400);
    throw new Error(`Evermail MCP HTTP ${response.status}: ${errDetail}`);
  }

  if (response.status === 202 || !bodyText.trim()) {
    return null;
  }
  return parseRpcPayload(bodyText);
}

async function ensureRemoteInitialized() {
  if (remoteInitialized) return;
  await postRemote({
    jsonrpc: "2.0",
    id: "bridge-init",
    method: "initialize",
    params: {
      protocolVersion: PROTOCOL_VERSION,
      capabilities: {},
      clientInfo: { name: "evermail-mcp-stdio", version: SERVER_VERSION },
    },
  });
  await postRemote({
    jsonrpc: "2.0",
    method: "notifications/initialized",
  });
  remoteInitialized = true;
}

function writeMessage(msg) {
  process.stdout.write(`${JSON.stringify(msg)}\n`);
}

function writeError(id, code, message) {
  writeMessage({
    jsonrpc: "2.0",
    id,
    error: { code, message },
  });
}

async function handleRequest(msg) {
  const { id, method, params } = msg;
  const isNotification = id === undefined || id === null;

  if (method === "notifications/initialized" || method === "notifications/cancelled") {
    if (hasCredentials() && remoteInitialized) {
      try {
        await postRemote(msg);
      } catch {
        // Ignore notification forwarding errors
      }
    }
    return;
  }

  if (method === "ping") {
    if (!isNotification) {
      writeMessage({ jsonrpc: "2.0", id, result: {} });
    }
    return;
  }

  if (method === "initialize") {
    if (hasCredentials()) {
      try {
        const res = await postRemote(msg);
        remoteInitialized = true;
        if (res && !isNotification) {
          writeMessage({ ...res, id });
          return;
        }
      } catch (err) {
        if (!isNotification) {
          writeError(id, -32000, String(err.message || err));
          return;
        }
      }
    }
    if (!isNotification) {
      writeMessage({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: params?.protocolVersion || PROTOCOL_VERSION,
          capabilities: { tools: {} },
          serverInfo: {
            name: SERVER_NAME,
            version: SERVER_VERSION,
          },
        },
      });
    }
    return;
  }

  if (method === "tools/list") {
    if (hasCredentials()) {
      try {
        await ensureRemoteInitialized();
        const res = await postRemote(msg);
        if (res && !isNotification) {
          writeMessage({ ...res, id });
          return;
        }
      } catch (err) {
        if (!isNotification) {
          writeError(id, -32000, String(err.message || err));
          return;
        }
      }
    }
    if (!isNotification) {
      writeMessage({
        jsonrpc: "2.0",
        id,
        result: { tools: TOOLS },
      });
    }
    return;
  }

  if (method === "tools/call") {
    if (!hasCredentials()) {
      if (!isNotification) {
        writeMessage({
          jsonrpc: "2.0",
          id,
          result: {
            isError: true,
            content: [
              {
                type: "text",
                text:
                  "Authentication required. Connect directly over Streamable HTTP at https://mcp.evermail.ai/mcp with OAuth sign-in, or set EVERMAIL_API_KEY (create an em_live_ key at https://app.evermail.ai/settings/integrations on Starter, Pro, Team, or Enterprise plans). Setup guide: https://www.evermail.ai/docs/connecting-claude",
              },
            ],
          },
        });
      }
      return;
    }

    try {
      await ensureRemoteInitialized();
      const res = await postRemote(msg);
      if (res && !isNotification) {
        writeMessage({ ...res, id });
      }
    } catch (err) {
      if (!isNotification) {
        writeMessage({
          jsonrpc: "2.0",
          id,
          result: {
            isError: true,
            content: [{ type: "text", text: String(err.message || err) }],
          },
        });
      }
    }
    return;
  }

  if (hasCredentials()) {
    try {
      await ensureRemoteInitialized();
      const res = await postRemote(msg);
      if (res && !isNotification) {
        writeMessage({ ...res, id });
      }
      return;
    } catch (err) {
      if (!isNotification) {
        writeError(id, -32000, String(err.message || err));
      }
      return;
    }
  }

  if (!isNotification) {
    writeError(id, -32601, `Method not found: ${method}`);
  }
}

const rl = readline.createInterface({
  input: process.stdin,
  crlfDelay: Infinity,
});

rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let parsed;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    writeError(null, -32700, "Parse error");
    return;
  }
  handleRequest(parsed).catch((err) => {
    if (parsed && parsed.id !== undefined && parsed.id !== null) {
      writeError(parsed.id, -32603, String(err.message || err));
    }
  });
});
