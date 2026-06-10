declare class OllamaService {
    private ollama;
    constructor();
    /**
     * Generate a response from Ollama using the chat endpoint
     * @param systemPrompt - The system prompt to set context
     * @param userMessage - The user's message
     * @param model - The model to use (defaults to OLLAMA_MODEL)
     * @returns The AI-generated response
     */
    generateResponse(systemPrompt: string, userMessage: string, model?: string): Promise<string>;
    /**
     * Extract memories from a message
     * @param userMessage - The message to extract memories from
     * @returns Parsed memory extraction response
     */
    extractMemories(userMessage: string): Promise<any>;
    /**
     * Check if Ollama is available
     * @returns true if Ollama is reachable, false otherwise
     */
    isAvailable(): Promise<boolean>;
}
export declare const ollamaService: OllamaService;
export {};
//# sourceMappingURL=ollama.service.d.ts.map