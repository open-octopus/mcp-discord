export declare class DiscordClient {
    private client;
    private baseUrl;
    constructor(token: string);
    getChannel(channelId: string): Promise<any>;
    getGuildChannels(guildId: string): Promise<any>;
    sendMessage(channelId: string, content: string, options?: {
        tts?: boolean;
        replyTo?: string;
    }): Promise<any>;
    editMessage(channelId: string, messageId: string, content: string): Promise<any>;
    deleteMessage(channelId: string, messageId: string): Promise<{
        success: boolean;
    }>;
    getMessageHistory(channelId: string, limit?: number): Promise<any>;
    addReaction(channelId: string, messageId: string, emoji: string): Promise<{
        success: boolean;
    }>;
    getCurrentUser(): Promise<any>;
    getCurrentUserGuilds(): Promise<any>;
    getGuild(guildId: string): Promise<any>;
    createGuildChannel(guildId: string, name: string, type?: number, options?: {
        parentId?: string;
        topic?: string;
    }): Promise<any>;
    deleteChannel(channelId: string): Promise<{
        success: boolean;
        deleted: string;
    }>;
    modifyChannel(channelId: string, data: {
        name?: string;
        topic?: string;
        position?: number;
        parent_id?: string | null;
    }): Promise<any>;
    getGuildRoles(guildId: string): Promise<any>;
    createGuildRole(guildId: string, name: string, options?: {
        color?: number;
        hoist?: boolean;
        mentionable?: boolean;
        permissions?: string;
    }): Promise<any>;
    deleteGuildRole(guildId: string, roleId: string): Promise<{
        success: boolean;
        deleted: string;
    }>;
    getGuildMembers(guildId: string, limit?: number): Promise<any>;
    addRoleToMember(guildId: string, userId: string, roleId: string): Promise<{
        success: boolean;
    }>;
    removeRoleFromMember(guildId: string, userId: string, roleId: string): Promise<{
        success: boolean;
    }>;
}
