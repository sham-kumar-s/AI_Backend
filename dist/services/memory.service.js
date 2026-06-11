import { Memory } from "../models/Memory.js";
import { MemoryCategory } from "../types/index.js";
import { embeddingService } from "./embedding.service.js";
import { qdrantService } from "./qdrant.service.js";
import { promptService } from "./prompt.service.js";
import { memoryExtractor } from "./memory/extractor.js";
import { memoryQualityManager } from "./memory/quality.js";
import { memoryCategorizer } from "./memory/categorizer.js";
import { keyGenerator } from "./memory/keyGenerator.js";
class MemoryService {
    /**
     * Retrieve relevant memories for a user (importance-based)
     * Fallback method for when vector search is not available
     * @param userId - The user's ID
     * @param limit - Maximum number of memories to retrieve
     * @returns Array of memories sorted by importance
     */
    async getRelevantMemories(userId, limit = 10) {
        try {
            const memories = await Memory.find({ userId })
                .sort({ importance: -1 })
                .limit(limit)
                .lean();
            return memories.map((memory) => ({
                ...memory,
                _id: memory._id.toString(),
            }));
        }
        catch (error) {
            console.error("❌ Error retrieving memories:", error);
            return [];
        }
    }
    /**
     * Get memories by type
     * @param userId - The user's ID
     * @param type - The memory type to filter by
     * @param limit - Maximum number of memories to retrieve
     * @returns Array of memories of specified type
     */
    async getMemoriesByType(userId, type, limit = 5) {
        try {
            const memories = await Memory.find({ userId, type })
                .sort({ importance: -1 })
                .limit(limit)
                .lean();
            return memories.map((memory) => ({
                ...memory,
                _id: memory._id.toString(),
            }));
        }
        catch (error) {
            console.error("❌ Error retrieving memories by type:", error);
            return [];
        }
    }
    /**
     * Retrieve relevant memories using vector similarity search
     * Phase 6: Vector-based memory retrieval
     * @param userId - User ID
     * @param queryText - Text to search for similar memories
     * @param limit - Maximum number of results (default 5)
     * @returns Array of relevant memories sorted by similarity
     */
    async getRelevantMemoriesByVector(userId, queryText, limit = 5) {
        try {
            // Generate embedding for query
            const queryEmbedding = await embeddingService.generateEmbedding(queryText);
            if (queryEmbedding.length === 0) {
                console.log("⚠️  Failed to generate query embedding, returning top memories by importance");
                return this.getRelevantMemories(userId, limit);
            }
            // Search Qdrant for similar memories
            const similarMemories = await qdrantService.searchMemories(queryEmbedding, userId, limit);
            if (similarMemories.length === 0) {
                console.log("ℹ️  No similar memories found in vector search");
                return [];
            }
            // Fetch full memory documents from MongoDB
            const memoryIds = similarMemories.map((m) => m.memoryId);
            const memories = await Memory.find({
                userId,
                memoryKey: { $in: memoryIds },
            })
                .sort({ referenceCount: -1 })
                .lean();
            console.log(`✅ Retrieved ${memories.length} memories via vector search`);
            return memories.map((memory) => ({
                ...memory,
                _id: memory._id.toString(),
            }));
        }
        catch (error) {
            console.error("❌ Error retrieving memories by vector:", error);
            return [];
        }
    }
    /**
     * Save a memory to the database WITH vector embedding
     * Phase 5: Include metadata (normalizedValue, confidence, tags, status)
     * Phase 6: Generate and store embedding
     */
    async saveMemory(userId, username = null, type, content, importance = 5, memoryKey = null, category = MemoryCategory.MULTI_VALUE, value = null, normalizedValue = null, sourceMessage = null, confidence = 0.75, tags = [], status = "active", referenceCount = 1, embedding = null // New: embedding vector
    ) {
        try {
            // Validate importance
            const normalizedImportance = Math.min(10, Math.max(1, importance));
            // Generate embedding if not provided
            let memoryEmbedding = embedding;
            if (!memoryEmbedding || memoryEmbedding.length === 0) {
                try {
                    memoryEmbedding = await embeddingService.generateEmbedding(content);
                }
                catch (embeddingError) {
                    console.warn("⚠️  Failed to generate embedding, continuing without vector...", embeddingError);
                    memoryEmbedding = null;
                }
            }
            const memory = new Memory({
                userId,
                username,
                type,
                content,
                importance: normalizedImportance,
                memoryKey,
                memoryVersion: 1,
                lastReferencedAt: new Date(),
                category,
                value,
                // Phase 5: New metadata fields
                normalizedValue,
                sourceMessage,
                confidence: Math.min(1, Math.max(0, confidence)),
                tags,
                status,
                referenceCount,
                // Phase 6: Vector embedding
                embedding: memoryEmbedding,
                embeddingModelUsed: "nomic-embed-text",
                vectorSearchEnabled: memoryEmbedding && memoryEmbedding.length > 0,
            });
            await memory.save();
            // Store in Qdrant for vector search
            if (memoryEmbedding && memoryEmbedding.length > 0) {
                try {
                    await qdrantService.storeMemory(memory._id.toString(), userId, content, memoryEmbedding, category);
                }
                catch (qdrantError) {
                    console.warn("⚠️  Failed to store memory in Qdrant:", qdrantError);
                    // Continue - memory is still stored in MongoDB
                }
            }
            console.log(`✅ Memory saved: ${content.substring(0, 50)}... [confidence: ${confidence.toFixed(2)}, embedding: ${memoryEmbedding && memoryEmbedding.length > 0 ? "✓" : "✗"}]`);
            return {
                ...memory.toObject(),
                _id: memory._id.toString(),
            };
        }
        catch (error) {
            console.error("❌ Error saving memory:", error);
            throw error;
        }
    }
    /**
     * Update an existing memory
     * Phase 3: Update memory when facts change
     * Phase 4: Include category and value in updates
     */
    async updateMemory(memoryId, content, importance, memoryKey = null, category, value) {
        try {
            const normalizedImportance = Math.min(10, Math.max(1, importance));
            const updateData = {
                content,
                importance: normalizedImportance,
                memoryKey,
                memoryVersion: { $inc: 1 },
                updatedAt: new Date(),
            };
            // Phase 4: Add category and value to update if provided
            if (category !== undefined) {
                updateData.category = category;
            }
            if (value !== undefined) {
                updateData.value = value;
            }
            const updatedMemory = await Memory.findByIdAndUpdate(memoryId, updateData, { new: true });
            if (!updatedMemory) {
                throw new Error("Memory not found");
            }
            console.log(`🔄 Memory updated: ${content.substring(0, 50)}...`);
            return {
                ...updatedMemory.toObject(),
                _id: updatedMemory._id.toString(),
            };
        }
        catch (error) {
            console.error("❌ Error updating memory:", error);
            throw error;
        }
    }
    /**
     * Find existing memory by key for duplicate/conflict detection
     * Phase 3: Check if memory already exists
     */
    async findMemoryByKey(userId, type, memoryKey) {
        try {
            const memory = await Memory.findOne({ userId, type, memoryKey }).lean();
            return memory ? {
                ...memory,
                _id: memory._id.toString(),
            } : null;
        }
        catch (error) {
            console.error("❌ Error finding memory by key:", error);
            return null;
        }
    }
    /**
     * Find multi-value memory by key AND normalized value for reference tracking
     * Phase 5: Use normalizedValue for accurate duplicate detection
     */
    async findMultiValueMemoryByNormalizedValue(userId, type, memoryKey, normalizedValue) {
        try {
            const memory = await Memory.findOne({ userId, type, memoryKey, normalizedValue }).lean();
            return memory ? {
                ...memory,
                _id: memory._id.toString(),
            } : null;
        }
        catch (error) {
            console.error("❌ Error finding multi-value memory:", error);
            return null;
        }
    }
    /**
     * Increment reference count for existing memory
     * Phase 5: Track how many times same memory is referenced
     */
    async incrementReferenceCount(memoryId) {
        try {
            const updated = await Memory.findByIdAndUpdate(memoryId, {
                $inc: { referenceCount: 1 },
                lastReferencedAt: new Date(),
                updatedAt: new Date(),
            }, { new: true });
            if (!updated) {
                return null;
            }
            console.log(`📈 Reference count incremented for memory: ${updated._id}`);
            return {
                ...updated.toObject(),
                _id: updated._id.toString(),
            };
        }
        catch (error) {
            console.error("❌ Error incrementing reference count:", error);
            return null;
        }
    }
    /**
     * Extract and store MULTIPLE memories from a message
     * Processes all extracted memories instead of stopping at first one
     * Handles duplicate detection per memory (not globally)
     */
    async extractAndStoreMemories(userId, username = null, message) {
        try {
            // Step 1: Extract ALL memories from message
            const extractedMemories = await memoryExtractor.extract(message);
            if (!extractedMemories || extractedMemories.length === 0) {
                return;
            }
            console.log(`🔄 Processing ${extractedMemories.length} extracted memories for user ${userId}`);
            // Step 2: Process EACH memory independently
            for (const extracted of extractedMemories) {
                try {
                    // Validate memory quality
                    if (!memoryQualityManager.validateMemory(extracted, message)) {
                        continue; // Skip this memory, but continue with others
                    }
                    // Convert to storage format
                    const storageType = memoryExtractor.toStorageType(extracted);
                    // Get extracted value for key generation
                    const extractedValue = extracted.extractedValue || extracted.memoryKey || "";
                    // Generate specific key from value
                    let generatedKey = null;
                    let normalizedValue = null;
                    let tags = [];
                    let confidence = 0.75;
                    if (extractedValue) {
                        const keyGenResult = keyGenerator.generateKey(extracted, extractedValue);
                        generatedKey = keyGenResult.memoryKey;
                        normalizedValue = keyGenResult.normalizedValue;
                        tags = keyGenResult.tags;
                        confidence = keyGenResult.confidence;
                    }
                    // Calculate confidence from message certainty
                    const messageConfidence = keyGenerator.calculateConfidence(message);
                    confidence = Math.min(confidence, messageConfidence);
                    // Categorize memory
                    const categorization = memoryCategorizer.categorize(generatedKey);
                    const category = categorization.category;
                    // Apply storage strategy based on category
                    if (category === MemoryCategory.SINGLE_VALUE) {
                        // Single-value: UPDATE existing or CREATE new
                        if (generatedKey) {
                            const existing = await this.findMemoryByKey(userId, storageType, generatedKey);
                            if (existing) {
                                // Check if it's a duplicate
                                if (memoryQualityManager.isDuplicate(existing.content, extracted.content, generatedKey, generatedKey)) {
                                    // Increment reference count instead of duplicate
                                    await this.incrementReferenceCount(existing._id);
                                    continue;
                                }
                                // Check if it's a conflict (same key, different value)
                                if (memoryQualityManager.isConflict(existing.content, extracted.content, generatedKey, generatedKey)) {
                                    // Update existing memory
                                    const shouldUpdate = memoryQualityManager.shouldUpdateImportance(existing.importance, extracted.importance);
                                    if (shouldUpdate) {
                                        await this.updateMemory(existing._id, extracted.content, extracted.importance, generatedKey, category, extractedValue);
                                    }
                                    continue;
                                }
                            }
                        }
                        // No duplicate or conflict - store new memory
                        await this.saveMemory(userId, username, storageType, extracted.content, extracted.importance, generatedKey, category, extractedValue, normalizedValue, message, confidence, tags, "active", 1);
                    }
                    else {
                        // Multi-value: CHECK for exact duplicate using normalizedValue, CREATE if not found
                        if (generatedKey && normalizedValue) {
                            // Check if this exact multi-value memory already exists
                            const existing = await this.findMultiValueMemoryByNormalizedValue(userId, storageType, generatedKey, normalizedValue);
                            if (existing) {
                                // Increment reference count instead of creating duplicate
                                await this.incrementReferenceCount(existing._id);
                                continue; // Skip - exact duplicate exists
                            }
                        }
                        // No duplicate - create new memory
                        await this.saveMemory(userId, username, storageType, extracted.content, extracted.importance, generatedKey, category, extractedValue, normalizedValue, message, confidence, tags, "active", 1);
                    }
                }
                catch (memoryError) {
                    console.error("❌ Error processing individual memory:", memoryError);
                    // Continue with next memory instead of failing entire extraction
                    continue;
                }
            }
            console.log(`✅ Completed processing memories for user ${userId}`);
        }
        catch (error) {
            console.error("❌ Error extracting and storing memories:", error);
            // Continue without storing memory if extraction fails
        }
    }
    /**
     * Extract the specific value from memory content
     * Example: "Likes Java" → "Java"
     */
    extractValueFromContent(content, memoryKey) {
        // For content like "Likes Java", extract "Java"
        const parts = content.split(" ");
        if (parts.length > 0) {
            const lastPart = parts[parts.length - 1].trim();
            if (lastPart && lastPart.length > 0) {
                return lastPart;
            }
        }
        return null;
    }
    /**
     * Build system prompt from memories (backward compatible method)
     * @param userId - The user's ID
     * @returns Formatted system prompt
     */
    async buildSystemPrompt(userId) {
        try {
            const memories = await this.getRelevantMemories(userId, 10);
            let systemPrompt = "You are a helpful AI assistant. You remember and respect user preferences and facts about them.";
            if (memories.length > 0) {
                systemPrompt += "\n\nKnown facts about the user:\n";
                memories.forEach((memory, index) => {
                    systemPrompt += `${index + 1}. ${memory.content}\n`;
                });
            }
            return systemPrompt;
        }
        catch (error) {
            console.error("❌ Error building system prompt:", error);
            return "You are a helpful AI assistant.";
        }
    }
    /**
     * Build system prompt with relevant memories and conversation context
     * Phase 6: ChatGPT-style context building
     * @param userId - User ID
     * @param userMessage - Current user message
     * @param recentMessages - Recent conversation messages
     * @returns Complete system prompt with context
     */
    async buildPromptWithMemories(userId, userMessage, recentMessages = []) {
        try {
            // Retrieve top 5 relevant memories using vector search
            const relevantMemories = await this.getRelevantMemoriesByVector(userId, userMessage, 5);
            // Format memories for prompt
            const formattedMemories = relevantMemories.map((mem) => ({
                memory: mem.content,
                category: mem.category || "general",
                similarity: 0.9, // Placeholder - actual similarity from Qdrant
            }));
            // Build complete prompt
            const prompt = promptService.buildSystemPrompt(formattedMemories, recentMessages, userMessage);
            // Validate and truncate if needed
            const validPrompt = promptService.truncatePrompt(prompt);
            console.log(`✅ Built prompt with ${formattedMemories.length} memories (size: ${validPrompt.length} chars)`);
            return validPrompt;
        }
        catch (error) {
            console.error("❌ Error building prompt with memories:", error);
            // Fallback to simple prompt
            return promptService.buildSimpleChatPrompt(userMessage);
        }
    }
    /**
     * Clear all memories for a user (use with caution)
     * @param userId - The user's ID
     * @returns Number of memories deleted
     */
    async clearUserMemories(userId) {
        try {
            const result = await Memory.deleteMany({ userId });
            console.log(`✅ Cleared ${result.deletedCount} memories for user ${userId}`);
            return result.deletedCount || 0;
        }
        catch (error) {
            console.error("❌ Error clearing memories:", error);
            throw error;
        }
    }
}
export const memoryService = new MemoryService();
//# sourceMappingURL=memory.service.js.map