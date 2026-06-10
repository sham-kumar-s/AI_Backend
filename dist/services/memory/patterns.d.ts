/**
 * Memory Pattern Configuration
 * Centralized patterns for user memory validation
 * Single source of truth for all memory pattern matching
 */
export declare const MEMORY_PATTERNS: {
    identity: string[];
    preference: string[];
    skill: string[];
    goal: string[];
    project: string[];
};
export type MemoryPatternType = keyof typeof MEMORY_PATTERNS;
/**
 * Check if content matches any pattern in a category
 * @param content - The memory content to check
 * @param category - The pattern category to check against
 * @returns true if content matches any pattern in the category
 */
export declare function matchesPattern(content: string, category: MemoryPatternType): boolean;
/**
 * Check if content is about the user (matches any user memory pattern)
 * @param content - The memory content to check
 * @returns true if content matches any user memory pattern
 */
export declare function isUserMemory(content: string): boolean;
//# sourceMappingURL=patterns.d.ts.map