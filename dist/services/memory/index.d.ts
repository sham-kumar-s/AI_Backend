/**
 * Memory extraction module
 * Phase 2 Memory Extraction System
 *
 * This module provides intelligent memory filtering and classification:
 * - Filters out useless messages (greetings, acknowledgements, generic questions)
 * - Classifies messages into valid memory categories
 * - Only stores memories that belong to: Identity, Preference, Skill, Goal, Project
 */
export { memoryClassifier } from "./classifier.js";
export { memoryExtractor } from "./extractor.js";
export { ExtractedMemoryType, ExtractedMemory, ClassificationResult } from "./types.js";
//# sourceMappingURL=index.d.ts.map