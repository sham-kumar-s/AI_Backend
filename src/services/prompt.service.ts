/**
 * Prompt Builder Service
 * Constructs context-aware prompts using memories and conversation history
 */

import type { IMessage } from "../types/index.js";

interface RelevantMemory {
  memory: string;
  category: string;
  similarity: number;
}

class PromptService {
  /**
   * Build system prompt with memories and conversation context
   * @param relevantMemories - Top similar memories from vector search
   * @param recentMessages - Last N messages from conversation
   * @param userMessage - Current user message
   * @returns Complete system prompt for LLM
   */
  buildSystemPrompt(
    relevantMemories: RelevantMemory[],
    recentMessages: IMessage[],
    userMessage: string
  ): string {
    let prompt = "You are a helpful AI assistant with memory of user preferences and context.\n\n";

    // Add relevant memories if available
    if (relevantMemories.length > 0) {
      prompt += this.formatMemoriesSection(relevantMemories);
      prompt += "\n";
    }

    // Add recent conversation context
    if (recentMessages.length > 0) {
      prompt += this.formatConversationContext(recentMessages);
      prompt += "\n";
    }

    // Add current message
    prompt += `Current Message: "${userMessage}"\n\n`;

    // Add instructions
    prompt += this.getInstructions(relevantMemories.length > 0);

    return prompt;
  }

  /**
   * Format memories into readable section
   */
  private formatMemoriesSection(memories: RelevantMemory[]): string {
    let section = "User Context (from memory):\n";

    memories.forEach((mem, index) => {
      const relevance = `${(mem.similarity * 100).toFixed(0)}%`;
      section += `${index + 1}. [${mem.category}] ${mem.memory} (relevance: ${relevance})\n`;
    });

    return section;
  }

  /**
   * Format conversation history into readable section
   */
  private formatConversationContext(messages: IMessage[]): string {
    let section = "Recent Conversation:\n";

    // Get last 10 messages
    const recentMessages = messages.slice(-10);

    recentMessages.forEach((msg) => {
      const role = msg.role === "user" ? "You" : "Assistant";
      const timestamp = msg.timestamp
        ? new Date(msg.timestamp).toLocaleTimeString()
        : "unknown";
      section += `${role} (${timestamp}): ${msg.content}\n`;
    });

    return section;
  }

  /**
   * Get system instructions for the LLM
   */
  private getInstructions(hasMemories: boolean): string {
    let instructions = "Instructions:\n";
    instructions += "- Provide helpful and accurate responses\n";

    if (hasMemories) {
      instructions += "- Use the provided context to personalize your response\n";
      instructions += "- Reference user preferences when relevant\n";
      instructions += "- Do not mention the memory system or vector search\n";
    }

    instructions += "- If no context is available, answer normally\n";
    instructions += "- Keep responses concise and relevant\n";

    return instructions;
  }

  /**
   * Build a simple chat prompt (without system context)
   * Used for direct LLM calls without memory
   */
  buildSimpleChatPrompt(userMessage: string): string {
    return `You are a helpful AI assistant.\n\nUser: ${userMessage}\n\nAssistant:`;
  }

  /**
   * Validate prompt size
   * @param prompt - Prompt to validate
   * @returns true if prompt is within acceptable size
   */
  isPromptSizeValid(prompt: string): boolean {
    const maxSize = 4000; // 4000 characters
    return prompt.length <= maxSize;
  }

  /**
   * Truncate prompt if too large
   */
  truncatePrompt(prompt: string, maxSize: number = 4000): string {
    if (prompt.length <= maxSize) {
      return prompt;
    }

    console.warn(`⚠️  Prompt size ${prompt.length} exceeds max ${maxSize}, truncating...`);
    return prompt.substring(0, maxSize - 100) + "\n[prompt truncated]";
  }
}

export const promptService = new PromptService();
