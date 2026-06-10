/**
 * Memory Extraction Service
 * Extracts ALL valid memories from a message (not just the first one)
 * Handles greeting removal and multi-pattern extraction
 */
import { ExtractedMemory } from "./types.js";
declare class MemoryExtractor {
    /**
     * Remove common greetings from message
     * Preserves the rest of the message for memory extraction
     */
    private removeGreetings;
    /**
     * Extract ALL memories from message
     * Does NOT stop after first match
     * Returns array of all extracted memories
     *
     * @param message - The user's message
     * @returns ExtractedMemory[] array of all found memories
     */
    extract(message: string): Promise<ExtractedMemory[]>;
    /**
     * Convert ExtractedMemory to MemoryType format compatible with storage
     * Maps new memory types to existing schema types
     */
    toStorageType(extracted: ExtractedMemory): string;
    /**
     * Batch extract memories from multiple messages
     */
    extractBatch(messages: string[]): Promise<ExtractedMemory[]>;
}
export declare const memoryExtractor: MemoryExtractor;
export {};
//# sourceMappingURL=extractor.d.ts.map