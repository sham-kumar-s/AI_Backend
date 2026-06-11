import express from "express";
import cors from "cors";
import { connectDB } from "./config/database.js";
import { env } from "./config/environment.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { ollamaService } from "./services/ollama.service.js";
import { qdrantService } from "./services/qdrant.service.js";
import { embeddingService } from "./services/embedding.service.js";
import chatRoutes from "./routes/chat.routes.js";
const app = express();
// Middleware
app.use(cors({ origin: env.CORS_ORIGIN }));
app.use(express.json());
// Health check endpoint
app.get("/health", (_req, res) => {
    res.status(200).json({
        status: "ok",
        message: "Server is running",
        timestamp: new Date().toISOString(),
    });
});
// API Routes
app.use("/api/chat", chatRoutes);
// 404 handler
app.use((_req, res) => {
    res.status(404).json({
        status: "error",
        message: "Route not found",
    });
});
// Error handling middleware (must be last)
app.use(errorHandler);
// Start server
const startServer = async () => {
    try {
        // Connect to MongoDB
        await connectDB();
        // Initialize Qdrant vector database
        console.log("🔄 Initializing Qdrant vector database...");
        await qdrantService.initialize();
        console.log("✅ Qdrant initialized");
        // Check embedding model availability
        console.log("🔄 Checking embedding model...");
        try {
            console.log(`[SERVER_INIT] Attempting to initialize embedding model...`);
            console.log(`[SERVER_INIT] Ollama Base URL: ${env.OLLAMA_BASE_URL}`);
            console.log(`[SERVER_INIT] Embedding Model: nomic-embed-text`);
            const modelInfo = await embeddingService.getEmbeddingModelInfo();
            console.log(`✅ Embedding model ready (vector size: ${modelInfo.vectorSize})`);
            console.log(`[SERVER_INIT] Embedding model successfully initialized with vector size: ${modelInfo.vectorSize}`);
        }
        catch (err) {
            console.warn("⚠️  Warning: Embedding model check failed. Make sure Ollama is running with nomic-embed-text.");
            console.error(`[SERVER_INIT] Embedding model initialization failed:`);
            console.error(`[SERVER_INIT] Error: ${err.message}`);
            console.error(`[SERVER_INIT] Stack: ${err.stack}`);
        }
        // Check Ollama availability
        const ollamaAvailable = await ollamaService.isAvailable();
        if (!ollamaAvailable) {
            console.warn("⚠️  Warning: Ollama is not available. Make sure Ollama is running.");
        }
        else {
            console.log("✅ Ollama is available");
        }
        // Start listening
        app.listen(env.PORT, () => {
            console.log(`
╔═══════════════════════════════════════════════════════╗
║   🤖 AI Chat Application with Vector Memory Started   ║
╠═══════════════════════════════════════════════════════╣
║   Server: http://localhost:${env.PORT}                     ║
║   MongoDB: ${env.MONGODB_URI}                           ║
║   Qdrant: http://${env.QDRANT_HOST}:${env.QDRANT_PORT}                        ║
║   Ollama: ${env.OLLAMA_BASE_URL}                  ║
║   Chat Model: ${env.OLLAMA_MODEL}                           ║
║   Embedding Model: nomic-embed-text                   ║
║   Environment: ${env.NODE_ENV}                           ║
╚═══════════════════════════════════════════════════════╝
      `);
        });
    }
    catch (error) {
        console.error("❌ Failed to start server:", error);
        process.exit(1);
    }
};
startServer();
//# sourceMappingURL=server.js.map