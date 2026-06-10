import { Chat } from "../models/Chat.js";
import { User } from "../models/User.js";
import { ollamaService } from "./ollama.service.js";
import { memoryService } from "./memory.service.js";
import { NotFoundError, ValidationError } from "../utils/errors.js";
class ChatService {
    /**
     * Ensure user exists, create if not
     * Now uses UUID-based userId as permanent identifier
     * @param username - The user's username (provided by frontend)
     * @returns User object with UUID userId
     */
    async ensureUserExists(username) {
        try {
            console.log("🔍 ensureUserExists called with username:", username);
            // Query by username (name field)
            let user = await User.findOne({ name: username });
            if (!user) {
                // Create new user with UUID userId
                user = new User({ name: username });
                await user.save();
                console.log(`✅ Created new user: "${username}" with UUID userId: ${user.userId}`);
            }
            else {
                console.log(`✅ Found existing user: "${username}" with UUID userId: ${user.userId}`);
            }
            return user;
        }
        catch (error) {
            console.error("❌ Error ensuring user exists:", error);
            throw error;
        }
    }
    /**
     * Get or create a chat
     * @param userId - The user's ID
     * @param chatId - Optional existing chat ID (can be temporary ID from frontend like "temp_1234567890")
     * @param title - Optional title for new chat
     * @returns Chat object
     */
    async getOrCreateChat(userId, chatId, title) {
        try {
            console.log("🔍 getOrCreateChat called with chatId:", chatId, "type:", typeof chatId);
            // Check if chatId is a temporary frontend ID (starts with "temp_") or valid MongoDB ObjectId
            const isTemporaryId = chatId && chatId.startsWith("temp_");
            const isValidObjectId = chatId && /^[0-9a-fA-F]{24}$/.test(chatId);
            console.log("  isTemporaryId:", isTemporaryId, "isValidObjectId:", isValidObjectId);
            // Only try to find existing chat if chatId is a valid MongoDB ObjectId
            // Skip if it's a temporary ID from frontend (treat as new chat)
            if (chatId && isValidObjectId) {
                console.log(`  Attempting to find existing chat with ObjectId: ${chatId}`);
                const chat = await Chat.findById(chatId);
                if (!chat) {
                    throw new NotFoundError("Chat not found");
                }
                if (chat.userId !== userId) {
                    throw new ValidationError("Unauthorized access to this chat");
                }
                console.log(`✅ Found existing chat: ${chatId}`);
                return {
                    ...chat.toObject(),
                    _id: chat._id.toString(),
                };
            }
            // Create new chat (either no chatId or temporary chatId from frontend)
            console.log(`  Creating new chat for userId: ${userId}`);
            const newChat = new Chat({
                userId,
                title: title || "New Chat",
                messages: [],
            });
            await newChat.save();
            console.log(`✅ Created new chat with MongoDB _id: ${newChat._id}`);
            return {
                ...newChat.toObject(),
                _id: newChat._id.toString(),
            };
        }
        catch (error) {
            console.error("❌ Error getting or creating chat:", error);
            throw error;
        }
    }
    /**
     * Get recent messages from a chat (for context)
     * @param chatId - The chat ID
     * @param limit - Maximum number of messages to retrieve
     * @returns Array of recent messages
     */
    async getRecentMessages(chatId, limit = 10) {
        try {
            const chat = await Chat.findById(chatId);
            if (!chat) {
                throw new NotFoundError("Chat not found");
            }
            // Return the last 'limit' messages
            return chat.messages.slice(-limit);
        }
        catch (error) {
            console.error("❌ Error getting recent messages:", error);
            throw error;
        }
    }
    /**
     * Add a message to the chat
     * @param chatId - The chat ID
     * @param message - The message to add
     * @returns Updated chat
     */
    async addMessage(chatId, message) {
        try {
            const chat = await Chat.findByIdAndUpdate(chatId, { $push: { messages: message } }, { new: true });
            if (!chat) {
                throw new NotFoundError("Chat not found");
            }
            return {
                ...chat.toObject(),
                _id: chat._id.toString(),
            };
        }
        catch (error) {
            console.error("❌ Error adding message:", error);
            throw error;
        }
    }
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
    async processMessage(username, userMessage, chatId) {
        try {
            // Step 1: Ensure user exists and get UUID userId
            const user = await this.ensureUserExists(username);
            const userId = user.userId; // Use UUID, not username
            // Step 2: Get or create chat
            const chat = await this.getOrCreateChat(userId, chatId);
            // Step 3: Save user message
            const userMsg = {
                role: "user",
                content: userMessage,
                timestamp: new Date(),
            };
            await this.addMessage(chat._id, userMsg);
            // Step 4: Load relevant memories
            const relevantMemories = await memoryService.getRelevantMemories(userId, 10);
            // Step 5: Load recent context (last 5 exchanges)
            const recentMessages = await this.getRecentMessages(chat._id, 10);
            // Step 6: Build system prompt with memories
            const systemPrompt = await memoryService.buildSystemPrompt(userId);
            // Step 7: Get AI response from Ollama
            const aiResponse = await ollamaService.generateResponse(systemPrompt, userMessage);
            // Step 8: Save AI response
            const assistantMsg = {
                role: "assistant",
                content: aiResponse,
                timestamp: new Date(),
            };
            await this.addMessage(chat._id, assistantMsg);
            // Step 9: Extract and store memories asynchronously with UUID userId and username
            memoryService.extractAndStoreMemories(userId, username, userMessage).catch((error) => {
                console.error("Memory extraction failed:", error);
            });
            return {
                chatId: chat._id,
                message: assistantMsg,
                memories: relevantMemories,
            };
        }
        catch (error) {
            console.error("❌ Error processing message:", error);
            throw error;
        }
    }
    /**
     * Get all chats for a user
     * @param userId - The user's ID
     * @returns Array of chats
     */
    async getUserChats(userId) {
        try {
            const chats = await Chat.find({ userId })
                .sort({ updatedAt: -1 })
                .lean();
            return chats.map((chat) => ({
                ...chat,
                _id: chat._id.toString(),
            }));
        }
        catch (error) {
            console.error("❌ Error getting user chats:", error);
            throw error;
        }
    }
    /**
     * Delete a chat
     * @param chatId - The chat ID
     * @param userId - The user's ID (for authorization)
     * @returns true if deleted
     */
    async deleteChat(chatId, userId) {
        try {
            const chat = await Chat.findById(chatId);
            if (!chat) {
                throw new NotFoundError("Chat not found");
            }
            if (chat.userId !== userId) {
                throw new ValidationError("Unauthorized");
            }
            await Chat.findByIdAndDelete(chatId);
            console.log(`✅ Chat deleted: ${chatId}`);
            return true;
        }
        catch (error) {
            console.error("❌ Error deleting chat:", error);
            throw error;
        }
    }
}
export const chatService = new ChatService();
//# sourceMappingURL=chat.service.js.map