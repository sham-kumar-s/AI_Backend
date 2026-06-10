import { IChat, IMessage, IChatResponse } from "../types/index.js";
declare class ChatService {
    /**
     * Ensure user exists, create if not
     * Now uses UUID-based userId as permanent identifier
     * @param username - The user's username (provided by frontend)
     * @returns User object with UUID userId
     */
    ensureUserExists(username: string): Promise<any>;
    /**
     * Get or create a chat
     * @param userId - The user's ID
     * @param chatId - Optional existing chat ID (can be temporary ID from frontend like "temp_1234567890")
     * @param title - Optional title for new chat
     * @returns Chat object
     */
    getOrCreateChat(userId: string, chatId?: string, title?: string): Promise<IChat>;
    /**
     * Get recent messages from a chat (for context)
     * @param chatId - The chat ID
     * @param limit - Maximum number of messages to retrieve
     * @returns Array of recent messages
     */
    getRecentMessages(chatId: string, limit?: number): Promise<IMessage[]>;
    /**
     * Add a message to the chat
     * @param chatId - The chat ID
     * @param message - The message to add
     * @returns Updated chat
     */
    addMessage(chatId: string, message: IMessage): Promise<IChat>;
    /**
     * Process a chat message (main chat flow)
     * Step 1: Save user message
     * Step 2: Load relevant memories
     * Step 3: Load recent context
     * Step 4: Build system prompt
     * Step 5: Get AI response
     * Step 6: Save AI response
     * Step 7: Extract and store memories
     *
     * @param username - The user's username (provided by frontend)
     * @param userMessage - The user's message
     * @param chatId - Optional existing chat ID
     * @returns Chat response with AI message
     */
    processMessage(username: string, userMessage: string, chatId?: string): Promise<IChatResponse>;
    /**
     * Get all chats for a user
     * @param userId - The user's ID
     * @returns Array of chats
     */
    getUserChats(userId: string): Promise<IChat[]>;
    /**
     * Delete a chat
     * @param chatId - The chat ID
     * @param userId - The user's ID (for authorization)
     * @returns true if deleted
     */
    deleteChat(chatId: string, userId: string): Promise<boolean>;
}
export declare const chatService: ChatService;
export {};
//# sourceMappingURL=chat.service.d.ts.map