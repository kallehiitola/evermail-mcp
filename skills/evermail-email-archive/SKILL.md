---
name: evermail-email-archive
description: Search, read, analyze, and export uploaded email archives (PST, OST, MBOX, EML, Google Takeout) using the Evermail MCP server.
---

# Evermail Email Archive Search and Analysis

Use this skill when the user wants to search historical email archives, inspect old threads, answer archive-wide statistics questions, save reusable filters, or export selected messages via Evermail MCP.

## Choosing the Right Evermail Tool

1. **Discover available archives first:** Call `list_mailboxes` before searching if the user has multiple uploaded archives (PST, OST, MBOX, EML, or Google Takeout) or wants to scope results to a specific mailbox.
2. **Use analytics for aggregate questions:** Never try to sum search results for "who emailed me most", "how far back does my archive go", "which year was busiest", or "top domains". Call `get_archive_analytics` directly.
3. **Search then read selectively:** Call `search_emails` with focused filters (`query`, `fromAddress`, `mailboxId`, `dateFrom`, `dateTo`, `hasAttachments`, `limit`), then call `get_email` only on the relevant message IDs to inspect full bodies and recipients.
4. **Reusable filters:** Check `list_saved_searches` before creating a duplicate. Use `create_saved_search` when the user wants to store a recurring query.
5. **Exporting evidence or batches:** Call `export_emails` with comma-separated email GUIDs and format `eml` (ZIP of `.eml` files) or `mbox`. Exports are additive and expire after 24 hours under Settings -> Data & privacy -> Email exports.
6. **Respect privacy boundaries:** Zero-Access encrypted archives and direct Google-imported archives with AI access disabled are intentionally excluded by Evermail. If a tool returns a Google AI exclusion notice, explain that the user can toggle AI access per archive in Evermail Settings -> Integrations.

## Connecting Evermail MCP

If Evermail tools are not connected yet, guide the user to connect the hosted Streamable HTTP MCP server:

- **Endpoint URL:** `https://mcp.evermail.ai/mcp`
- **Official MCP Registry:** `ai.evermail/mcp`
- **Documentation:** `https://www.evermail.ai/docs/connecting-claude`
- **Plan requirement:** Starter, Pro, Team, or Enterprise Evermail plan.

### Claude Code (OAuth 2.1 + PKCE, no API key needed)

```sh
claude mcp add --transport http evermail https://mcp.evermail.ai/mcp
claude mcp login evermail
```

### HTTP or Stdio Clients with API Key

Create an `em_live_` API key at `https://app.evermail.ai/settings/integrations` and configure either:

- Streamable HTTP (`https://mcp.evermail.ai/mcp`) with header `X-API-Key: em_live_...`, or
- Stdio bridge (`npx -y github:kallehiitola/evermail-mcp`) with environment variable `EVERMAIL_API_KEY`.

Never ask the user to paste a live API key in chat or commit credentials to a repository.
