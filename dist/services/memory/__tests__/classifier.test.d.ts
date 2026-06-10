/**
 * Test cases for Memory Classification
 * Shows exact input/output for validation
 */
/**
 * Test Suite: Valid Memories (Should Store)
 */
export declare const validMemoriesTests: {
    category: string;
    tests: ({
        input: string;
        expectedValid: boolean;
        expectedType: string;
        expectedContent: string;
    } | {
        input: string;
        expectedValid: boolean;
        expectedType: string;
        expectedContent?: undefined;
    })[];
}[];
/**
 * Test Suite: Invalid Memories (Should NOT Store)
 */
export declare const invalidMemoriesTests: {
    category: string;
    tests: {
        input: string;
        reason: string;
    }[];
}[];
/**
 * Edge Cases
 */
export declare const edgeCasesTests: ({
    input: string;
    category: string;
    expectedValid: boolean;
    expectedType: string;
    reason?: undefined;
} | {
    input: string;
    category: string;
    expectedValid: boolean;
    expectedType?: undefined;
    reason?: undefined;
} | {
    input: string;
    category: string;
    expectedValid: boolean;
    reason: string;
    expectedType?: undefined;
})[];
/**
 * Run tests
 */
export declare function runClassificationTests(): boolean;
//# sourceMappingURL=classifier.test.d.ts.map