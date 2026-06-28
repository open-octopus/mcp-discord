import axios from 'axios';
import { HttpsProxyAgent } from 'https-proxy-agent';
export class DiscordClient {
    client;
    baseUrl = 'https://discord.com/api/v10';
    constructor(token) {
        const proxyUrl = process.env.HTTPS_PROXY || process.env.HTTP_PROXY || process.env.https_proxy || process.env.http_proxy;
        const agent = proxyUrl ? new HttpsProxyAgent(proxyUrl) : undefined;
        this.client = axios.create({
            baseURL: this.baseUrl,
            headers: {
                'Authorization': `Bot ${token}`,
                'Content-Type': 'application/json',
                'User-Agent': 'OpenOctopus-MCP/1.0',
            },
            httpsAgent: agent,
            proxy: false, // Disable axios default proxy, use httpsAgent instead
        });
    }
    // Channel endpoints
    async getChannel(channelId) {
        const response = await this.client.get(`/channels/${channelId}`);
        return response.data;
    }
    async getGuildChannels(guildId) {
        const response = await this.client.get(`/guilds/${guildId}/channels`);
        return response.data;
    }
    // Message endpoints
    async sendMessage(channelId, content, options) {
        const payload = { content };
        if (options?.tts)
            payload.tts = true;
        if (options?.replyTo)
            payload.message_reference = { message_id: options.replyTo };
        const response = await this.client.post(`/channels/${channelId}/messages`, payload);
        return response.data;
    }
    async editMessage(channelId, messageId, content) {
        const response = await this.client.patch(`/channels/${channelId}/messages/${messageId}`, { content });
        return response.data;
    }
    async deleteMessage(channelId, messageId) {
        await this.client.delete(`/channels/${channelId}/messages/${messageId}`);
        return { success: true };
    }
    async getMessageHistory(channelId, limit = 50) {
        const response = await this.client.get(`/channels/${channelId}/messages?limit=${limit}`);
        return response.data;
    }
    // Reaction endpoints
    async addReaction(channelId, messageId, emoji) {
        const encodedEmoji = encodeURIComponent(emoji);
        await this.client.put(`/channels/${channelId}/messages/${messageId}/reactions/${encodedEmoji}/@me`);
        return { success: true };
    }
    // User endpoints
    async getCurrentUser() {
        const response = await this.client.get('/users/@me');
        return response.data;
    }
    async getCurrentUserGuilds() {
        const response = await this.client.get('/users/@me/guilds');
        return response.data;
    }
    // Guild endpoints
    async getGuild(guildId) {
        const response = await this.client.get(`/guilds/${guildId}`);
        return response.data;
    }
    async createGuildChannel(guildId, name, type = 0, options) {
        const payload = { name, type };
        if (options?.parentId)
            payload.parent_id = options.parentId;
        if (options?.topic)
            payload.topic = options.topic;
        const response = await this.client.post(`/guilds/${guildId}/channels`, payload);
        return response.data;
    }
    async deleteChannel(channelId) {
        await this.client.delete(`/channels/${channelId}`);
        return { success: true, deleted: channelId };
    }
    async modifyChannel(channelId, data) {
        const response = await this.client.patch(`/channels/${channelId}`, data);
        return response.data;
    }
    // Role endpoints
    async getGuildRoles(guildId) {
        const response = await this.client.get(`/guilds/${guildId}/roles`);
        return response.data;
    }
    async createGuildRole(guildId, name, options) {
        const payload = { name };
        if (options?.color !== undefined)
            payload.color = options.color;
        if (options?.hoist !== undefined)
            payload.hoist = options.hoist;
        if (options?.mentionable !== undefined)
            payload.mentionable = options.mentionable;
        if (options?.permissions)
            payload.permissions = options.permissions;
        const response = await this.client.post(`/guilds/${guildId}/roles`, payload);
        return response.data;
    }
    async deleteGuildRole(guildId, roleId) {
        await this.client.delete(`/guilds/${guildId}/roles/${roleId}`);
        return { success: true, deleted: roleId };
    }
    // Member endpoints
    async getGuildMembers(guildId, limit = 100) {
        const response = await this.client.get(`/guilds/${guildId}/members?limit=${limit}`);
        return response.data;
    }
    async addRoleToMember(guildId, userId, roleId) {
        await this.client.put(`/guilds/${guildId}/members/${userId}/roles/${roleId}`);
        return { success: true };
    }
    async removeRoleFromMember(guildId, userId, roleId) {
        await this.client.delete(`/guilds/${guildId}/members/${userId}/roles/${roleId}`);
        return { success: true };
    }
}
