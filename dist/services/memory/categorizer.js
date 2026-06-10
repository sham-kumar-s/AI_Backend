/**
 * Memory Categorization Service
 * Phase 4: Categorizes memories as SINGLE_VALUE or MULTI_VALUE
 *
 * SINGLE_VALUE: Facts that have one current value (name, occupation, favorite language)
 * MULTI_VALUE: Collections (languages I like, skills, interests)
 */
export var MemoryCategory;
(function (MemoryCategory) {
    MemoryCategory["SINGLE_VALUE"] = "single_value";
    MemoryCategory["MULTI_VALUE"] = "multi_value";
})(MemoryCategory || (MemoryCategory = {}));
class MemoryCategorizer {
    constructor() {
        /**
         * Single-value memory keys
         * These represent facts with one current value
         * UPDATE if value changes, DON'T create duplicates
         */
        this.SINGLE_VALUE_KEYS = new Set([
            // Identity
            "name",
            "occupation",
            "location",
            "age",
            // Preferences (singular choices)
            "favorite_language",
            "favorite_framework",
            "favorite_database",
            "favorite_tool",
            // Goals
            "goal_career",
            "goal_learning",
            "goal_general",
            "current_goal",
        ]);
        /**
         * Multi-value memory keys
         * These represent collections
         * CREATE new records, DON'T update existing ones
         */
        this.MULTI_VALUE_KEYS = new Set([
            // Interests (things user likes - can have multiple)
            "interest_java",
            "interest_python",
            "interest_javascript",
            "interest_typescript",
            "interest_react",
            "interest_vue",
            "interest_angular",
            "interest_nodejs",
            "interest_mongodb",
            "interest_postgresql",
            // Skills (things user can do - can have multiple)
            "skill_java",
            "skill_python",
            "skill_javascript",
            "skill_typescript",
            "skill_react",
            "skill_nodejs",
            "skill_mongodb",
            // Projects (multiple projects)
            "project_ai_assistant",
            "project_teacher_palette",
            "project_chat_app",
            // Hobbies
            "hobby_gaming",
            "hobby_reading",
            "hobby_coding",
        ]);
    }
    /**
     * Categorize a memory based on its key
     * Determines whether to UPDATE or CREATE
     */
    categorize(memoryKey) {
        if (!memoryKey) {
            return {
                category: MemoryCategory.MULTI_VALUE,
                reason: "No key provided, treat as multi-value",
            };
        }
        const normalizedKey = memoryKey.toLowerCase().trim();
        // Check if it's a single-value key
        if (this.SINGLE_VALUE_KEYS.has(normalizedKey)) {
            return {
                category: MemoryCategory.SINGLE_VALUE,
                reason: `Single-value fact: ${normalizedKey}`,
            };
        }
        // Check if it's a multi-value key
        if (this.MULTI_VALUE_KEYS.has(normalizedKey)) {
            return {
                category: MemoryCategory.MULTI_VALUE,
                reason: `Multi-value collection: ${normalizedKey}`,
            };
        }
        // Heuristic: keys starting with "interest_" are multi-value
        if (normalizedKey.startsWith("interest_")) {
            return {
                category: MemoryCategory.MULTI_VALUE,
                reason: "Interest key pattern detected",
            };
        }
        // Heuristic: keys starting with "skill_" followed by a specific tech are multi-value
        if (normalizedKey.startsWith("skill_") && normalizedKey !== "skill_general") {
            return {
                category: MemoryCategory.MULTI_VALUE,
                reason: "Specific skill collection",
            };
        }
        // Heuristic: keys starting with "project_" are multi-value
        if (normalizedKey.startsWith("project_")) {
            return {
                category: MemoryCategory.MULTI_VALUE,
                reason: "Project collection",
            };
        }
        // Default: Unknown keys treated as multi-value (safer to create)
        return {
            category: MemoryCategory.MULTI_VALUE,
            reason: "Unknown key pattern, defaulting to multi-value",
        };
    }
    /**
     * Generate a specific memory key for multi-value items
     * Converts "Likes Java" into key: "interest_java"
     *
     * @param content - The memory content
     * @param technology - The specific technology/item
     * @returns Specific memory key
     */
    generateMultiValueKey(content, technology) {
        const contentLower = content.toLowerCase();
        const techLower = technology.toLowerCase();
        // Determine category based on content
        if (contentLower.includes("interest") || contentLower.includes("like") || contentLower.includes("love")) {
            return `interest_${techLower}`;
        }
        if (contentLower.includes("skill")) {
            return `skill_${techLower}`;
        }
        if (contentLower.includes("project")) {
            return `project_${techLower}`;
        }
        if (contentLower.includes("hobby")) {
            return `hobby_${techLower}`;
        }
        // Default
        return `interest_${techLower}`;
    }
    /**
     * Determine storage strategy based on category
     */
    getStorageStrategy(category) {
        if (category === MemoryCategory.SINGLE_VALUE) {
            return {
                action: "update_or_create",
                description: "Find existing, update if found, create if not",
            };
        }
        return {
            action: "create_only",
            description: "Always create new memory, don't update",
        };
    }
    /**
     * Log categorization decision
     */
    logCategorization(memoryKey, category, reason) {
        console.log(`📂 Memory Category: ${category} (${reason}) - Key: ${memoryKey || "null"}`);
    }
}
export const memoryCategorizer = new MemoryCategorizer();
//# sourceMappingURL=categorizer.js.map