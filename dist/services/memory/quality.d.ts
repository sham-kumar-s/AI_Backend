/**
 * Memory Quality Management Service
 * Phase 3: Handles duplicate detection, memory updates, and conflict resolution
 */
import { ExtractedMemory } from "./types.js";
interface MemoryKey {
    key: string;
    type: string;
}
/**
 * Extract memory key for duplicate detection and updates
 * Memory key identifies the specific fact (e.g., "name", "favorite_language")
 */
declare class MemoryQualityManager {
    /**
     * Extract a unique key from extracted memory
     * Used to identify duplicate/conflicting memories
     *
     * @param extracted - The extracted memory
     * @returns Memory key or null if not applicable
     *
     * Examples:
     * - "Name is Sham" → { key: "name", type: "identity" }
     * - "Prefers React" → { key: "favorite_framework", type: "preference" }
     * - "Skilled in Node.js" → { key: "skill_backend", type: "skill" }
     * - "Goal: become AI Engineer" → { key: "goal_career", type: "goal" }
     * - "Project: chat app" → null (projects don't have fixed keys)
     */
    extractMemoryKey(extracted: ExtractedMemory): MemoryKey | null;
    /**
     * Check if a memory is a statement (not a question)
     * Questions should be filtered out during extraction
     */
    isStatement(message: string): boolean;
    /**
     * Check if memory content is about the user (not generic knowledge)
     */
    isAboutUser(extracted: ExtractedMemory): boolean;
    /**
     * Check if memory is meaningful and specific
     */
    isMeaningful(extracted: ExtractedMemory): boolean;
    /**
     * Validate if memory should be stored
     * Checks: is statement, is about user, is meaningful
     */
    validateMemory(extracted: ExtractedMemory, originalMessage: string): boolean;
    /**
     * Normalize content for comparison (for duplicate/conflict detection)
     * Converts "Prefers React" and "Prefers react" to same value for comparison
     */
    normalizeContent(content: string): string;
    /**
     * Check if two memories are duplicates
     * Same userId, type, key, and content
     */
    isDuplicate(existingContent: string, newContent: string, existingKey: string | null, newKey: string | null): boolean;
    /**
     * Check if two memories conflict (same key, different value)
     * Old: "Prefers JavaScript"
     * New: "Prefers TypeScript"
     * Result: Conflict detected → Should update
     */
    isConflict(existingContent: string, newContent: string, existingKey: string | null, newKey: string | null): boolean;
    /**
     * Compare importance to decide if update should happen
     * Higher importance updates are kept
     */
    shouldUpdateImportance(existingImportance: number, newImportance: number): boolean;
    /**
     * Generate log message for memory action
     */
    logMemoryAction(action: "store" | "skip" | "update", userId: string, content: string, reason?: string): void;
}
export declare const memoryQualityManager: MemoryQualityManager;
export {};
//# sourceMappingURL=quality.d.ts.map