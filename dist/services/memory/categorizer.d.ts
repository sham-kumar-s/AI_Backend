/**
 * Memory Categorization Service
 * Phase 4: Categorizes memories as SINGLE_VALUE or MULTI_VALUE
 *
 * SINGLE_VALUE: Facts that have one current value (name, occupation, favorite language)
 * MULTI_VALUE: Collections (languages I like, skills, interests)
 */
export declare enum MemoryCategory {
    SINGLE_VALUE = "single_value",
    MULTI_VALUE = "multi_value"
}
interface CategoryResult {
    category: MemoryCategory;
    reason: string;
}
declare class MemoryCategorizer {
    /**
     * Single-value memory keys
     * These represent facts with one current value
     * UPDATE if value changes, DON'T create duplicates
     */
    private readonly SINGLE_VALUE_KEYS;
    /**
     * Multi-value memory keys
     * These represent collections
     * CREATE new records, DON'T update existing ones
     */
    private readonly MULTI_VALUE_KEYS;
    /**
     * Categorize a memory based on its key
     * Determines whether to UPDATE or CREATE
     */
    categorize(memoryKey: string | null): CategoryResult;
    /**
     * Generate a specific memory key for multi-value items
     * Converts "Likes Java" into key: "interest_java"
     *
     * @param content - The memory content
     * @param technology - The specific technology/item
     * @returns Specific memory key
     */
    generateMultiValueKey(content: string, technology: string): string;
    /**
     * Determine storage strategy based on category
     */
    getStorageStrategy(category: MemoryCategory): {
        action: "update_or_create" | "create_only";
        description: string;
    };
    /**
     * Log categorization decision
     */
    logCategorization(memoryKey: string | null, category: MemoryCategory, reason: string): void;
}
export declare const memoryCategorizer: MemoryCategorizer;
export {};
//# sourceMappingURL=categorizer.d.ts.map