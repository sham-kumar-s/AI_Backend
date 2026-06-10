/**
 * Memory Key Generator Service
 * Phase 5: Generates specific memory keys from extracted values
 * Converts generic patterns into actionable keys
 *
 * Examples:
 * - "Java" → "interest_java"
 * - "React" → "interest_react"
 * - "TypeScript" → "favorite_language" (single-value preference)
 * - "John" → "name"
 */
import { ExtractedMemoryType } from "./types.js";
class KeyGenerator {
    constructor() {
        /**
         * Technology mappings for generating specific keys
         */
        this.technologyMappings = new Map([
            // Languages
            ["java", { key: "interest_java", tags: ["programming", "language", "java"] }],
            ["javascript", { key: "interest_javascript", tags: ["programming", "language", "javascript", "web"] }],
            ["typescript", { key: "interest_typescript", tags: ["programming", "language", "typescript", "web"] }],
            ["python", { key: "interest_python", tags: ["programming", "language", "python", "data-science"] }],
            ["c++", { key: "interest_cpp", tags: ["programming", "language", "cpp", "systems"] }],
            ["c#", { key: "interest_csharp", tags: ["programming", "language", "csharp"] }],
            ["go", { key: "interest_go", tags: ["programming", "language", "go", "backend"] }],
            ["rust", { key: "interest_rust", tags: ["programming", "language", "rust", "systems"] }],
            ["ruby", { key: "interest_ruby", tags: ["programming", "language", "ruby", "web"] }],
            // Frontend Frameworks
            ["react", { key: "interest_react", tags: ["frontend", "framework", "react", "javascript"] }],
            ["vue", { key: "interest_vue", tags: ["frontend", "framework", "vue", "javascript"] }],
            ["angular", { key: "interest_angular", tags: ["frontend", "framework", "angular"] }],
            ["svelte", { key: "interest_svelte", tags: ["frontend", "framework", "svelte"] }],
            ["next.js", { key: "interest_nextjs", tags: ["frontend", "framework", "nextjs", "react"] }],
            // Backend Frameworks
            ["nodejs", { key: "interest_nodejs", tags: ["backend", "framework", "nodejs", "javascript"] }],
            ["node.js", { key: "interest_nodejs", tags: ["backend", "framework", "nodejs", "javascript"] }],
            ["express", { key: "interest_express", tags: ["backend", "framework", "express", "nodejs"] }],
            ["django", { key: "interest_django", tags: ["backend", "framework", "django", "python"] }],
            ["flask", { key: "interest_flask", tags: ["backend", "framework", "flask", "python"] }],
            ["spring", { key: "interest_spring", tags: ["backend", "framework", "spring", "java"] }],
            // Databases
            ["mongodb", { key: "interest_mongodb", tags: ["database", "nosql", "mongodb"] }],
            ["postgresql", { key: "interest_postgresql", tags: ["database", "sql", "postgresql"] }],
            ["mysql", { key: "interest_mysql", tags: ["database", "sql", "mysql"] }],
            ["redis", { key: "interest_redis", tags: ["database", "cache", "redis"] }],
            ["firebase", { key: "interest_firebase", tags: ["database", "backend-as-a-service", "firebase"] }],
            // Tools & Platforms
            ["docker", { key: "interest_docker", tags: ["devops", "container", "docker"] }],
            ["kubernetes", { key: "interest_kubernetes", tags: ["devops", "orchestration", "kubernetes"] }],
            ["git", { key: "interest_git", tags: ["devops", "vcs", "git"] }],
            ["aws", { key: "interest_aws", tags: ["cloud", "platform", "aws"] }],
            ["gcp", { key: "interest_gcp", tags: ["cloud", "platform", "gcp"] }],
        ]);
    }
    /**
     * Generate specific memory key from extracted memory
     * Converts: "Likes Java" → { key: "interest_java", value: "Java" }
     */
    generateKey(extracted, originalValue) {
        const normalizedValue = this.normalizeValue(originalValue);
        switch (extracted.type) {
            case ExtractedMemoryType.IDENTITY:
                return this.generateIdentityKey(extracted, originalValue, normalizedValue);
            case ExtractedMemoryType.PREFERENCE:
                return this.generatePreferenceKey(extracted, originalValue, normalizedValue);
            case ExtractedMemoryType.SKILL:
                return this.generateSkillKey(extracted, originalValue, normalizedValue);
            case ExtractedMemoryType.GOAL:
                return this.generateGoalKey(extracted, originalValue, normalizedValue);
            case ExtractedMemoryType.PROJECT:
                return this.generateProjectKey(extracted, originalValue, normalizedValue);
            default:
                return {
                    memoryKey: "memory_general",
                    normalizedValue,
                    tags: ["general"],
                    confidence: 0.5,
                };
        }
    }
    /**
     * Generate identity-specific key (name, occupation, location)
     */
    generateIdentityKey(extracted, originalValue, normalizedValue) {
        const content = extracted.content.toLowerCase();
        if (content.includes("name")) {
            return {
                memoryKey: "name",
                normalizedValue,
                tags: ["identity", "name"],
                confidence: 0.95,
            };
        }
        if (content.includes("occupation") || content.includes("works as")) {
            return {
                memoryKey: "occupation",
                normalizedValue,
                tags: ["identity", "occupation", "career"],
                confidence: 0.9,
            };
        }
        if (content.includes("location") || content.includes("lives")) {
            return {
                memoryKey: "location",
                normalizedValue,
                tags: ["identity", "location"],
                confidence: 0.9,
            };
        }
        return {
            memoryKey: "identity_general",
            normalizedValue,
            tags: ["identity"],
            confidence: 0.7,
        };
    }
    /**
     * Generate preference-specific key
     * For single-value preferences (favorite_language, favorite_framework)
     * For multi-value interests (interest_java, interest_react)
     */
    generatePreferenceKey(extracted, originalValue, normalizedValue) {
        const content = extracted.content.toLowerCase();
        // Check if it's a "favorite" (single-value) preference
        if (content.includes("favorite") ||
            content.includes("prefer") ||
            this.isSingleValuePreference(normalizedValue)) {
            if (content.includes("language") ||
                normalizedValue === "javascript" ||
                normalizedValue === "typescript" ||
                normalizedValue === "python" ||
                normalizedValue === "java") {
                return {
                    memoryKey: "favorite_language",
                    normalizedValue,
                    tags: ["preference", "programming", "language", normalizedValue],
                    confidence: 0.85,
                };
            }
            if (content.includes("framework")) {
                return {
                    memoryKey: "favorite_framework",
                    normalizedValue,
                    tags: ["preference", "framework", normalizedValue],
                    confidence: 0.85,
                };
            }
        }
        // Multi-value interests (likes, enjoys, loves, interested in, passionate about)
        // Supports ANY interest: cricket, photography, music, sports, hobbies, etc.
        if (content.includes("like") ||
            content.includes("love") ||
            content.includes("enjoy") ||
            content.includes("interested") ||
            content.includes("passionate")) {
            // Check if we have a technology mapping (known tech stack)
            const mapping = this.technologyMappings.get(normalizedValue);
            if (mapping) {
                return {
                    memoryKey: mapping.key,
                    normalizedValue,
                    tags: mapping.tags,
                    confidence: 0.9,
                };
            }
            // Dynamic key generation for ANY interest without hardcoded list
            // Handles: cricket, photography, music, sports, backend development, machine learning, etc.
            // Convert spaces and hyphens to underscores: "machine learning" -> "interest_machine_learning"
            const dynamicKey = `interest_${normalizedValue.replace(/[\s\-]+/g, "_")}`;
            return {
                memoryKey: dynamicKey,
                normalizedValue,
                tags: ["interest", normalizedValue],
                confidence: 0.75,
            };
        }
        return {
            memoryKey: "preference_general",
            normalizedValue,
            tags: ["preference"],
            confidence: 0.6,
        };
    }
    /**
     * Generate skill-specific key
     */
    generateSkillKey(extracted, originalValue, normalizedValue) {
        const mapping = this.technologyMappings.get(normalizedValue);
        if (mapping) {
            const skillKey = mapping.key.replace("interest_", "skill_");
            return {
                memoryKey: skillKey,
                normalizedValue,
                tags: ["skill", ...mapping.tags],
                confidence: 0.85,
            };
        }
        return {
            memoryKey: `skill_${normalizedValue}`,
            normalizedValue,
            tags: ["skill", normalizedValue],
            confidence: 0.75,
        };
    }
    /**
     * Generate goal-specific key
     */
    generateGoalKey(extracted, originalValue, normalizedValue) {
        const content = extracted.content.toLowerCase();
        if (content.includes("engineer") || content.includes("developer")) {
            return {
                memoryKey: "goal_engineer",
                normalizedValue,
                tags: ["goal", "career", "engineer"],
                confidence: 0.88,
            };
        }
        if (content.includes("learn")) {
            return {
                memoryKey: "goal_learn",
                normalizedValue,
                tags: ["goal", "learning"],
                confidence: 0.85,
            };
        }
        if (content.includes("master")) {
            return {
                memoryKey: "goal_master",
                normalizedValue,
                tags: ["goal", "mastery"],
                confidence: 0.85,
            };
        }
        return {
            memoryKey: `goal_${normalizedValue}`,
            normalizedValue,
            tags: ["goal"],
            confidence: 0.7,
        };
    }
    /**
     * Generate project-specific key
     */
    generateProjectKey(extracted, originalValue, normalizedValue) {
        return {
            memoryKey: `project_${normalizedValue}`,
            normalizedValue,
            tags: ["project", normalizedValue],
            confidence: 0.8,
        };
    }
    /**
     * Calculate confidence based on certainty indicators
     * "I love Java" → 0.95
     * "I think I like Java" → 0.60
     */
    calculateConfidence(message) {
        const lower = message.toLowerCase();
        // High confidence indicators
        if (lower.includes("love") || lower.includes("definitely") || lower.includes("always")) {
            return 0.95;
        }
        // Medium-high confidence
        if (lower.includes("like") || lower.includes("prefer") || lower.includes("enjoy")) {
            return 0.85;
        }
        // Medium confidence
        if (lower.includes("think") || lower.includes("maybe") || lower.includes("probably")) {
            return 0.60;
        }
        // Low confidence
        if (lower.includes("might") || lower.includes("could") || lower.includes("possibly")) {
            return 0.45;
        }
        // Default
        return 0.75;
    }
    /**
     * Generate tags for memory
     */
    generateTags(extracted, normalizedValue) {
        const tags = new Set();
        // Add type tag
        tags.add(extracted.type.toString().toLowerCase());
        // Check if we have mapping
        const mapping = this.technologyMappings.get(normalizedValue);
        if (mapping) {
            mapping.tags.forEach((tag) => tags.add(tag));
        }
        else {
            // Add normalized value as tag
            tags.add(normalizedValue);
        }
        return Array.from(tags);
    }
    /**
     * Normalize value for storage and comparison
     * "Java" → "java"
     * "React.js" → "reactjs"
     */
    normalizeValue(value) {
        return value
            .toLowerCase()
            .trim()
            .replace(/\.js$/i, "js")
            .replace(/\.jsx$/i, "jsx")
            .replace(/\.ts$/i, "ts")
            .replace(/\.tsx$/i, "tsx")
            .replace(/[\s_\-+]/g, "") // Remove spaces, underscores, hyphens
            .slice(0, 50); // Limit length
    }
    /**
     * Check if value should be treated as single-value preference
     * Single-value facts: one current value per category
     */
    isSingleValuePreference(normalizedValue) {
        // Languages can be "favorite" (single-value)
        const singleValuePrefs = [
            "javascript",
            "typescript",
            "python",
            "java",
            "csharp",
            "golang",
            "ruby",
            "rust",
        ];
        return singleValuePrefs.includes(normalizedValue);
    }
}
export const keyGenerator = new KeyGenerator();
//# sourceMappingURL=keyGenerator.js.map