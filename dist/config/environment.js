import dotenv from "dotenv";
dotenv.config();
export const env = {
    // Server
    PORT: parseInt(process.env.PORT || "5000", 10),
    NODE_ENV: process.env.NODE_ENV || "development",
    // Database
    MONGODB_URI: process.env.MONGODB_URI || "mongodb://localhost:27017/ai_chat",
    // Ollama
    OLLAMA_BASE_URL: process.env.OLLAMA_BASE_URL || "http://localhost:11434",
    OLLAMA_MODEL: process.env.OLLAMA_MODEL || "llama2",
    OLLAMA_MEMORY_MODEL: process.env.OLLAMA_MEMORY_MODEL || "llama2",
    // Qdrant Vector Database
    QDRANT_HOST: process.env.QDRANT_HOST || "localhost",
    QDRANT_PORT: parseInt(process.env.QDRANT_PORT || "6333", 10),
    // CORS
    CORS_ORIGIN: process.env.CORS_ORIGIN || "http://localhost:5173",
    // Utilities
    isDevelopment: process.env.NODE_ENV === "development",
    isProduction: process.env.NODE_ENV === "production",
};
//# sourceMappingURL=environment.js.map