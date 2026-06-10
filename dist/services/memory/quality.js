/**
 * Memory Quality Management Service
 * Phase 3: Handles duplicate detection, memory updates, and conflict resolution
 */
import { isUserMemory } from "./patterns.js";
/**
 * Extract memory key for duplicate detection and updates
 * Memory key identifies the specific fact (e.g., "name", "favorite_language")
 */
class MemoryQualityManager {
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
    extractMemoryKey(extracted) {
        const content = extracted.content.toLowerCase();
        const type = extracted.type;
        // IDENTITY: Extract specific identity facts
        if (content.includes("name is")) {
            return { key: "name", type };
        }
        if (content.includes("works as") || content.includes("is a ")) {
            return { key: "occupation", type };
        }
        // PREFERENCE: Extract what user likes/prefers
        if (content.includes("prefers")) {
            // Extract the preference category
            if (content.includes("language")) {
                return { key: "favorite_language", type };
            }
            if (content.includes("framework") || content.includes("react") || content.includes("vue")) {
                return { key: "favorite_framework", type };
            }
            if (content.includes("database")) {
                return { key: "favorite_database", type };
            }
            if (content.includes("tool")) {
                return { key: "favorite_tool", type };
            }
            // Generic preference
            return { key: "preference_general", type };
        }
        // SKILL: Extract skill categories
        if (content.includes("skilled in")) {
            if (content.includes("javascript") || content.includes("typescript") || content.includes("python")) {
                return { key: "skill_language", type };
            }
            if (content.includes("react") || content.includes("node") || content.includes("backend")) {
                return { key: "skill_framework", type };
            }
            if (content.includes("database") || content.includes("mongodb")) {
                return { key: "skill_database", type };
            }
            return { key: "skill_general", type };
        }
        // GOAL: Extract goal categories
        if (content.includes("goal:")) {
            if (content.includes("engineer") || content.includes("developer")) {
                return { key: "goal_career", type };
            }
            if (content.includes("learn")) {
                return { key: "goal_learning", type };
            }
            return { key: "goal_general", type };
        }
        // PROJECT: Projects are typically unique, don't use keys for dedup
        // Multiple projects are allowed, so return null
        if (content.includes("project:")) {
            return null;
        }
        return null;
    }
    /**
     * Check if a memory is a statement (not a question)
     * Questions should be filtered out during extraction
     */
    isStatement(message) {
        const normalized = message.toLowerCase().trim();
        // Check for question patterns
        const questionPatterns = [
            /^(what|how|why|can|could|would|should|is|are|do|does|did|will|shall)/i,
            /\?$/,
        ];
        for (const pattern of questionPatterns) {
            if (pattern.test(normalized)) {
                return false;
            }
        }
        return true;
    }
    /**
     * Check if memory content is about the user (not generic knowledge)
     */
    isAboutUser(extracted) {
        return isUserMemory(extracted.content);
    }
    /**
     * Check if memory is meaningful and specific
     */
    isMeaningful(extracted) {
        const content = extracted.content;
        // Too generic
        const genericPatterns = ["a thing", "something", "stuff", "things", "unknown"];
        if (genericPatterns.some((p) => content.toLowerCase().includes(p))) {
            return false;
        }
        // Too short/vague
        if (content.length < 5) {
            return false;
        }
        // Contains specific details
        const hasDetails = /[a-zA-Z0-9]{3,}/.test(content);
        return hasDetails;
    }
    /**
     * Validate if memory should be stored
     * Checks: is statement, is about user, is meaningful
     */
    validateMemory(extracted, originalMessage) {
        // Check 1: Is it a statement (not a question)?
        if (!this.isStatement(originalMessage)) {
            console.log(`⚠️  Skipping question: "${originalMessage}"`);
            return false;
        }
        // Check 2: Is it about the user?
        if (!this.isAboutUser(extracted)) {
            console.log(`⚠️  Not about user: "${extracted.content}"`);
            return false;
        }
        // Check 3: Is it meaningful?
        if (!this.isMeaningful(extracted)) {
            console.log(`⚠️  Not meaningful: "${extracted.content}"`);
            return false;
        }
        return true;
    }
    /**
     * Normalize content for comparison (for duplicate/conflict detection)
     * Converts "Prefers React" and "Prefers react" to same value for comparison
     */
    normalizeContent(content) {
        return content
            .toLowerCase()
            .trim()
            .replace(/\s+/g, " "); // Normalize whitespace
    }
    /**
     * Check if two memories are duplicates
     * Same userId, type, key, and content
     */
    isDuplicate(existingContent, newContent, existingKey, newKey) {
        // If either has no key, can't do accurate dedup (skip duplicate check)
        if (!existingKey || !newKey) {
            return false;
        }
        // Same key and same content = duplicate
        if (existingKey === newKey && this.normalizeContent(existingContent) === this.normalizeContent(newContent)) {
            return true;
        }
        return false;
    }
    /**
     * Check if two memories conflict (same key, different value)
     * Old: "Prefers JavaScript"
     * New: "Prefers TypeScript"
     * Result: Conflict detected → Should update
     */
    isConflict(existingContent, newContent, existingKey, newKey) {
        // Only conflicts if keys match
        if (!existingKey || !newKey || existingKey !== newKey) {
            return false;
        }
        // Same key but different content = conflict
        if (this.normalizeContent(existingContent) !== this.normalizeContent(newContent)) {
            return true;
        }
        return false;
    }
    /**
     * Compare importance to decide if update should happen
     * Higher importance updates are kept
     */
    shouldUpdateImportance(existingImportance, newImportance) {
        return newImportance > existingImportance;
    }
    /**
     * Generate log message for memory action
     */
    logMemoryAction(action, userId, content, reason) {
        const timestamp = new Date().toISOString();
        switch (action) {
            case "store":
                console.log(`✅ [${timestamp}] Stored memory for ${userId}: "${content}"`);
                break;
            case "skip":
                console.log(`⏭️  [${timestamp}] Skipped memory (${reason}): "${content}"`);
                break;
            case "update":
                console.log(`🔄 [${timestamp}] Updated memory for ${userId}: "${content}"`);
                break;
        }
    }
}
export const memoryQualityManager = new MemoryQualityManager();
//# sourceMappingURL=quality.js.map