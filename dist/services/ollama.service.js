import { Ollama } from "ollama";
import { env } from "../config/environment.js";
import { ServerError } from "../utils/errors.js";
class OllamaService {
    constructor() {
        this.ollama = new Ollama({ host: env.OLLAMA_BASE_URL });
    }
    /**
     * Generate a response from Ollama using the chat endpoint
     * @param systemPrompt - The system prompt to set context
     * @param userMessage - The user's message
     * @param model - The model to use (defaults to OLLAMA_MODEL)
     * @returns The AI-generated response
     */
    async generateResponse(systemPrompt, userMessage, model = env.OLLAMA_MODEL) {
        try {
            let fullResponse = "";
            const response = await this.ollama.generate({
                model,
                prompt: `${systemPrompt}\n\nUser: ${userMessage}\n\nAssistant:`,
                stream: false,
            });
            fullResponse = response.response.trim();
            return fullResponse;
        }
        catch (error) {
            console.error("❌ Ollama generation error:", error);
            throw new ServerError("Failed to generate response from Ollama");
        }
    }
    /**
     * Extract memories from a message
     * @param userMessage - The message to extract memories from
     * @returns Parsed memory extraction response
     */
    async extractMemories(userMessage) {
        try {
            const extractionPrompt = `Extract any memory-worthy facts from this message. 
Return a JSON object with keys: store (boolean), type (string: identity/preference/fact/context), content (string), importance (number 1-10).
Only include type, content, and importance if store is true.

Message: "${userMessage}"

Respond with ONLY valid JSON, no additional text.`;
            let response = "";
            const ollamaResponse = await this.ollama.generate({
                model: env.OLLAMA_MEMORY_MODEL,
                prompt: extractionPrompt,
                stream: false,
            });
            response = ollamaResponse.response.trim();
            // Extract JSON from response
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
                return { store: false };
            }
            const parsed = JSON.parse(jsonMatch[0]);
            return parsed;
        }
        catch (error) {
            console.error("❌ Memory extraction error:", error);
            // Return default response on error
            return { store: false };
        }
    }
    /**
     * Check if Ollama is available
     * @returns true if Ollama is reachable, false otherwise
     */
    async isAvailable() {
        try {
            const response = await this.ollama.list();
            return !!response;
        }
        catch (error) {
            console.error("❌ Ollama availability check failed:", error);
            return false;
        }
    }
}
export const ollamaService = new OllamaService();
//# sourceMappingURL=ollama.service.js.map