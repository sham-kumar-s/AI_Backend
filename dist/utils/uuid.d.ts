/**
 * UUID Utility
 * Generates and manages permanent user identifiers
 * Uses UUID v4 for unique, collision-free IDs
 */
/**
 * Generate a unique UUID v4 identifier
 * Used as permanent userId for users
 * Should be generated once during user creation
 */
export declare function generateUserId(): string;
/**
 * Validate if string is a valid UUID v4
 */
export declare function isValidUserId(userId: string): boolean;
//# sourceMappingURL=uuid.d.ts.map