# Install Evermail MCP

Connect to the hosted Evermail MCP server at `https://mcp.evermail.ai/mcp` over Streamable HTTP (recommended), or use the zero-dependency Node.js 18+ stdio bridge for stdio-only clients.

## Requirements

- An Evermail account on **Starter, Pro, Team, or Enterprise** plan with at least one uploaded email archive (PST, OST, MBOX, EML, or Google Takeout). Free-tier accounts cannot connect.
- Full documentation: `https://www.evermail.ai/docs/connecting-claude`

## Option 1: Hosted Streamable HTTP with OAuth 2.1 + PKCE (Recommended)

### Claude Code

```sh
claude mcp add --transport http evermail https://mcp.evermail.ai/mcp
claude mcp login evermail
```

### Cursor, Claude Desktop, and HTTP-capable MCP Clients

Add `https://mcp.evermail.ai/mcp` as a Streamable HTTP remote MCP server:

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

When prompted, sign in with your Evermail account and click **Allow access**.

## Option 2: API Key Header or Stdio Bridge (Cline and stdio-only Clients)

1. Have the user create an API key (`em_live_...`) at `https://app.evermail.ai/settings/integrations` (Settings -> Integrations -> Create API key).
2. Store the key securely in client secrets (never commit keys to git or echo them in chat).
3. Configure either HTTP headers or the stdio bridge:

### HTTP with `X-API-Key`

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

### Stdio Bridge (Node.js >= 18, zero dependencies)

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

## Verify After Connecting

1. Call `get_profile` to confirm workspace identity and plan limits.
2. Call `list_mailboxes` to see uploaded email archives and message counts.
3. Call `search_emails` or `get_archive_analytics` to answer the user's question.

All 7 read tools are non-destructive; `create_saved_search` and `export_emails` are additive only. No tool edits or deletes mail.
