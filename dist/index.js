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
// New schemas for extended functionality
const DeleteChannelSchema = z.object({ channelId: z.string() });
const ModifyChannelSchema = z.object({
    channelId: z.string(),
    name: z.string().optional(),
    topic: z.string().optional(),
    position: z.number().optional(),
    parentId: z.string().nullable().optional(),
});
const ListRolesSchema = z.object({ guildId: z.string() });
const CreateRoleSchema = z.object({
    guildId: z.string(),
    name: z.string(),
    color: z.number().optional(), // RGB color value
    hoist: z.boolean().optional(), // Display separately in member list
    mentionable: z.boolean().optional(),
    permissions: z.string().optional(), // Permission bitfield as string
});
const DeleteRoleSchema = z.object({
    guildId: z.string(),
    roleId: z.string(),
});
const ListMembersSchema = z.object({
    guildId: z.string(),
    limit: z.number().min(1).max(1000).optional(),
});
const AddRoleToMemberSchema = z.object({
    guildId: z.string(),
    userId: z.string(),
    roleId: z.string(),
});
const RemoveRoleFromMemberSchema = z.object({
    guildId: z.string(),
    userId: z.string(),
    roleId: z.string(),
});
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
                        description: 'Delete a message. Destructive: use only after explicit confirmation.',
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
                    {
                        name: 'discord_delete_channel',
                        description: 'Delete a channel. Destructive: use only after explicit confirmation.',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                channelId: { type: 'string', description: 'The Discord channel ID to delete' },
                            },
                            required: ['channelId'],
                        },
                    },
                    {
                        name: 'discord_modify_channel',
                        description: 'Modify a channel (name, topic, position, parent)',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                channelId: { type: 'string', description: 'The Discord channel ID' },
                                name: { type: 'string', description: 'New channel name' },
                                topic: { type: 'string', description: 'New channel topic' },
                                position: { type: 'number', description: 'Channel position (sort order)' },
                                parentId: { type: ['string', 'null'], description: 'Parent category ID (null to remove from category)' },
                            },
                            required: ['channelId'],
                        },
                    },
                    {
                        name: 'discord_list_roles',
                        description: 'List all roles in a guild',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                guildId: { type: 'string', description: 'The Discord guild ID' },
                            },
                            required: ['guildId'],
                        },
                    },
                    {
                        name: 'discord_create_role',
                        description: 'Create a new role in a guild. Requires Discord Manage Roles permission.',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                guildId: { type: 'string', description: 'The Discord guild ID' },
                                name: { type: 'string', description: 'Role name' },
                                color: { type: 'number', description: 'RGB color value (e.g., 0x6C3FA0 for purple)' },
                                hoist: { type: 'boolean', description: 'Display role members separately in member list' },
                                mentionable: { type: 'boolean', description: 'Allow anyone to @mention this role' },
                                permissions: { type: 'string', description: 'Permission bitfield as string (advanced)' },
                            },
                            required: ['guildId', 'name'],
                        },
                    },
                    {
                        name: 'discord_delete_role',
                        description: 'Delete a role from a guild. Destructive: use only after explicit confirmation.',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                guildId: { type: 'string', description: 'The Discord guild ID' },
                                roleId: { type: 'string', description: 'The role ID to delete' },
                            },
                            required: ['guildId', 'roleId'],
                        },
                    },
                    {
                        name: 'discord_list_members',
                        description: 'List members in a guild',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                guildId: { type: 'string', description: 'The Discord guild ID' },
                                limit: { type: 'number', description: 'Number of members to fetch (1-1000)', minimum: 1, maximum: 1000 },
                            },
                            required: ['guildId'],
                        },
                    },
                    {
                        name: 'discord_add_role_to_member',
                        description: 'Assign a role to a member. Requires Discord Manage Roles permission.',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                guildId: { type: 'string', description: 'The Discord guild ID' },
                                userId: { type: 'string', description: 'The user ID to assign role to' },
                                roleId: { type: 'string', description: 'The role ID to assign' },
                            },
                            required: ['guildId', 'userId', 'roleId'],
                        },
                    },
                    {
                        name: 'discord_remove_role_from_member',
                        description: 'Remove a role from a member. Requires Discord Manage Roles permission.',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                guildId: { type: 'string', description: 'The Discord guild ID' },
                                userId: { type: 'string', description: 'The user ID to remove role from' },
                                roleId: { type: 'string', description: 'The role ID to remove' },
                            },
                            required: ['guildId', 'userId', 'roleId'],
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
                    case 'discord_delete_channel': {
                        const { channelId } = DeleteChannelSchema.parse(args);
                        result = await this.getClient().deleteChannel(channelId);
                        break;
                    }
                    case 'discord_modify_channel': {
                        const { channelId, name, topic, position, parentId } = ModifyChannelSchema.parse(args);
                        const data = {};
                        if (name !== undefined)
                            data.name = name;
                        if (topic !== undefined)
                            data.topic = topic;
                        if (position !== undefined)
                            data.position = position;
                        if (parentId !== undefined)
                            data.parent_id = parentId;
                        result = await this.getClient().modifyChannel(channelId, data);
                        break;
                    }
                    case 'discord_list_roles': {
                        const { guildId } = ListRolesSchema.parse(args);
                        result = await this.getClient().getGuildRoles(guildId);
                        break;
                    }
                    case 'discord_create_role': {
                        const { guildId, name, color, hoist, mentionable, permissions } = CreateRoleSchema.parse(args);
                        result = await this.getClient().createGuildRole(guildId, name, { color, hoist, mentionable, permissions });
                        break;
                    }
                    case 'discord_delete_role': {
                        const { guildId, roleId } = DeleteRoleSchema.parse(args);
                        result = await this.getClient().deleteGuildRole(guildId, roleId);
                        break;
                    }
                    case 'discord_list_members': {
                        const { guildId, limit } = ListMembersSchema.parse(args);
                        result = await this.getClient().getGuildMembers(guildId, limit);
                        break;
                    }
                    case 'discord_add_role_to_member': {
                        const { guildId, userId, roleId } = AddRoleToMemberSchema.parse(args);
                        result = await this.getClient().addRoleToMember(guildId, userId, roleId);
                        break;
                    }
                    case 'discord_remove_role_from_member': {
                        const { guildId, userId, roleId } = RemoveRoleFromMemberSchema.parse(args);
                        result = await this.getClient().removeRoleFromMember(guildId, userId, roleId);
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
