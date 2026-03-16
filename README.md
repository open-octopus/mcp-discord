# OpenOctopus Discord MCP

专为代理环境设计的 Discord MCP 服务器，基于 axios 和 https-proxy-agent 实现完整的 HTTP 代理支持。

## Features

- ✅ **完整代理支持** - 自动读取 `HTTP_PROXY` 环境变量
- ✅ **10 个核心工具** - 覆盖频道、消息、表情、服务器管理
- ✅ **TypeScript 实现** - 类型安全，易于扩展
- ✅ **标准 MCP 协议** - 兼容 Claude Code、Claude Desktop 等客户端

## Available Tools

| Tool | Description |
|------|-------------|
| `discord_get_me` | 获取当前 Bot 用户信息 |
| `discord_get_channel` | 获取频道信息 |
| `discord_list_channels` | 列出服务器频道 |
| `discord_send_message` | 发送消息（支持 TTS 和回复） |
| `discord_get_history` | 获取消息历史 |
| `discord_edit_message` | 编辑消息 |
| `discord_delete_message` | 删除消息 |
| `discord_add_reaction` | 添加表情反应 |
| `discord_get_guild` | 获取服务器信息 |
| `discord_create_channel` | 创建频道 |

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
| `DISCORD_BOT_TOKEN` | ✅ | Discord Bot Token |
| `HTTP_PROXY` | ❌ | HTTP 代理地址 (e.g., `http://127.0.0.1:7897`) |

### Claude Code Setup

```bash
claude mcp add discord-mcp \
  -e DISCORD_BOT_TOKEN="your-token" \
  -e HTTP_PROXY="http://127.0.0.1:7897" \
  -- node /path/to/mcp-discord/dist/index.js
```

## Usage Examples

在 Claude Code 中直接输入自然语言指令：

- "获取 OpenOctopus 服务器的频道列表"
- "在常规频道发送一条欢迎消息"
- "获取最近 10 条消息历史"

## Development

```bash
# 开发模式（自动重新编译）
npx tsc --watch

# 测试 MCP 服务器
echo '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | \
  HTTP_PROXY="http://127.0.0.1:7897" \
  DISCORD_BOT_TOKEN="your-token" \
  node dist/index.js
```

## Architecture

```
src/
├── index.ts      # MCP 服务器入口，工具注册
├── discord.ts    # Discord API 客户端（axios + proxy）
└── types.ts      # 类型定义（可选）
```

与官方 `discord-mcp` 的关键区别：
- 使用 `axios` 替代原生 `fetch`（原生 fetch 不支持 HTTP_PROXY）
- 使用 `https-proxy-agent` 处理代理连接
- 更简洁的代码结构，专注核心功能

## License

MIT
