/**
 * Qdrant Vector Database Service
 * Manages vector storage and similarity search for memories
 * Uses HTTP API directly to avoid client library issues
 */

import axios from "axios";

const QDRANT_URL = `http://${process.env.QDRANT_HOST || "localhost"}:${process.env.QDRANT_PORT || "6333"}`;
const QDRANT_COLLECTION = "user_memories";
const VECTOR_SIZE = 768; // nomic-embed-text vector size
const SIMILARITY_THRESHOLD = 0.7;
const MAX_RESULTS = 5;

interface MemoryPoint {
  memoryId: string;
  userId: string;
  memory: string;
  category: string;
  createdAt: string;
}

interface SearchResult {
  memoryId: string;
  userId: string;
  memory: string;
  category: string;
  similarity: number;
}

class QdrantService {
  private isInitialized = false;

  /**
   * Initialize Qdrant collection
   * Call this on service startup
   */
  async initialize(): Promise<void> {
    try {
      console.log("🔄 Initializing Qdrant...");

      // Check collection exists
      try {
        await axios.get(`${QDRANT_URL}/collections/${QDRANT_COLLECTION}`);
        console.log(`✅ Collection exists: ${QDRANT_COLLECTION}`);
      } catch (err: any) {
        if (err.response?.status === 404) {
          console.log(`📦 Creating collection: ${QDRANT_COLLECTION}`);
          await axios.put(`${QDRANT_URL}/collections/${QDRANT_COLLECTION}`, {
            vectors: {
              size: VECTOR_SIZE,
              distance: "Cosine",
            },
          });
          console.log(`✅ Collection created`);
        } else {
          throw err;
        }
      }

      this.isInitialized = true;
    } catch (error) {
      console.error("❌ Error initializing Qdrant:", error);
      throw error;
    }
  }

  /**
   * Store a memory vector in Qdrant
   * @param memoryId - Unique memory ID
   * @param userId - User ID
   * @param memory - Original memory text
   * @param embedding - Vector embedding
   * @param category - Memory category (profile, preferences, goals, etc.)
   */
  async storeMemory(
    memoryId: string,
    userId: string,
    memory: string,
    embedding: number[],
    category: string
  ): Promise<void> {
    try {
      if (!this.isInitialized) {
        await this.initialize();
      }

      const pointId = this.hashToId(`${userId}_${memoryId}`);

      await axios.put(`${QDRANT_URL}/collections/${QDRANT_COLLECTION}/points`, {
        points: [
          {
            id: pointId,
            vector: embedding,
            payload: {
              memoryId,
              userId,
              memory,
              category,
              createdAt: new Date().toISOString(),
            },
          },
        ],
      });

      console.log(`✅ Memory stored in Qdrant: ${memoryId}`);
    } catch (error) {
      console.error("❌ Error storing memory in Qdrant:", error);
      throw error;
    }
  }

  /**
   * Search for similar memories
   * @param queryEmbedding - Query vector
   * @param userId - User ID (filter by user)
   * @param limit - Maximum results (default 5)
   * @returns Array of relevant memories sorted by similarity
   */
  async searchMemories(
    queryEmbedding: number[],
    userId: string,
    limit: number = MAX_RESULTS
  ): Promise<SearchResult[]> {
    try {
      if (!this.isInitialized) {
        await this.initialize();
      }

      console.log(`🔍 Searching Qdrant for user: ${userId}`);

      const response = await axios.post(`${QDRANT_URL}/collections/${QDRANT_COLLECTION}/points/search`, {
        vector: queryEmbedding,
        limit: limit * 2,
        filter: {
          must: [
            {
              key: "userId",
              match: {
                value: userId,
              },
            },
          ],
        },
        with_payload: true,
      });

      const results = response.data.result || [];

      // Filter by similarity threshold and sort
      const memories: SearchResult[] = results
        .filter((result: any) => result.score >= SIMILARITY_THRESHOLD)
        .slice(0, limit)
        .map((result: any) => ({
          memoryId: result.payload.memoryId,
          userId: result.payload.userId,
          memory: result.payload.memory,
          category: result.payload.category,
          similarity: result.score,
        }));

      console.log(`✅ Found ${memories.length} relevant memories`);
      return memories;
    } catch (error) {
      console.error("❌ Error searching memories:", error);
      return [];
    }
  }

  /**
   * Delete a memory from Qdrant
   * @param memoryId - Memory ID to delete
   * @param userId - User ID
   */
  async deleteMemory(memoryId: string, userId: string): Promise<void> {
    try {
      if (!this.isInitialized) {
        await this.initialize();
      }

      const pointId = this.hashToId(`${userId}_${memoryId}`);

      await axios.delete(`${QDRANT_URL}/collections/${QDRANT_COLLECTION}/points`, {
        data: {
          points: [pointId],
        },
      });

      console.log(`✅ Memory deleted from Qdrant: ${memoryId}`);
    } catch (error) {
      console.error("❌ Error deleting memory:", error);
      throw error;
    }
  }

  /**
   * Delete all memories for a user
   * @param userId - User ID
   */
  async deleteUserMemories(userId: string): Promise<number> {
    try {
      if (!this.isInitialized) {
        await this.initialize();
      }

      await axios.delete(`${QDRANT_URL}/collections/${QDRANT_COLLECTION}/points`, {
        data: {
          filter: {
            must: [
              {
                key: "userId",
                match: {
                  value: userId,
                },
              },
            ],
          },
        },
      });

      console.log(`✅ Deleted memories for user: ${userId}`);
      return 1; // We don't get count from direct API
    } catch (error) {
      console.error("❌ Error deleting user memories:", error);
      throw error;
    }
  }

  /**
   * Convert string to consistent numeric ID
   * Used for Qdrant point IDs
   */
  private hashToId(input: string): number {
    let hash = 0;
    for (let i = 0; i < input.length; i++) {
      const char = input.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash);
  }

  /**
   * Get collection statistics
   */
  async getCollectionStats(): Promise<any> {
    try {
      if (!this.isInitialized) {
        await this.initialize();
      }

      const response = await axios.get(`${QDRANT_URL}/collections/${QDRANT_COLLECTION}`);
      return {
        pointCount: response.data.result?.points_count,
        vectorsCount: response.data.result?.vectors_count,
      };
    } catch (error) {
      console.error("❌ Error getting collection stats:", error);
      throw error;
    }
  }
}

export const qdrantService = new QdrantService();
