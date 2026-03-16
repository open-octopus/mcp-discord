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
}
