/**
 * UUID Utility
 * Generates and manages permanent user identifiers
 * Uses UUID v4 for unique, collision-free IDs
 */
import { v4 as uuidv4 } from "uuid";
/**
 * Generate a unique UUID v4 identifier
 * Used as permanent userId for users
 * Should be generated once during user creation
 */
export function generateUserId() {
    return uuidv4();
}
/**
 * Validate if string is a valid UUID v4
 */
export function isValidUserId(userId) {
    const uuidv4Regex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidv4Regex.test(userId);
}
//# sourceMappingURL=uuid.js.map