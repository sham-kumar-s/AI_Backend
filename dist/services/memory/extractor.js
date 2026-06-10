/**
 * Memory Extraction Service
 * Extracts ALL valid memories from a message (not just the first one)
 * Handles greeting removal and multi-pattern extraction
 */
import { memoryClassifier } from "./classifier.js";
import { ExtractedMemoryType } from "./types.js";
class MemoryExtractor {
    /**
     * Remove common greetings from message
     * Preserves the rest of the message for memory extraction
     */
    removeGreetings(message) {
        const greetings = [
            "hi",
            "hello",
            "hey",
            "greetings",
            "welcome",
            "howdy",
            "sup",
            "yo",
        ];
        let cleaned = message;
        for (const greeting of greetings) {
            const regex = new RegExp(`^${greeting}\\s+`, "i");
            cleaned = cleaned.replace(regex, "");
        }
        return cleaned.trim();
    }
    /**
     * Extract ALL memories from message
     * Does NOT stop after first match
     * Returns array of all extracted memories
     *
     * @param message - The user's message
     * @returns ExtractedMemory[] array of all found memories
     */
    async extract(message) {
        try {
            console.log(`🔍 Extracting memories from: "${message}"`);
            // Step 1: Remove greetings but keep the rest
            const cleanedMessage = this.removeGreetings(message);
            if (!cleanedMessage || cleanedMessage.length < 5) {
                console.log(`⏭️  Message too short or empty after greeting removal: "${message}"`);
                return [];
            }
            // Step 2: Extract ALL memories using classifier
            const memories = memoryClassifier.classifyAll(cleanedMessage);
            if (memories.length === 0) {
                console.log(`⏭️  No valid memory patterns matched: "${cleanedMessage}"`);
                return [];
            }
            console.log(`✅ Extracted ${memories.length} memories from message`);
            return memories;
        }
        catch (error) {
            console.error("❌ Error extracting memory:", error);
            return [];
        }
    }
    /**
     * Convert ExtractedMemory to MemoryType format compatible with storage
     * Maps new memory types to existing schema types
     */
    toStorageType(extracted) {
        // Map new types to existing schema
        const typeMapping = {
            [ExtractedMemoryType.IDENTITY]: "identity",
            [ExtractedMemoryType.PREFERENCE]: "preference",
            [ExtractedMemoryType.SKILL]: "preference", // Store skills as preference
            [ExtractedMemoryType.GOAL]: "fact", // Store goals as fact
            [ExtractedMemoryType.PROJECT]: "context", // Store projects as context
        };
        return typeMapping[extracted.type] || "fact";
    }
    /**
     * Batch extract memories from multiple messages
     */
    async extractBatch(messages) {
        const results = [];
        for (const message of messages) {
            const memories = await this.extract(message);
            results.push(...memories);
        }
        return results;
    }
}
export const memoryExtractor = new MemoryExtractor();
//# sourceMappingURL=extractor.js.map