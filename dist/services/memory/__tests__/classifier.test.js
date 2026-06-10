/**
 * Test cases for Memory Classification
 * Shows exact input/output for validation
 */
import { memoryClassifier } from "../classifier.js";
/**
 * Test Suite: Valid Memories (Should Store)
 */
export const validMemoriesTests = [
    {
        category: "IDENTITY",
        tests: [
            {
                input: "My name is Sham",
                expectedValid: true,
                expectedType: "identity",
                expectedContent: "Name is Sham",
            },
            {
                input: "I work as a software engineer",
                expectedValid: true,
                expectedType: "identity",
                expectedContent: "Works as a software engineer",
            },
            {
                input: "I'm a full-stack developer",
                expectedValid: true,
                expectedType: "identity",
            },
        ],
    },
    {
        category: "PREFERENCE",
        tests: [
            {
                input: "I like React",
                expectedValid: true,
                expectedType: "preference",
                expectedContent: "Prefers React",
            },
            {
                input: "My favorite database is MongoDB",
                expectedValid: true,
                expectedType: "preference",
                expectedContent: "Prefers MongoDB",
            },
            {
                input: "I prefer TypeScript over JavaScript",
                expectedValid: true,
                expectedType: "preference",
            },
            {
                input: "I love working with Python",
                expectedValid: true,
                expectedType: "preference",
            },
        ],
    },
    {
        category: "SKILL",
        tests: [
            {
                input: "I know React and Node.js",
                expectedValid: true,
                expectedType: "skill",
                expectedContent: "Skilled in React and Node.js",
            },
            {
                input: "I'm good at debugging",
                expectedValid: true,
                expectedType: "skill",
                expectedContent: "Skilled in debugging",
            },
            {
                input: "I have experience with MongoDB",
                expectedValid: true,
                expectedType: "skill",
                expectedContent: "Skilled in MongoDB",
            },
        ],
    },
    {
        category: "GOAL",
        tests: [
            {
                input: "I want to become an AI Engineer",
                expectedValid: true,
                expectedType: "goal",
                expectedContent: "Goal: become an AI Engineer",
            },
            {
                input: "I plan to learn Machine Learning",
                expectedValid: true,
                expectedType: "goal",
                expectedContent: "Goal: learn Machine Learning",
            },
            {
                input: "My goal is to master full-stack development",
                expectedValid: true,
                expectedType: "goal",
            },
        ],
    },
    {
        category: "PROJECT",
        tests: [
            {
                input: "I'm building an AI chatbot",
                expectedValid: true,
                expectedType: "project",
                expectedContent: "Project: AI chatbot",
            },
            {
                input: "I'm working on a chat application",
                expectedValid: true,
                expectedType: "project",
                expectedContent: "Project: chat application",
            },
            {
                input: "I'm developing a React dashboard",
                expectedValid: true,
                expectedType: "project",
            },
        ],
    },
];
/**
 * Test Suite: Invalid Memories (Should NOT Store)
 */
export const invalidMemoriesTests = [
    {
        category: "GREETINGS",
        tests: [
            { input: "hi", reason: "Greeting" },
            { input: "hello", reason: "Greeting" },
            { input: "hey", reason: "Greeting" },
            { input: "hello there", reason: "Greeting" },
        ],
    },
    {
        category: "ACKNOWLEDGEMENTS",
        tests: [
            { input: "thanks", reason: "Acknowledgement" },
            { input: "thank you", reason: "Acknowledgement" },
            { input: "ok", reason: "Acknowledgement" },
            { input: "okay", reason: "Acknowledgement" },
            { input: "sure", reason: "Acknowledgement" },
            { input: "got it", reason: "Acknowledgement" },
        ],
    },
    {
        category: "GENERIC QUESTIONS",
        tests: [
            { input: "what is React", reason: "Generic question" },
            { input: "how does MongoDB work", reason: "Generic question" },
            { input: "explain JavaScript", reason: "Generic question" },
            { input: "can you tell me about Node.js", reason: "Generic question" },
            { input: "tell me about databases", reason: "Generic question" },
            { input: "how to use React hooks", reason: "Generic question" },
        ],
    },
    {
        category: "TOO SHORT",
        tests: [
            { input: "hi", reason: "Greeting" }, // Also a greeting
            { input: "123", reason: "Message too short" },
            { input: "abc", reason: "Message too short" },
            { input: "a b c d", reason: "Message too short" },
        ],
    },
];
/**
 * Edge Cases
 */
export const edgeCasesTests = [
    {
        input: "I really enjoy using React for building web applications",
        category: "PREFERENCE",
        expectedValid: true,
        expectedType: "preference",
    },
    {
        input: "I am learning to build AI models using Python and TensorFlow",
        category: "PROJECT + SKILL",
        expectedValid: true,
        // Should capture project or skill (whichever matches first)
    },
    {
        input: "My name is Alex and I work as a machine learning engineer who loves Python",
        category: "IDENTITY + PREFERENCE",
        expectedValid: true,
        // Should capture first pattern found (identity)
    },
    {
        input: "What is your name?",
        category: "QUESTION",
        expectedValid: false,
        reason: "Generic question",
    },
];
/**
 * Run tests
 */
export function runClassificationTests() {
    console.log("\n📊 MEMORY CLASSIFICATION TEST RESULTS\n");
    let totalTests = 0;
    let passedTests = 0;
    // Test valid memories
    console.log("✅ VALID MEMORIES (Should Store)");
    console.log("═".repeat(50));
    for (const category of validMemoriesTests) {
        console.log(`\n${category.category}:`);
        for (const test of category.tests) {
            totalTests++;
            const result = memoryClassifier.classify(test.input);
            if (result.isValid === test.expectedValid) {
                console.log(`  ✓ "${test.input}"`);
                if (result.memory) {
                    console.log(`    → Type: ${result.memory.type}, Importance: ${result.memory.importance}`);
                    console.log(`    → Content: "${result.memory.content}"`);
                }
                passedTests++;
            }
            else {
                console.log(`  ✗ "${test.input}" (Expected valid but got invalid)`);
            }
        }
    }
    // Test invalid memories
    console.log("\n\n❌ INVALID MEMORIES (Should NOT Store)");
    console.log("═".repeat(50));
    for (const category of invalidMemoriesTests) {
        console.log(`\n${category.category}:`);
        for (const test of category.tests) {
            totalTests++;
            const result = memoryClassifier.classify(test.input);
            if (!result.isValid) {
                console.log(`  ✓ "${test.input}" (Skipped: ${result.reason})`);
                passedTests++;
            }
            else {
                console.log(`  ✗ "${test.input}" (Expected invalid but was classified as valid)`);
            }
        }
    }
    // Test edge cases
    console.log("\n\n🎯 EDGE CASES");
    console.log("═".repeat(50));
    for (const test of edgeCasesTests) {
        totalTests++;
        const result = memoryClassifier.classify(test.input);
        if (result.isValid === test.expectedValid) {
            console.log(`\n✓ "${test.input}"`);
            if (result.memory) {
                console.log(`  → Type: ${result.memory.type}`);
                console.log(`  → Content: "${result.memory.content}"`);
            }
            else {
                console.log(`  → Reason: ${result.reason}`);
            }
            passedTests++;
        }
        else {
            console.log(`\n✗ "${test.input}"`);
            console.log(`  Expected: ${test.expectedValid ? "valid" : "invalid"}`);
            console.log(`  Got: ${result.isValid ? "valid" : "invalid"}`);
        }
    }
    // Summary
    console.log("\n\n" + "═".repeat(50));
    console.log(`📈 TEST SUMMARY`);
    console.log("═".repeat(50));
    console.log(`Total Tests: ${totalTests}`);
    console.log(`Passed: ${passedTests}`);
    console.log(`Failed: ${totalTests - passedTests}`);
    console.log(`Pass Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%\n`);
    return passedTests === totalTests;
}
// Uncomment to run tests:
// runClassificationTests();
//# sourceMappingURL=classifier.test.js.map