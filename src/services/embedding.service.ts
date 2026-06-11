/**
 * Embedding Service
 * Generates vector embeddings using Ollama's nomic-embed-text model
 */

import axios from "axios";

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || "http://localhost:11434";
const EMBEDDING_MODEL = "nomic-embed-text";

interface EmbeddingResponse {
  embedding?: number[];
  embeddings?: number[][];
}

class EmbeddingService {
  /**
   * Generate embedding for a given text using nomic-embed-text
   * @param text - The text to embed
   * @returns Vector embedding (1536 dimensions)
   */
  async generateEmbedding(text: string): Promise<number[]> {
    try {
      if (!text || text.trim().length === 0) {
        console.warn("⚠️  Empty text provided for embedding");
        return [];
      }

      console.log(`🔄 Generating embedding for: "${text.substring(0, 50)}..."`);

      // [EMBEDDING_REQUEST] Log request details
      const requestUrl = `${OLLAMA_BASE_URL}/api/embed`;
      const inputLength = text.length;
      const inputPreview = text.substring(0, 100);
      
      console.log(`[EMBEDDING_REQUEST] URL: ${requestUrl}`);
      console.log(`[EMBEDDING_REQUEST] Model: ${EMBEDDING_MODEL}`);
      console.log(`[EMBEDDING_REQUEST] Input text length: ${inputLength} characters`);
      console.log(`[EMBEDDING_REQUEST] Input preview: "${inputPreview}${inputLength > 100 ? '...' : ''}"`);
      console.log(`[EMBEDDING_REQUEST] Timeout: 30000ms`);

      const response = await axios.post<EmbeddingResponse>(
        requestUrl,
        {
          model: EMBEDDING_MODEL,
          input: text,
        },
        { timeout: 30000 }
      );

      // [EMBEDDING_RESPONSE] Log response details
      console.log(`[EMBEDDING_RESPONSE] Status Code: ${response.status}`);
      console.log(`[EMBEDDING_RESPONSE] Status Text: ${response.statusText}`);
      console.log(`[EMBEDDING_RESPONSE] Response Headers:`, response.headers);
      console.log(`[EMBEDDING_RESPONSE] Full Response Body:`, JSON.stringify(response.data, null, 2));

      // Check if embedding field exists
      if (!response.data) {
        console.error(`[EMBEDDING_ERROR] Response data is null or undefined`);
        throw new Error("Ollama response data is empty");
      }

      console.log(`[EMBEDDING_RESPONSE] Embedding field exists: ${!!response.data.embedding}`);
      console.log(`[EMBEDDING_RESPONSE] Embeddings array exists: ${!!response.data.embeddings}`);
      console.log(`[EMBEDDING_RESPONSE] Response data keys:`, Object.keys(response.data));

      // Extract embedding: support both formats
      // Format 1: { embedding: [...] }
      // Format 2: { embeddings: [[...]] }
      let embedding: number[] | null = null;

      if (response.data.embedding && Array.isArray(response.data.embedding)) {
        console.log(`[EMBEDDING_RESPONSE] Using response.data.embedding format`);
        embedding = response.data.embedding;
      } else if (response.data.embeddings && Array.isArray(response.data.embeddings)) {
        console.log(`[EMBEDDING_RESPONSE] Using response.data.embeddings[0] format`);
        if (response.data.embeddings.length > 0 && Array.isArray(response.data.embeddings[0])) {
          embedding = response.data.embeddings[0];
          console.log(`[EMBEDDING_RESPONSE] Extracted first embedding from embeddings array`);
        } else {
          console.error(`[EMBEDDING_ERROR] Embeddings array is empty or first element is not an array`);
        }
      }

      if (!embedding || embedding.length === 0) {
        console.error(`[EMBEDDING_ERROR] No valid embedding found in response`);
        console.error(`[EMBEDDING_ERROR] Response structure:`, Object.keys(response.data));
        throw new Error("Empty embedding returned from Ollama");
      }

      console.log(`[EMBEDDING_RESPONSE] Embedding type: ${typeof embedding}`);
      console.log(`[EMBEDDING_RESPONSE] Embedding is array: ${Array.isArray(embedding)}`);
      console.log(`[EMBEDDING_RESPONSE] Embedding length: ${embedding.length} dimensions`);
      console.log(`[EMBEDDING_RESPONSE] First 5 values: ${embedding.slice(0, 5)}`);

      console.log(`✅ Embedding generated successfully (${embedding.length} dimensions)`);
      return embedding;
    } catch (error: any) {
      console.error(`[EMBEDDING_ERROR] Exception caught in generateEmbedding`);
      console.error(`[EMBEDDING_ERROR] Error message: ${error.message}`);
      console.error(`[EMBEDDING_ERROR] Error code: ${error.code}`);
      console.error(`[EMBEDDING_ERROR] Error response status: ${error.response?.status}`);
      console.error(`[EMBEDDING_ERROR] Error response data:`, error.response?.data);
      console.error(`[EMBEDDING_ERROR] Full error:`, error);
      console.error(`[EMBEDDING_ERROR] Stack trace:`, error.stack);
      throw error;
    }
  }

  /**
   * Generate embeddings for multiple texts
   * @param texts - Array of texts to embed
   * @returns Array of vector embeddings
   */
  async generateBatchEmbeddings(texts: string[]): Promise<number[][]> {
    try {
      console.log(`[EMBEDDING_BATCH] Starting batch embedding generation for ${texts.length} texts`);
      const embeddings: number[][] = [];

      for (let i = 0; i < texts.length; i++) {
        const text = texts[i];
        console.log(`[EMBEDDING_BATCH] Processing text ${i + 1}/${texts.length}: "${text.substring(0, 50)}..."`);
        try {
          const embedding = await this.generateEmbedding(text);
          embeddings.push(embedding);
          console.log(`[EMBEDDING_BATCH] Successfully embedded text ${i + 1}`);
        } catch (textError: any) {
          console.error(`[EMBEDDING_BATCH] Error embedding text ${i + 1}: ${textError.message}`);
          // Continue with next text
        }
      }

      console.log(`✅ Generated ${embeddings.length}/${texts.length} embeddings successfully`);
      return embeddings;
    } catch (error: any) {
      console.error(`[EMBEDDING_BATCH] Error in batch embedding generation`);
      console.error(`[EMBEDDING_BATCH] Error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get embedding model info and vector size
   */
  async getEmbeddingModelInfo(): Promise<{ vectorSize: number }> {
    try {
      console.log(`[EMBEDDING_MODEL_INFO] Fetching embedding model information...`);
      // Test with a sample text to get vector size
      const sampleText = "test";
      console.log(`[EMBEDDING_MODEL_INFO] Using sample text: "${sampleText}"`);
      
      const sampleEmbedding = await this.generateEmbedding(sampleText);
      
      console.log(`[EMBEDDING_MODEL_INFO] Sample embedding length: ${sampleEmbedding.length}`);
      return {
        vectorSize: sampleEmbedding.length,
      };
    } catch (error: any) {
      console.error(`[EMBEDDING_MODEL_INFO] Error getting embedding model info`);
      console.error(`[EMBEDDING_MODEL_INFO] Error message: ${error.message}`);
      console.error(`[EMBEDDING_MODEL_INFO] Stack trace:`, error.stack);
      throw error;
    }
  }
}

export const embeddingService = new EmbeddingService();
