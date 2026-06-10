/**
 * Memory extraction types and interfaces
 */
export declare enum ExtractedMemoryType {
    IDENTITY = "identity",
    PREFERENCE = "preference",
    SKILL = "skill",
    GOAL = "goal",
    PROJECT = "project"
}
/**
 * Structured memory after extraction
 */
export interface ExtractedMemory {
    type: ExtractedMemoryType;
    content: string;
    importance: number;
    memoryKey?: string | null;
    extractedValue?: string;
}
/**
 * Classification result
 */
export interface ClassificationResult {
    isValid: boolean;
    memory?: ExtractedMemory;
    reason?: string;
}
/**
 * Patterns to ignore
 */
export interface IgnorePatterns {
    greetings: string[];
    acknowledgements: string[];
    questions: string[];
    minLength: number;
}
//# sourceMappingURL=types.d.ts.map