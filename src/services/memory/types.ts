/**
 * Memory extraction types and interfaces
 */

export enum ExtractedMemoryType {
  IDENTITY = "identity",
  PREFERENCE = "preference",
  SKILL = "skill",
  GOAL = "goal",
  PROJECT = "project",
}

/**
 * Structured memory after extraction
 */
export interface ExtractedMemory {
  type: ExtractedMemoryType;
  content: string;
  importance: number;
  memoryKey?: string | null; // Phase 3: For duplicate detection
  extractedValue?: string; // Phase 5: The actual extracted value for key generation (e.g., "Java", "React")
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
