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
import { ExtractedMemory } from "./types.js";
interface KeyGenerationResult {
    memoryKey: string;
    normalizedValue: string;
    tags: string[];
    confidence: number;
}
declare class KeyGenerator {
    /**
     * Technology mappings for generating specific keys
     */
    private readonly technologyMappings;
    /**
     * Generate specific memory key from extracted memory
     * Converts: "Likes Java" → { key: "interest_java", value: "Java" }
     */
    generateKey(extracted: ExtractedMemory, originalValue: string): KeyGenerationResult;
    /**
     * Generate identity-specific key (name, occupation, location)
     */
    private generateIdentityKey;
    /**
     * Generate preference-specific key
     * For single-value preferences (favorite_language, favorite_framework)
     * For multi-value interests (interest_java, interest_react)
     */
    private generatePreferenceKey;
    /**
     * Generate skill-specific key
     */
    private generateSkillKey;
    /**
     * Generate goal-specific key
     */
    private generateGoalKey;
    /**
     * Generate project-specific key
     */
    private generateProjectKey;
    /**
     * Calculate confidence based on certainty indicators
     * "I love Java" → 0.95
     * "I think I like Java" → 0.60
     */
    calculateConfidence(message: string): number;
    /**
     * Generate tags for memory
     */
    generateTags(extracted: ExtractedMemory, normalizedValue: string): string[];
    /**
     * Normalize value for storage and comparison
     * "Java" → "java"
     * "React.js" → "reactjs"
     */
    private normalizeValue;
    /**
     * Check if value should be treated as single-value preference
     * Single-value facts: one current value per category
     */
    private isSingleValuePreference;
}
export declare const keyGenerator: KeyGenerator;
export {};
//# sourceMappingURL=keyGenerator.d.ts.map