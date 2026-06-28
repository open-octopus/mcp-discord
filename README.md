<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/open-octopus/openoctopus.club/main/src/assets/brand/logo-dark.png">
    <img src="https://raw.githubusercontent.com/open-octopus/openoctopus.club/main/src/assets/brand/logo-light.png" alt="OpenOctopus" width="360">
  </picture>
</p>

<h3 align="center">mcp-discord</h3>

<p align="center">
  Discord MCP server designed for agent environments, with full HTTP proxy support via axios and https-proxy-agent.
</p>

<p align="center">
  <a href="https://github.com/open-octopus/openoctopus"><img src="https://img.shields.io/badge/Core_Repo-OpenOctopus-6C3FA0?style=for-the-badge" alt="Core"></a>
  <a href="https://discord.gg/mwNTk8g5fV"><img src="https://img.shields.io/badge/Discord-The_Reef-5865F2?style=for-the-badge&logo=discord&logoColor=white" alt="Discord"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue?style=for-the-badge" alt="License"></a>
</p>

---

## Features

- **Full proxy support** — Automatically reads `HTTP_PROXY` environment variable
- **10+ core tools** — Channels, messages, reactions, roles, members, server management
- **TypeScript** — Type-safe, easy to extend
- **Standard MCP protocol** — Compatible with Claude Code, Claude Desktop, and other MCP clients

## Available Tools

| Tool | Description |
|------|-------------|
| `discord_get_me` | Get current bot user info |
| `discord_get_channel` | Get channel info |
| `discord_list_channels` | List server channels |
| `discord_send_message` | Send a message (supports TTS and replies) |
| `discord_get_history` | Get message history |
| `discord_edit_message` | Edit a message |
| `discord_delete_message` | Delete a message |
| `discord_add_reaction` | Add an emoji reaction |
| `discord_get_guild` | Get server info |
| `discord_create_channel` | Create a channel |
| `discord_delete_channel` | Delete a channel |
| `discord_modify_channel` | Modify channel (name, topic, position, parent) |
| `discord_list_roles` | List all roles in a server |
| `discord_create_role` | Create a new role |
| `discord_delete_role` | Delete a role |
| `discord_list_members` | List server members |
| `discord_add_role_to_member` | Assign a role to a member |
| `discord_remove_role_from_member` | Remove a role from a member |

## Installation

```bash
cd mcp-discord
pnpm install
npx tsc
```

## Configuration

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DISCORD_BOT_TOKEN` | Yes | Discord Bot Token |
| `DISCORD_GUILD_ID` | No | Default guild/server ID for `discord_list_channels` |
| `HTTP_PROXY` / `HTTPS_PROXY` | No | HTTP(S) proxy address (e.g., `http://127.0.0.1:7897`) |

### Claude Code Setup

```bash
claude mcp add discord-mcp \
  -e DISCORD_BOT_TOKEN="your-token" \
  -e HTTP_PROXY="http://127.0.0.1:7897" \
  -- node /path/to/mcp-discord/dist/index.js
```

## Usage Examples

Use natural language in Claude Code:

- "List the channels in the OpenOctopus server"
- "Send a welcome message to the general channel"
- "Get the last 10 messages from #announcements"

## Development

```bash
# Watch mode (auto-recompile)
npx tsc --watch

# Test MCP server
echo '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | \
  HTTP_PROXY="http://127.0.0.1:7897" \
  DISCORD_BOT_TOKEN="your-token" \
  node dist/index.js
```

## Architecture

```
src/
├── index.ts      # MCP server entry, tool registration
├── discord.ts    # Discord API client (axios + proxy)
└── types.ts      # Type definitions
```

Key difference from the official `discord-mcp`:
- Uses `axios` instead of native `fetch` (native fetch doesn't support HTTP_PROXY)
- Uses `https-proxy-agent` for proxy connections
- Cleaner code structure focused on core functionality

## Related Projects

| Project | Description |
|---------|-------------|
| [openoctopus](https://github.com/open-octopus/openoctopus) | Core monorepo |
| [reef-bot](https://github.com/open-octopus/reef-bot) | Discord community bot |
| [community](https://github.com/open-octopus/community) | The Reef community policies |

## License

[MIT](LICENSE)
