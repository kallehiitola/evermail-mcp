# Evermail MCP Server (`evermail-mcp`)

[![Evermail MCP connector](https://glama.ai/mcp/connectors/ai.evermail/mcp/badges/score.svg)](https://glama.ai/mcp/connectors/ai.evermail/mcp)
[![kallehiitola/evermail-mcp MCP server](https://glama.ai/mcp/servers/kallehiitola/evermail-mcp/badges/score.svg)](https://glama.ai/mcp/servers/kallehiitola/evermail-mcp)
[![Official MCP Registry](https://img.shields.io/badge/MCP%20Registry-ai.evermail%2Fmcp-blue)](https://registry.modelcontextprotocol.io/v0/servers?search=ai.evermail%2Fmcp)

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-kallehiitola-evermail-mcp-4298e3ac/badge.svg)](https://www.tensorblock.co/mcp/servers/github-kallehiitola-evermail-mcp-4298e3ac)

Official **Model Context Protocol (MCP)** server and zero-dependency stdio bridge for [Evermail](https://www.evermail.ai), letting **Claude, Claude Code, Cursor, VS Code, Windsurf, Cline, and the OpenAI Responses API** search, read, analyze, and export your uploaded email archives (**PST, OST, MBOX, EML, and Google Takeout**) directly inside a conversation.

- **Hosted Streamable HTTP Endpoint:** `https://mcp.evermail.ai/mcp`
- **Official MCP Registry ID:** `ai.evermail/mcp`
- **Documentation:** [Connecting Evermail to Claude](https://www.evermail.ai/docs/connecting-claude)
- **Glama Connector Listing:** [glama.ai/mcp/connectors/ai.evermail/mcp](https://glama.ai/mcp/connectors/ai.evermail/mcp)

## What is Evermail?

Evermail (evermail.ai) is an email archive search service run by Ludoitte Oy in Finland. You upload old email archive files (PST, OST, MBOX, EML, MSG or a Google Takeout export), Evermail stores and processes them in the EU, and you search years of email in your browser or through this MCP server. It is not an email inbox or email client, and it is not related to Everymail (everymail.com), a separate email inbox service.

### Searching PST and MBOX archives with AI

Upload the file as it is: there is no need to split it into EML files or convert it to text first. Then connect Claude or another MCP client to `https://mcp.evermail.ai/mcp` (Starter plan and above), or use the built-in Assistant in Evermail with your own Claude or OpenAI key. The messages an AI reads are sent to that AI provider. For an archive no AI provider should see, upload it in Zero-Access mode: it is encrypted in your browser with a key Evermail never holds, and AI tools cannot read it. More: [PST viewer and AI search](https://www.evermail.ai/formats/pst), [MBOX viewer](https://www.evermail.ai/formats/mbox), [How to search years of old emails with AI](https://www.evermail.ai/guides/search-old-emails-with-ai).

### Open a PST, OST or MBOX file without uploading it

Only need to read a few emails? [Evermail's free viewer](https://www.evermail.ai/formats/pst?utm_source=github-readme) opens a PST, OST or MBOX file inside your browser, on Windows, Mac or Linux, and lists the emails with their folders. No Outlook, no account and no upload. For big MBOX files and Google Takeout ZIPs on the command line there is the open-source [pst-mbox-inspect](https://github.com/kallehiitola/pst-mbox-inspect). To search every email, or to let an AI assistant search them, upload the file to Evermail.

### Large PST, OST and MBOX files

Big PST, OST and MBOX files are welcome: years of mail in one upload. Upload large PST, OST and MBOX files to Evermail and search them in the browser, without Outlook; Evermail processes them on its servers in the EU. There is no separate file-size limit: one file can be as large as your plan's storage, up to 100 GB, the most our servers process in one file. The Free plan accepts uploads and search up to 1 GB with no credit card (reading and exporting full emails is included for archives up to 100 MB, and larger archives unlock from EUR 19.00 a year on Keep for up to 5 GB). On a free account, a file you upload is deleted 24 hours after it is ready to search, unless you choose a plan. Starter (EUR 4.99 a month, 5 GB) adds AI app / MCP connection, and one file can be up to 20 GB on Pro (EUR 9.00 a month), 50 GB on Team (EUR 29.00 a month) and 100 GB on Enterprise (EUR 149.00 a month). A file larger than 100 GB goes up in parts: in Outlook, export one folder at a time, or use the export wizard's Filter button to take one date range; Thunderbird keeps each mail folder as its own MBOX file; Google Takeout lets you choose the size of each part. You get an email when the archive is ready. Guide: [How to open and search a large PST file without Outlook](https://www.evermail.ai/guides/open-large-pst-file?utm_source=github-readme).

## Why Evermail MCP?

- **Search years of archived email without desktop mail clients:** Query uploaded Outlook PST/OST files, Apple Mail and Thunderbird MBOX files, standalone EML messages, and Google Takeout exports in seconds.
- **One-click OAuth 2.1 + PKCE sign-in:** Connect Claude web, Claude Desktop, and Claude Code by signing in with your Evermail account (Dynamic Client Registration supported, no API key required). Revoke any connected AI app anytime in `Settings -> Integrations -> Connected AI apps`.
- **Safe by design (7 read-only tools, 2 additive tools):** No tool edits or deletes emails, mailboxes, or archives. Zero-Access encrypted archives stay unreadable to AI, and archives imported directly from Google stay excluded from AI tools unless you explicitly switch AI access on per archive.
- **EU-hosted, GDPR-compliant storage:** Archive files remain on Evermail's EU infrastructure. Only the specific messages requested by a tool call are returned to your AI client.
- **Zero runtime dependencies:** Pure Node.js standard library (`>= 18`) for stdio clients that require a local bridge.

## Prerequisites

MCP / AI assistant access requires the Starter, Pro, Team, or Enterprise plan; the Free and Keep plans do not include it. The assistant can only search mail that is already in your account. At [app.evermail.ai/upload](https://app.evermail.ai/upload) you can upload a mailbox file (Free up to 1 GB to upload and search; full email reading up to 100 MB, or unlock larger archives from EUR 19.00 a year on Keep; a file on a free account is deleted 24 hours after it is ready unless you choose a plan), connect a Gmail or Outlook account with read-only access (Pro and above), or load the sample mailbox of invented emails to try search first.

## Connect Evermail MCP

### 1. Claude Web or Desktop (Recommended, OAuth sign-in)

1. Open **Customize -> Connectors** (or **Organization settings -> Connectors** for Team/Enterprise owners) and click **Add custom connector**.
2. Paste `https://mcp.evermail.ai/mcp`.
3. Keep the detected **OAuth** setting, click **Connect**, sign in to Evermail, and click **Allow access**.

### 2. Claude Code (Hosted Streamable HTTP + OAuth)

```sh
claude mcp add --transport http evermail https://mcp.evermail.ai/mcp
claude mcp login evermail
```

Add `--scope user` to make `evermail` available across all projects.

### 3. Cursor, VS Code, Windsurf, or Generic HTTP MCP Clients

For clients that support Streamable HTTP with OAuth or custom headers:

```json
{
  "mcpServers": {
    "evermail": {
      "type": "http",
      "url": "https://mcp.evermail.ai/mcp"
    }
  }
}
```

If your client uses an API key header instead of OAuth, create an `em_live_` key in [Evermail Settings -> Integrations](https://app.evermail.ai/settings/integrations) and pass `X-API-Key`:

```json
{
  "mcpServers": {
    "evermail": {
      "type": "http",
      "url": "https://mcp.evermail.ai/mcp",
      "headers": {
        "X-API-Key": "em_live_your_key_here"
      }
    }
  }
}
```

### 4. Local Stdio Bridge (Cline and stdio-only MCP Clients)

Requires Node.js 18+ and an `em_live_` API key from [app.evermail.ai/settings/integrations](https://app.evermail.ai/settings/integrations):

```json
{
  "mcpServers": {
    "evermail": {
      "command": "npx",
      "args": ["-y", "github:kallehiitola/evermail-mcp"],
      "env": {
        "EVERMAIL_API_KEY": "em_live_your_key_here"
      }
    }
  }
}
```

The bridge is also on npm: `npx -y evermail-mcp` runs the same server, so you can use `"args": ["-y", "evermail-mcp"]` in the config above.

### 5. OpenAI Responses API (and where the ChatGPT web app stands)

The OpenAI Responses API works today. Create an `em_live_` key in [Evermail Settings -> Integrations](https://app.evermail.ai/settings/integrations) and pass the hosted server as an `mcp` tool with the key in `headers`:

```json
{
  "model": "gpt-5.6",
  "input": "Find the Henderson contract from 2019 in my archive",
  "tools": [
    {
      "type": "mcp",
      "server_label": "evermail",
      "server_url": "https://mcp.evermail.ai/mcp",
      "headers": { "X-API-Key": "em_live_your_key_here" },
      "require_approval": "never"
    }
  ]
}
```

The ChatGPT web app (custom connectors in developer mode) is **not verified yet**. Evermail supports the OAuth sign-in that ChatGPT connectors use, but we have not walked that path end to end with a real account, so we do not publish steps for it. Current status: [Connecting Evermail to ChatGPT and OpenAI](https://www.evermail.ai/docs/connecting-chatgpt).

Evermail's MCP tools read the archives stored in your Evermail account (uploaded PST, OST, MBOX, EML, MSG and Google Takeout files, or mail you imported into Evermail). They never send mail or change messages. To triage or reply in a live inbox, use a live-inbox MCP connector instead.

## Available Tools (9 Tools)

| Tool | Title | Behavior | Description |
| :--- | :--- | :--- | :--- |
| `search_emails` | Search emails | Read-only | Full-text search across archives with sender, mailbox, date range, attachment, and limit filters. |
| `get_email` | Read email | Read-only | Read a full email by ID, including body text, headers, recipients, and attachment metadata. |
| `list_mailboxes` | List mailboxes | Read-only | List uploaded mailboxes with message counts, storage sizes, source format, and security level. |
| `get_mailbox` | Get mailbox details | Read-only | Get processing details and metadata for a specific mailbox ID. |
| `get_archive_analytics` | Get archive statistics | Read-only | Aggregate stats: total messages, date span, top senders/recipients, attachments, yearly volume, busiest times, and top threads. |
| `list_saved_searches` | List saved searches | Read-only | List all saved search filters in the workspace. |
| `get_profile` | Get account profile | Read-only | Read workspace profile, subscription tier, and plan limits. |
| `create_saved_search` | Create saved search | Additive (non-destructive) | Save a reusable search filter without modifying or deleting existing searches. |
| `export_emails` | Export emails | Additive (non-destructive) | Export selected email IDs as EML (ZIP) or MBOX and return a temporary download link (also manageable under Settings -> Data & privacy -> Email exports). |

## Example Prompts

- "Search my archive for the 2019 Henderson contract."
- "Who emailed me the most, and how far back does my archive go?"
- "Find every email from our old accountant and summarize what they were chasing."
- "Export the selected invoices from Q3 2020 as MBOX."

## Security and Privacy

- **OAuth 2.1 + PKCE:** Authorization server at `https://app.evermail.ai/` with RFC 9728 Protected Resource Metadata at `https://mcp.evermail.ai/.well-known/oauth-protected-resource`.
- **Revocation:** Revoke any connected AI app or API key at `https://app.evermail.ai/settings/integrations`.
- **Privacy Policy:** [evermail.ai/privacy](https://www.evermail.ai/privacy)
- **Vulnerability Disclosure:** [evermail.ai/.well-known/security.txt](https://www.evermail.ai/.well-known/security.txt)
- **Support:** `support@evermail.ai`

## Local Smoke Test

```sh
npm test
```

## License

MIT (c) Ludoitte Oy

## Guides, Free Tools, and Companion CLI

- **Free browser-local tools (no account):** [MBOX & Google Takeout Inspector](https://www.evermail.ai/tools/mbox-checker?utm_source=github-readme), [EML Viewer](https://www.evermail.ai/tools/eml-viewer?utm_source=github-readme), [OST Checker](https://www.evermail.ai/tools/ost-checker?utm_source=github-readme), [PST Inspector](https://www.evermail.ai/tools/pst-checker?utm_source=github-readme), and [all free tools](https://www.evermail.ai/tools?utm_source=github-readme).
- **Offline CLI inspector (MIT / Homebrew):** [`kallehiitola/pst-mbox-inspect`](https://github.com/kallehiitola/pst-mbox-inspect) (`brew tap kallehiitola/evermail && brew install pst-mbox-inspect`) checks Outlook PST/OST limits and streams multi-GB MBOX/Takeout files offline.
- **Guides & comparisons:**
  - [How to open a large PST file without Outlook](https://www.evermail.ai/guides/open-large-pst-file?utm_source=github-readme)
  - [How to open a PST file on Mac without Outlook](https://www.evermail.ai/guides/open-pst-file-on-mac?utm_source=github-readme)
  - [How to open and search a large MBOX file](https://www.evermail.ai/guides/open-large-mbox-file?utm_source=github-readme)
  - [How to open an orphaned Outlook OST file without Exchange](https://www.evermail.ai/guides/open-orphaned-ost-file-without-exchange?utm_source=github-evermail-mcp)
  - [Google Takeout email file too big to open](https://www.evermail.ai/guides/google-takeout-email-too-big-to-open?utm_source=github-evermail-mcp)
  - [Keep a former employee's PST searchable without Microsoft 365](https://www.evermail.ai/guides/former-employee-pst-without-microsoft-365?utm_source=github-readme)
  - [Connect an AI assistant to Gmail Takeout or Outlook PST](https://www.evermail.ai/guides/connect-ai-to-gmail-takeout-and-pst?utm_source=github-readme)
  - [Evermail vs AnythingMCP](https://www.evermail.ai/compare/evermail-vs-anythingmcp?utm_source=github-readme)
  - [Evermail vs Shortwave & Superhuman](https://www.evermail.ai/compare/evermail-vs-shortwave-and-superhuman?utm_source=github-readme)
  - [Evermail vs MailTrove & msgvault](https://www.evermail.ai/compare/evermail-vs-mailtrove-and-msgvault?utm_source=github-readme)
  - [Evermail vs Desktop PST Viewers](https://www.evermail.ai/compare/evermail-vs-desktop-pst-viewers?utm_source=github-readme)
- **Windows Store app:** [Evermail on Microsoft Store (`9NC4V0FKP7F5`)](https://apps.microsoft.com/detail/9NC4V0FKP7F5)
