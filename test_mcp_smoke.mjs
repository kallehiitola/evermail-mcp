import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const binPath = path.join(__dirname, "bin", "evermail-mcp.mjs");
const endpoint = process.env.EVERMAIL_MCP_URL || "https://mcp.evermail.ai/mcp";

const expectedTools = [
  "search_emails",
  "get_email",
  "list_mailboxes",
  "get_mailbox",
  "get_archive_analytics",
  "list_saved_searches",
  "create_saved_search",
  "export_emails",
  "get_profile",
];

// 1. Verify live RFC 9728 protected-resource metadata and OAuth 401 challenge on mcp.evermail.ai
const metaRes = await fetch("https://mcp.evermail.ai/.well-known/oauth-protected-resource");
if (!metaRes.ok) {
  throw new Error(`Expected 200 from oauth-protected-resource, got ${metaRes.status}`);
}
const meta = await metaRes.json();
if (meta.resource !== "https://mcp.evermail.ai" || !Array.isArray(meta.authorization_servers)) {
  throw new Error(`Unexpected protected-resource metadata: ${JSON.stringify(meta)}`);
}

const probeRes = await fetch(endpoint, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
  },
  body: JSON.stringify({
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "smoke", version: "1.0.0" } },
  }),
});
const wwwAuth = probeRes.headers.get("www-authenticate") || "";
if (probeRes.status !== 401 || !wwwAuth.includes("resource_metadata")) {
  throw new Error(`Expected 401 OAuth challenge from ${endpoint}, got ${probeRes.status} (${wwwAuth})`);
}

// 2. Verify local stdio bridge initialize, ping, tools/list, and unauthenticated call error
const child = spawn(process.execPath, [binPath], {
  env: { ...process.env, EVERMAIL_API_KEY: "", EVERMAIL_ACCESS_TOKEN: "", EVERMAIL_MCP_URL: endpoint },
  stdio: ["pipe", "pipe", "pipe"],
});

let buf = "";
const pending = new Map();

child.stdout.on("data", (chunk) => {
  buf += chunk.toString("utf8");
  while (buf.includes("\n")) {
    const idx = buf.indexOf("\n");
    const line = buf.slice(0, idx).trim();
    buf = buf.slice(idx + 1);
    if (!line) continue;
    const msg = JSON.parse(line);
    const resolver = pending.get(msg.id);
    if (resolver) {
      pending.delete(msg.id);
      resolver(msg);
    }
  }
});

function rpc(id, method, params = {}) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Timeout waiting for ${method}`)), 15000);
    pending.set(id, (msg) => {
      clearTimeout(timer);
      resolve(msg);
    });
    child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id, method, params })}\n`);
  });
}

try {
  const init = await rpc(1, "initialize", {
    protocolVersion: "2025-03-26",
    capabilities: {},
    clientInfo: { name: "smoke", version: "1.0.0" },
  });
  if (init.result?.serverInfo?.name !== "evermail") {
    throw new Error(`Unexpected serverInfo: ${JSON.stringify(init)}`);
  }

  const ping = await rpc(2, "ping");
  if (!ping.result) {
    throw new Error(`Ping failed: ${JSON.stringify(ping)}`);
  }

  const list = await rpc(3, "tools/list");
  const tools = list.result?.tools || [];
  const names = tools.map((t) => t.name);
  if (names.length !== expectedTools.length || !expectedTools.every((n) => names.includes(n))) {
    throw new Error(`Expected ${expectedTools.join(",")}, got ${names.join(",")}`);
  }
  for (const t of tools) {
    if (!t.annotations || typeof t.annotations.readOnlyHint !== "boolean") {
      throw new Error(`Missing MCP tool annotations on ${t.name}`);
    }
  }

  const unauthCall = await rpc(4, "tools/call", { name: "list_mailboxes", arguments: {} });
  if (!unauthCall.result?.isError || !(unauthCall.result?.content?.[0]?.text || "").includes("https://mcp.evermail.ai/mcp")) {
    throw new Error(`Unexpected unauthenticated call response: ${JSON.stringify(unauthCall)}`);
  }

  console.log(`EVERMAIL_MCP_SMOKE_OK tools=${names.length} live_oauth_challenge=401`);
} finally {
  child.kill();
}
