/**
 * Memory Pattern Configuration
 * Centralized patterns for user memory validation
 * Single source of truth for all memory pattern matching
 */
export const MEMORY_PATTERNS = {
    // Identity patterns: name, occupation, location
    identity: [
        "name is",
        "i am",
        "i work as",
        "works as",
        "my profession is",
        "my occupation is",
        "i'm a",
        "i am a",
        "called",
        "location",
        "from",
    ],
    // Preference patterns: likes, favorites, interests
    preference: [
        "prefer",
        "prefers",
        "like",
        "likes",
        "love",
        "loves",
        "enjoy",
        "enjoys",
        "favorite",
        "favourite",
        "interested in",
        "interest in",
        "passionate about",
    ],
    // Skill patterns: technical abilities
    skill: [
        "know",
        "knows",
        "skilled in",
        "good at",
        "experienced in",
        "experience with",
        "expert in",
        "proficient in",
        "can code",
        "know how to",
    ],
    // Goal patterns: aspirations, plans
    goal: [
        "want to",
        "goal",
        "dream",
        "aim",
        "aim to",
        "plan to",
        "hope to",
        "become",
        "want to become",
        "aspire",
    ],
    // Project patterns: things user is building/working on
    project: [
        "building",
        "working on",
        "creating",
        "developing",
        "making",
        "learning",
        "project",
    ],
};
/**
 * Check if content matches any pattern in a category
 * @param content - The memory content to check
 * @param category - The pattern category to check against
 * @returns true if content matches any pattern in the category
 */
export function matchesPattern(content, category) {
    const patterns = MEMORY_PATTERNS[category];
    const normalizedContent = content.toLowerCase();
    return patterns.some((pattern) => normalizedContent.includes(pattern));
}
/**
 * Check if content is about the user (matches any user memory pattern)
 * @param content - The memory content to check
 * @returns true if content matches any user memory pattern
 */
export function isUserMemory(content) {
    const categories = [
        "identity",
        "preference",
        "skill",
        "goal",
        "project",
    ];
    return categories.some((category) => matchesPattern(content, category));
}
//# sourceMappingURL=patterns.js.map