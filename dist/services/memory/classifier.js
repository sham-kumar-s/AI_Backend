/**
 * Memory Classification Service
 * Classifies messages into valid memory categories or ignores them
 */
import { ExtractedMemoryType } from "./types.js";
class MemoryClassifier {
    constructor() {
        this.ignorePatterns = {
            greetings: ["hi", "hello", "hey", "greetings", "welcome", "howdy"],
            acknowledgements: ["thanks", "thank you", "ok", "okay", "sure", "got it", "understood", "yes", "no"],
            questions: ["what is", "how does", "explain", "can you tell", "tell me about", "what are", "how to", "why"],
            minLength: 10,
        };
    }
    /**
     * Check if message is greeting
     */
    isGreeting(message) {
        const normalized = message.toLowerCase().trim();
        return this.ignorePatterns.greetings.some((g) => normalized === g || normalized.startsWith(g + " "));
    }
    /**
     * Check if message is acknowledgement
     */
    isAcknowledgement(message) {
        const normalized = message.toLowerCase().trim();
        return this.ignorePatterns.acknowledgements.some((a) => normalized === a);
    }
    /**
     * Check if message is generic question
     */
    isGenericQuestion(message) {
        const normalized = message.toLowerCase().trim();
        return this.ignorePatterns.questions.some((q) => normalized.startsWith(q));
    }
    /**
     * Check if message is too short
     */
    isTooShort(message) {
        return message.trim().length < this.ignorePatterns.minLength;
    }
    /**
     * Classify a message and determine if it should be stored as memory
     */
    classify(message) {
        // Check for patterns to ignore
        if (this.isGreeting(message)) {
            return { isValid: false, reason: "Greeting" };
        }
        if (this.isAcknowledgement(message)) {
            return { isValid: false, reason: "Acknowledgement" };
        }
        if (this.isGenericQuestion(message)) {
            return { isValid: false, reason: "Generic question" };
        }
        if (this.isTooShort(message)) {
            return { isValid: false, reason: "Message too short" };
        }
        // Classify into valid memory categories
        const classification = this.classifyMessage(message);
        if (classification) {
            return { isValid: true, memory: classification };
        }
        return { isValid: false, reason: "No memory pattern matched" };
    }
    /**
     * Classify message into valid memory categories
     * Extracts FIRST match only (used by classifyAll)
     */
    classifyMessage(message) {
        const normalized = message.toLowerCase();
        // Identity patterns: "my name is", "i am", "i work as", "i'm called"
        if (this.matchesIdentity(message, normalized)) {
            const extracted = this.extractIdentity(message, normalized);
            if (extracted)
                return extracted;
        }
        // Preference patterns: "i like", "i prefer", "my favorite", "i enjoy"
        if (this.matchesPreference(message, normalized)) {
            const extracted = this.extractPreference(message, normalized);
            if (extracted)
                return extracted;
        }
        // Skill patterns: "i know", "i'm good at", "i have experience", "i'm skilled"
        if (this.matchesSkill(message, normalized)) {
            const extracted = this.extractSkill(message, normalized);
            if (extracted)
                return extracted;
        }
        // Goal patterns: "i want to", "i aim to", "my goal is", "i plan to"
        if (this.matchesGoal(message, normalized)) {
            const extracted = this.extractGoal(message, normalized);
            if (extracted)
                return extracted;
        }
        // Project patterns: "i'm building", "i'm working on", "i'm developing", "i'm creating"
        if (this.matchesProject(message, normalized)) {
            const extracted = this.extractProject(message, normalized);
            if (extracted)
                return extracted;
        }
        return null;
    }
    /**
     * Extract ALL memories from message (multiple patterns)
     * Continues matching patterns instead of stopping at first match
     */
    classifyAll(message) {
        const memories = [];
        let remainingMessage = message;
        const normalized = message.toLowerCase();
        // Extract ALL identity patterns
        const identities = this.extractAllIdentities(message, normalized);
        memories.push(...identities);
        // Extract ALL preference patterns
        const preferences = this.extractAllPreferences(message, normalized);
        memories.push(...preferences);
        // Extract ALL skill patterns
        const skills = this.extractAllSkills(message, normalized);
        memories.push(...skills);
        // Extract ALL goal patterns
        const goals = this.extractAllGoals(message, normalized);
        memories.push(...goals);
        // Extract ALL project patterns
        const projects = this.extractAllProjects(message, normalized);
        memories.push(...projects);
        return memories;
    }
    /**
     * Extract ALL identity patterns from message
     */
    extractAllIdentities(message, normalized) {
        const results = [];
        // Extract name
        // Patterns: "my name is X", "i am X", "i'm X", "i'm called X"
        const nameMatch = message.match(/my name is\s+([a-zA-Z]+)/i) ||
            message.match(/i\s+am\s+([a-zA-Z]+)(?:\s|,|;|$)/i) ||
            message.match(/i'm\s+([a-zA-Z]+)(?:\s|,|;|$)/i) ||
            message.match(/i'm called\s+([a-zA-Z]+)/i) ||
            message.match(/i am called\s+([a-zA-Z]+)/i);
        if (nameMatch) {
            results.push({
                type: ExtractedMemoryType.IDENTITY,
                content: `Name is ${nameMatch[1]}`,
                importance: 9,
                memoryKey: "name",
                extractedValue: nameMatch[1],
            });
        }
        // Extract role/occupation
        // Patterns: "i work as X", "i'm a X", "i am a X", "working as X"
        const roleMatch = message.match(/i\s+work\s+as\s+(?:a|an)?\s*([a-zA-Z\s]+?)(?:\.|,|;|and|$)/i) ||
            message.match(/working\s+as\s+(?:a|an)?\s*([a-zA-Z\s]+?)(?:\.|,|;|and|$)/i) ||
            message.match(/i(?:'m| am)\s+a\s+([a-zA-Z\s]+?)(?:\.|,|;|and|$)/i);
        if (roleMatch) {
            results.push({
                type: ExtractedMemoryType.IDENTITY,
                content: `Works as a ${roleMatch[1].trim()}`,
                importance: 7,
                memoryKey: "occupation",
                extractedValue: roleMatch[1].trim(),
            });
        }
        return results;
    }
    /**
     * Extract ALL preference patterns from message
     */
    extractAllPreferences(message, normalized) {
        const results = [];
        // Find all "I like/love/enjoy X" patterns
        const likeRegex = /i\s+(?:like|prefer|love|enjoy|enjoy using)\s+([^,.;!?]+?)(?=\s+(?:and|but|because|however|i\s+)|[,.;!?]|$)/gi;
        let match;
        while ((match = likeRegex.exec(message)) !== null) {
            const preference = match[1].trim();
            if (preference.length > 1) {
                results.push({
                    type: ExtractedMemoryType.PREFERENCE,
                    content: `Likes ${preference}`,
                    importance: 6,
                    memoryKey: preference,
                    extractedValue: preference,
                });
            }
        }
        // Find all "I'm interested in X" patterns
        const interestedRegex = /i\s+(?:am\s+)?(?:'m\s+)?interested in\s+([^,.;!?]+?)(?=\s+(?:and|but|i\s+)|[,.;!?]|$)/gi;
        while ((match = interestedRegex.exec(message)) !== null) {
            const preference = match[1].trim();
            if (preference.length > 1) {
                results.push({
                    type: ExtractedMemoryType.PREFERENCE,
                    content: `Likes ${preference}`,
                    importance: 6,
                    memoryKey: preference,
                    extractedValue: preference,
                });
            }
        }
        // Find all "I'm passionate about X" patterns
        const passionateRegex = /i\s+(?:am\s+)?(?:'m\s+)?passionate about\s+([^,.;!?]+?)(?=\s+(?:and|but|i\s+)|[,.;!?]|$)/gi;
        while ((match = passionateRegex.exec(message)) !== null) {
            const preference = match[1].trim();
            if (preference.length > 1) {
                results.push({
                    type: ExtractedMemoryType.PREFERENCE,
                    content: `Likes ${preference}`,
                    importance: 6,
                    memoryKey: preference,
                    extractedValue: preference,
                });
            }
        }
        // Find "My hobby is X" or "My hobbies are X"
        const hobbyRegex = /my hobbies?\s+(?:are|is)\s+([^,.;!?]+?)(?=\s+(?:and|but|i\s+)|[,.;!?]|$)/gi;
        while ((match = hobbyRegex.exec(message)) !== null) {
            const hobbies = match[1].split(/\s+and\s+|\s*,\s*/i);
            hobbies.forEach((hobby) => {
                const trimmed = hobby.trim();
                if (trimmed.length > 1) {
                    results.push({
                        type: ExtractedMemoryType.PREFERENCE,
                        content: `Likes ${trimmed}`,
                        importance: 6,
                        memoryKey: trimmed,
                        extractedValue: trimmed,
                    });
                }
            });
        }
        return results;
    }
    /**
     * Extract ALL skill patterns from message
     */
    extractAllSkills(message, normalized) {
        const results = [];
        // Find all "I know X" patterns
        const knowRegex = /i\s+know\s+([^,.;!?]+?)(?=\s+(?:and|but|i\s+)|[,.;!?]|$)/gi;
        let match;
        while ((match = knowRegex.exec(message)) !== null) {
            const skill = match[1].trim();
            if (skill.length > 1) {
                results.push({
                    type: ExtractedMemoryType.SKILL,
                    content: `Skilled in ${skill}`,
                    importance: 7,
                    memoryKey: skill,
                    extractedValue: skill,
                });
            }
        }
        // Find all "I'm good at X" patterns
        const goodAtRegex = /i(?:'m| am) good at\s+([^,.;!?]+?)(?=\s+(?:and|but|i\s+)|[,.;!?]|$)/gi;
        while ((match = goodAtRegex.exec(message)) !== null) {
            const skill = match[1].trim();
            if (skill.length > 1) {
                results.push({
                    type: ExtractedMemoryType.SKILL,
                    content: `Skilled in ${skill}`,
                    importance: 7,
                    memoryKey: skill,
                    extractedValue: skill,
                });
            }
        }
        return results;
    }
    /**
     * Extract ALL goal patterns from message
     */
    extractAllGoals(message, normalized) {
        const results = [];
        // Find all "I want to X" patterns
        const wantRegex = /i want to\s+([^,.;!?]+?)(?=\s+(?:and|but|i\s+)|[,.;!?]|$)/gi;
        let match;
        while ((match = wantRegex.exec(message)) !== null) {
            const goal = match[1].trim();
            if (goal.length > 1) {
                results.push({
                    type: ExtractedMemoryType.GOAL,
                    content: `Goal: ${goal}`,
                    importance: 8,
                    memoryKey: goal,
                    extractedValue: goal,
                });
            }
        }
        return results;
    }
    /**
     * Extract ALL project patterns from message
     */
    extractAllProjects(message, normalized) {
        const results = [];
        // Find all "I'm building/working on/developing X" patterns
        const projectRegex = /i(?:'m| am)\s+(?:building|working on|developing|creating|making)\s+(?:a|an)?\s+([^,.;!?]+?)(?=\s+(?:and|but|i\s+)|[,.;!?]|$)/gi;
        let match;
        while ((match = projectRegex.exec(message)) !== null) {
            const project = match[1].trim();
            if (project.length > 1) {
                results.push({
                    type: ExtractedMemoryType.PROJECT,
                    content: `Project: ${project}`,
                    importance: 7,
                    memoryKey: project,
                    extractedValue: project,
                });
            }
        }
        return results;
    }
    /**
     * Check if message matches identity pattern
     */
    matchesIdentity(message, normalized) {
        const identityPatterns = [
            /my name is/i,
            /i am called/i,
            /i'm called/i,
            /i am /i, // Now catches "i am sham"
            /i'm a /i,
            /i am a /i,
            /i work as/i,
            /working as/i, // Now catches "working as developer"
            /my name['\s]*s/i,
        ];
        return identityPatterns.some((p) => p.test(message));
    }
    /**
     * Extract identity from message
     * NOW: Extract the specific value for key generation
     */
    extractIdentity(message, normalized) {
        // Extract name if present
        const nameMatch = message.match(/my name is\s+([a-zA-Z]+)/i) ||
            message.match(/i\s+am\s+([a-zA-Z]+)(?:\s|,|;|$)/i) ||
            message.match(/i'm\s+([a-zA-Z]+)(?:\s|,|;|$)/i) ||
            message.match(/i'm called\s+([a-zA-Z]+)/i) ||
            message.match(/i am called\s+([a-zA-Z]+)/i);
        if (nameMatch) {
            return {
                type: ExtractedMemoryType.IDENTITY,
                content: `Name is ${nameMatch[1]}`,
                importance: 9,
                memoryKey: "name",
                extractedValue: nameMatch[1],
            };
        }
        // Extract role/occupation
        const roleMatch = message.match(/i\s+work\s+as\s+(?:a|an)?\s*([a-zA-Z\s]+?)(?:\.|,|;|and|$)/i) ||
            message.match(/working\s+as\s+(?:a|an)?\s*([a-zA-Z\s]+?)(?:\.|,|;|and|$)/i) ||
            message.match(/i(?:'m| am)\s+a\s+([a-zA-Z\s]+?)(?:\.|,|;|and|$)/i);
        if (roleMatch) {
            return {
                type: ExtractedMemoryType.IDENTITY,
                content: `Works as a ${roleMatch[1].trim()}`,
                importance: 7,
                memoryKey: "occupation",
                extractedValue: roleMatch[1].trim(),
            };
        }
        return null;
    }
    /**
     * Check if message matches preference pattern
     * Dynamic extraction supports any interest, hobby, activity, or topic
     */
    matchesPreference(message, normalized) {
        const preferencePatterns = [
            /i like/i,
            /i prefer/i,
            /my favorite/i,
            /i enjoy/i,
            /i love/i,
            /i enjoy using/i,
            /i am interested in/i,
            /i'm interested in/i,
            /i am passionate about/i,
            /i'm passionate about/i,
        ];
        return preferencePatterns.some((p) => p.test(message));
    }
    /**
     * Extract preference from message - Dynamic extraction for ANY interest
     * Supports: like, love, enjoy, interested in, passionate about, favorite
     * Works with ANY topic: cricket, photography, music, sports, hobbies, etc.
     */
    extractPreference(message, normalized) {
        // Try all preference patterns - extract what comes after each pattern
        let preference = null;
        // Pattern: "I like/prefer/love/enjoy X"
        let match = message.match(/i\s+(?:like|prefer|love|enjoy|enjoy using)\s+([^.,!?]*?)(?:\.|,|!|\?|$)/i);
        if (match) {
            preference = match[1].trim();
        }
        // Pattern: "I'm interested in X" or "I am interested in X"
        if (!preference) {
            match = message.match(/i\s+(?:am\s+)?(?:'m\s+)?interested in\s+([^.,!?]*?)(?:\.|,|!|\?|$)/i);
            if (match) {
                preference = match[1].trim();
            }
        }
        // Pattern: "I'm passionate about X" or "I am passionate about X"
        if (!preference) {
            match = message.match(/i\s+(?:am\s+)?(?:'m\s+)?passionate about\s+([^.,!?]*?)(?:\.|,|!|\?|$)/i);
            if (match) {
                preference = match[1].trim();
            }
        }
        // Pattern: "My favorite X is Y"
        if (!preference) {
            match = message.match(/my favorite\s+(?:language|framework|technology|tool|database|sport|hobby|activity|thing)\s+is\s+([^.,!?]*?)(?:\.|,|!|\?|$)/i);
            if (match) {
                preference = match[1].trim();
            }
        }
        // Generic "My favorite" pattern
        if (!preference) {
            match = message.match(/my favorite\s+(?:is\s+)?([^.,!?]*?)(?:\.|,|!|\?|$)/i);
            if (match) {
                preference = match[1].trim();
                // Filter out common false positives
                if (preference.length < 2) {
                    preference = null;
                }
            }
        }
        if (preference && preference.length > 1) {
            return {
                type: ExtractedMemoryType.PREFERENCE,
                content: `Likes ${preference}`,
                importance: 6,
                memoryKey: preference, // Pass actual value for key generation
                extractedValue: preference, // Store extracted value for key generation
            };
        }
        return null;
    }
    /**
     * Check if message matches skill pattern
     */
    matchesSkill(message, normalized) {
        const skillPatterns = [
            /i know/i,
            /i(?:'m| am) good at/i,
            /i have experience/i,
            /i(?:'m| am) skilled in/i,
            /i am proficient/i,
            /i can code/i,
            /i know how to/i,
        ];
        return skillPatterns.some((p) => p.test(message));
    }
    /**
     * Extract skill from message
     * NOW: Extract the specific skill value for key generation
     */
    extractSkill(message, normalized) {
        const skillMatch = message.match(/i\s+know\s+([^.,!?]*?)(?:\.|,|!|\?|$)/i) ||
            message.match(/i(?:'m| am) good at\s+([^.,!?]*?)(?:\.|,|!|\?|$)/i) ||
            message.match(/i have experience\s+(?:with|in)\s+([^.,!?]*?)(?:\.|,|!|\?|$)/i) ||
            message.match(/i(?:'m| am) skilled in\s+([^.,!?]*?)(?:\.|,|!|\?|$)/i);
        if (skillMatch) {
            const skill = skillMatch[1].trim();
            return {
                type: ExtractedMemoryType.SKILL,
                content: `Skilled in ${skill}`,
                importance: 7,
                memoryKey: skill, // NOW: Pass actual skill for key generation
                extractedValue: skill,
            };
        }
        return null;
    }
    /**
     * Check if message matches goal pattern
     */
    matchesGoal(message, normalized) {
        const goalPatterns = [/i want to/i, /i aim to/i, /my goal is/i, /i plan to/i, /i want to become/i, /i aspire to/i];
        return goalPatterns.some((p) => p.test(message));
    }
    /**
     * Extract goal from message
     * NOW: Extract specific goal value for key generation
     */
    extractGoal(message, normalized) {
        const goalMatch = message.match(/i want to\s+([^.,!?]*?)(?:\.|,|!|\?|$)/i) ||
            message.match(/i aim to\s+([^.,!?]*?)(?:\.|,|!|\?|$)/i) ||
            message.match(/my goal is\s+(?:to\s+)?([^.,!?]*?)(?:\.|,|!|\?|$)/i) ||
            message.match(/i plan to\s+([^.,!?]*?)(?:\.|,|!|\?|$)/i);
        if (goalMatch) {
            const goal = goalMatch[1].trim();
            return {
                type: ExtractedMemoryType.GOAL,
                content: `Goal: ${goal}`,
                importance: 8,
                memoryKey: goal, // NOW: Pass actual goal for key generation
                extractedValue: goal,
            };
        }
        return null;
    }
    /**
     * Check if message matches project pattern
     */
    matchesProject(message, normalized) {
        const projectPatterns = [
            /i(?:'m| am) building/i,
            /i(?:'m| am) working on/i,
            /i(?:'m| am) developing/i,
            /i(?:'m| am) creating/i,
            /i(?:'m| am) making/i,
            /i(?:'m| am) learning/i,
            /project/i,
        ];
        return projectPatterns.some((p) => p.test(message));
    }
    /**
     * Extract project from message
     * NOW: Extract specific project value for key generation
     */
    extractProject(message, normalized) {
        const projectMatch = message.match(/i(?:'m| am)\s+(?:building|working on|developing|creating|making)\s+(?:a|an)?\s+([^.,!?]*?)(?:\.|,|!|\?|$)/i) ||
            message.match(/i(?:'m| am) learning\s+([^.,!?]*?)(?:\.|,|!|\?|$)/i);
        if (projectMatch) {
            const project = projectMatch[1].trim();
            return {
                type: ExtractedMemoryType.PROJECT,
                content: `Project: ${project}`,
                importance: 7,
                memoryKey: project, // NOW: Pass actual project for key generation
                extractedValue: project,
            };
        }
        return null;
    }
}
export const memoryClassifier = new MemoryClassifier();
//# sourceMappingURL=classifier.js.map