#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema, } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import { DiscordClient } from './discord.js';
// Schemas
const GetChannelSchema = z.object({ channelId: z.string() });
const SendMessageSchema = z.object({
    channelId: z.string(),
    content: z.string().max(2000),
    tts: z.boolean().optional(),
    replyTo: z.string().optional(),
});
const GetHistorySchema = z.object({
    channelId: z.string(),
    limit: z.number().min(1).max(100).optional(),
});
const EditMessageSchema = z.object({
    channelId: z.string(),
    messageId: z.string(),
    content: z.string().max(2000),
});
const DeleteMessageSchema = z.object({
    channelId: z.string(),
    messageId: z.string(),
});
const AddReactionSchema = z.object({
    channelId: z.string(),
    messageId: z.string(),
    emoji: z.string(),
});
const ListChannelsSchema = z.object({ guildId: z.string().optional() });
const CreateChannelSchema = z.object({
    guildId: z.string(),
    name: z.string(),
    type: z.number().optional(), // 0 = text, 2 = voice, 4 = category
    parentId: z.string().optional(),
    topic: z.string().optional(),
});
const GetGuildSchema = z.object({ guildId: z.string() });
const GetMeSchema = z.object({});
class DiscordMCPServer {
    server;
    client = null;
    constructor() {
        this.server = new Server({
            name: 'openoctopus-discord-mcp',
            version: '1.0.0',
        }, {
            capabilities: {
                tools: {},
            },
        });
        this.setupToolHandlers();
        // Error handling
        this.server.onerror = (error) => {
            console.error('[MCP Error]', error);
        };
        process.on('SIGINT', async () => {
            await this.server.close();
            process.exit(0);
        });
    }
    getClient() {
        if (!this.client) {
            const token = process.env.DISCORD_BOT_TOKEN;
            if (!token) {
                throw new Error('DISCORD_BOT_TOKEN environment variable is required');
            }
            this.client = new DiscordClient(token);
        }
        return this.client;
    }
    setupToolHandlers() {
        // List tools
        this.server.setRequestHandler(ListToolsRequestSchema, async () => {
            return {
                tools: [
                    {
                        name: 'discord_get_me',
                        description: 'Get current bot user information',
                        inputSchema: {
                            type: 'object',
                            properties: {},
                            required: [],
                        },
                    },
                    {
                        name: 'discord_get_channel',
                        description: 'Get information about a Discord channel',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                channelId: { type: 'string', description: 'The Discord channel ID' },
                            },
                            required: ['channelId'],
                        },
                    },
                    {
                        name: 'discord_list_channels',
                        description: 'List channels in a guild (or current guild if not specified)',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                guildId: { type: 'string', description: 'Optional guild/server ID' },
                            },
                            required: [],
                        },
                    },
                    {
                        name: 'discord_send_message',
                        description: 'Send a message to a Discord channel',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                channelId: { type: 'string', description: 'The Discord channel ID' },
                                content: { type: 'string', description: 'Message content (max 2000 chars)', maxLength: 2000 },
                                tts: { type: 'boolean', description: 'Send as text-to-speech' },
                                replyTo: { type: 'string', description: 'Message ID to reply to' },
                            },
                            required: ['channelId', 'content'],
                        },
                    },
                    {
                        name: 'discord_get_history',
                        description: 'Get message history from a Discord channel',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                channelId: { type: 'string', description: 'The Discord channel ID' },
                                limit: { type: 'number', description: 'Number of messages (1-100)', minimum: 1, maximum: 100 },
                            },
                            required: ['channelId'],
                        },
                    },
                    {
                        name: 'discord_edit_message',
                        description: 'Edit a previously sent message',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                channelId: { type: 'string', description: 'The Discord channel ID' },
                                messageId: { type: 'string', description: 'The message ID to edit' },
                                content: { type: 'string', description: 'New content', maxLength: 2000 },
                            },
                            required: ['channelId', 'messageId', 'content'],
                        },
                    },
                    {
                        name: 'discord_delete_message',
                        description: 'Delete a message',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                channelId: { type: 'string', description: 'The Discord channel ID' },
                                messageId: { type: 'string', description: 'The message ID to delete' },
                            },
                            required: ['channelId', 'messageId'],
                        },
                    },
                    {
                        name: 'discord_add_reaction',
                        description: 'Add a reaction to a message',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                channelId: { type: 'string', description: 'The Discord channel ID' },
                                messageId: { type: 'string', description: 'The message ID' },
                                emoji: { type: 'string', description: 'Emoji to react with (Unicode or custom format)' },
                            },
                            required: ['channelId', 'messageId', 'emoji'],
                        },
                    },
                    {
                        name: 'discord_get_guild',
                        description: 'Get information about a Discord guild/server',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                guildId: { type: 'string', description: 'The Discord guild ID' },
                            },
                            required: ['guildId'],
                        },
                    },
                    {
                        name: 'discord_create_channel',
                        description: 'Create a new channel in a guild',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                guildId: { type: 'string', description: 'The Discord guild ID' },
                                name: { type: 'string', description: 'Channel name' },
                                type: { type: 'number', description: 'Channel type: 0=text, 2=voice, 4=category' },
                                parentId: { type: 'string', description: 'Parent category ID' },
                                topic: { type: 'string', description: 'Channel topic/description' },
                            },
                            required: ['guildId', 'name'],
                        },
                    },
                ],
            };
        });
        // Call tools
        this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
            const { name, arguments: args } = request.params;
            try {
                let result;
                switch (name) {
                    case 'discord_get_me': {
                        GetMeSchema.parse(args);
                        result = await this.getClient().getCurrentUser();
                        break;
                    }
                    case 'discord_get_channel': {
                        const { channelId } = GetChannelSchema.parse(args);
                        result = await this.getClient().getChannel(channelId);
                        break;
                    }
                    case 'discord_list_channels': {
                        const { guildId } = ListChannelsSchema.parse(args);
                        if (!guildId && !process.env.DISCORD_GUILD_ID) {
                            throw new Error('guildId is required or set DISCORD_GUILD_ID environment variable');
                        }
                        result = await this.getClient().getGuildChannels(guildId || process.env.DISCORD_GUILD_ID);
                        break;
                    }
                    case 'discord_send_message': {
                        const { channelId, content, tts, replyTo } = SendMessageSchema.parse(args);
                        result = await this.getClient().sendMessage(channelId, content, { tts, replyTo });
                        break;
                    }
                    case 'discord_get_history': {
                        const { channelId, limit } = GetHistorySchema.parse(args);
                        result = await this.getClient().getMessageHistory(channelId, limit);
                        break;
                    }
                    case 'discord_edit_message': {
                        const { channelId, messageId, content } = EditMessageSchema.parse(args);
                        result = await this.getClient().editMessage(channelId, messageId, content);
                        break;
                    }
                    case 'discord_delete_message': {
                        const { channelId, messageId } = DeleteMessageSchema.parse(args);
                        result = await this.getClient().deleteMessage(channelId, messageId);
                        break;
                    }
                    case 'discord_add_reaction': {
                        const { channelId, messageId, emoji } = AddReactionSchema.parse(args);
                        result = await this.getClient().addReaction(channelId, messageId, emoji);
                        break;
                    }
                    case 'discord_get_guild': {
                        const { guildId } = GetGuildSchema.parse(args);
                        result = await this.getClient().getGuild(guildId);
                        break;
                    }
                    case 'discord_create_channel': {
                        const { guildId, name, type, parentId, topic } = CreateChannelSchema.parse(args);
                        result = await this.getClient().createGuildChannel(guildId, name, type, { parentId, topic });
                        break;
                    }
                    default:
                        throw new Error(`Unknown tool: ${name}`);
                }
                return {
                    content: [
                        {
                            type: 'text',
                            text: JSON.stringify(result, null, 2),
                        },
                    ],
                };
            }
            catch (error) {
                const errorMessage = error instanceof Error ? error.message : String(error);
                return {
                    content: [
                        {
                            type: 'text',
                            text: `Error: ${errorMessage}`,
                        },
                    ],
                    isError: true,
                };
            }
        });
    }
    async run() {
        const transport = new StdioServerTransport();
        await this.server.connect(transport);
        console.error('OpenOctopus Discord MCP server running on stdio');
    }
}
const server = new DiscordMCPServer();
server.run().catch(console.error);
