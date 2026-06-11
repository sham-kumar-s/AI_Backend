// User Types
export interface IUser {
  _id?: string;
  userId: string; // UUID v4 - permanent identifier
  name: string; // username - display name only
  createdAt?: Date;
  updatedAt?: Date;
}

// Chat Types
export interface IMessage {
  role: "user" | "assistant" | "system";
  content: string;
  timestamp?: Date;
}

export interface IChat {
  _id?: string;
  userId: string;
  title: string;
  messages: IMessage[];
  createdAt?: Date;
  updatedAt?: Date;
}

// Memory Types
export type MemoryType = "identity" | "preference" | "fact" | "context";

export enum MemoryCategory {
  SINGLE_VALUE = "single_value",
  MULTI_VALUE = "multi_value",
}

export interface IMemory {
  _id?: string;
  userId: string; // UUID - permanent identifier
  username?: string; // Display name only (optional for backward compat)
  type: MemoryType;
  content: string;
  importance: number; // 1-10 scale
  // Phase 3: Memory Quality Management
  memoryKey?: string | null; // Key for duplicate detection (e.g., "name", "favorite_language")
  memoryVersion?: number; // Version counter for updates
  lastReferencedAt?: Date | null; // When memory was last used
  // Phase 4: Memory Categorization
  category?: MemoryCategory; // SINGLE_VALUE or MULTI_VALUE
  value?: string | null; // Specific value for the memory (e.g., "Java", "TypeScript")
  // Phase 5: Memory Schema Upgrade - Metadata & Quality
  normalizedValue?: string | null; // Normalized value for duplicate detection (lowercase, trimmed)
  sourceMessage?: string | null; // Original message that generated this memory
  confidence?: number; // Confidence score (0-1) based on certainty level
  tags?: string[]; // Auto-generated tags for categorization (e.g., ["programming", "language", "java"])
  status?: MemoryStatus; // Memory status (active, obsolete, archived, contradicted)
  referenceCount?: number; // Number of times this memory was referenced/repeated
  // Phase 6: Vector Embeddings for Similarity Search
  embedding?: number[] | null; // Vector embedding (768 dimensions for nomic-embed-text)
  embeddingModelUsed?: string; // Model used for embedding (e.g., "nomic-embed-text")
  vectorSearchEnabled?: boolean; // Whether this memory is searchable via vectors
  createdAt?: Date;
  updatedAt?: Date;
}

export type MemoryStatus = "active" | "obsolete" | "archived" | "contradicted";

// Memory Extraction Response
export interface IMemoryExtractionResponse {
  store: boolean;
  type?: MemoryType;
  content?: string;
  importance?: number;
}

// Chat Request/Response
export interface IChatRequest {
  userId: string;
  chatId?: string;
  message: string;
}

export interface IChatResponse {
  chatId: string;
  message: IMessage;
  memories: IMemory[];
}

// Ollama Response
export interface IOllamaResponse {
  model: string;
  response: string;
  done: boolean;
  context?: number[];
}
