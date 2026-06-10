/**
 * Memory Classification Service
 * Classifies messages into valid memory categories or ignores them
 */
import { ClassificationResult } from "./types.js";
declare class MemoryClassifier {
    private ignorePatterns;
    constructor();
    /**
     * Check if message is greeting
     */
    private isGreeting;
    /**
     * Check if message is acknowledgement
     */
    private isAcknowledgement;
    /**
     * Check if message is generic question
     */
    private isGenericQuestion;
    /**
     * Check if message is too short
     */
    private isTooShort;
    /**
     * Classify a message and determine if it should be stored as memory
     */
    classify(message: string): ClassificationResult;
    /**
     * Classify message into valid memory categories
     * Extracts FIRST match only (used by classifyAll)
     */
    private classifyMessage;
    /**
     * Extract ALL memories from message (multiple patterns)
     * Continues matching patterns instead of stopping at first match
     */
    classifyAll(message: string): any[];
    /**
     * Extract ALL identity patterns from message
     */
    private extractAllIdentities;
    /**
     * Extract ALL preference patterns from message
     */
    private extractAllPreferences;
    /**
     * Extract ALL skill patterns from message
     */
    private extractAllSkills;
    /**
     * Extract ALL goal patterns from message
     */
    private extractAllGoals;
    /**
     * Extract ALL project patterns from message
     */
    private extractAllProjects;
    /**
     * Check if message matches identity pattern
     */
    private matchesIdentity;
    /**
     * Extract identity from message
     * NOW: Extract the specific value for key generation
     */
    private extractIdentity;
    /**
     * Check if message matches preference pattern
     * Dynamic extraction supports any interest, hobby, activity, or topic
     */
    private matchesPreference;
    /**
     * Extract preference from message - Dynamic extraction for ANY interest
     * Supports: like, love, enjoy, interested in, passionate about, favorite
     * Works with ANY topic: cricket, photography, music, sports, hobbies, etc.
     */
    private extractPreference;
    /**
     * Check if message matches skill pattern
     */
    private matchesSkill;
    /**
     * Extract skill from message
     * NOW: Extract the specific skill value for key generation
     */
    private extractSkill;
    /**
     * Check if message matches goal pattern
     */
    private matchesGoal;
    /**
     * Extract goal from message
     * NOW: Extract specific goal value for key generation
     */
    private extractGoal;
    /**
     * Check if message matches project pattern
     */
    private matchesProject;
    /**
     * Extract project from message
     * NOW: Extract specific project value for key generation
     */
    private extractProject;
}
export declare const memoryClassifier: MemoryClassifier;
export {};
//# sourceMappingURL=classifier.d.ts.map