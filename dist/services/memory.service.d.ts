import { IMemory, MemoryType, MemoryCategory, MemoryStatus } from "../types/index.js";
declare class MemoryService {
    /**
     * Retrieve relevant memories for a user
     * @param userId - The user's ID
     * @param limit - Maximum number of memories to retrieve
     * @returns Array of memories sorted by importance
     */
    getRelevantMemories(userId: string, limit?: number): Promise<IMemory[]>;
    /**
     * Get memories by type
     * @param userId - The user's ID
     * @param type - The memory type to filter by
     * @param limit - Maximum number of memories to retrieve
     * @returns Array of memories of specified type
     */
    getMemoriesByType(userId: string, type: MemoryType, limit?: number): Promise<IMemory[]>;
    /**
     * Save a memory to the database
     * Phase 5: Include metadata (normalizedValue, confidence, tags, status)
     */
    saveMemory(userId: string, username: string | null | undefined, type: MemoryType, content: string, importance?: number, memoryKey?: string | null, category?: MemoryCategory, value?: string | null, normalizedValue?: string | null, sourceMessage?: string | null, confidence?: number, tags?: string[], status?: MemoryStatus, referenceCount?: number): Promise<IMemory>;
    /**
     * Update an existing memory
     * Phase 3: Update memory when facts change
     * Phase 4: Include category and value in updates
     */
    updateMemory(memoryId: string, content: string, importance: number, memoryKey?: string | null, category?: MemoryCategory, value?: string | null): Promise<IMemory>;
    /**
     * Find existing memory by key for duplicate/conflict detection
     * Phase 3: Check if memory already exists
     */
    findMemoryByKey(userId: string, type: MemoryType, memoryKey: string): Promise<IMemory | null>;
    /**
     * Find multi-value memory by key AND normalized value for reference tracking
     * Phase 5: Use normalizedValue for accurate duplicate detection
     */
    findMultiValueMemoryByNormalizedValue(userId: string, type: MemoryType, memoryKey: string, normalizedValue: string): Promise<IMemory | null>;
    /**
     * Increment reference count for existing memory
     * Phase 5: Track how many times same memory is referenced
     */
    incrementReferenceCount(memoryId: string): Promise<IMemory | null>;
    /**
     * Extract and store MULTIPLE memories from a message
     * Processes all extracted memories instead of stopping at first one
     * Handles duplicate detection per memory (not globally)
     */
    extractAndStoreMemories(userId: string, username: string | null | undefined, message: string): Promise<void>;
    /**
     * Extract the specific value from memory content
     * Example: "Likes Java" → "Java"
     */
    private extractValueFromContent;
    /**
     * Build system prompt from memories
     * @param userId - The user's ID
     * @returns Formatted system prompt
     */
    buildSystemPrompt(userId: string): Promise<string>;
    /**
     * Clear all memories for a user (use with caution)
     * @param userId - The user's ID
     * @returns Number of memories deleted
     */
    clearUserMemories(userId: string): Promise<number>;
}
export declare const memoryService: MemoryService;
export {};
//# sourceMappingURL=memory.service.d.ts.map