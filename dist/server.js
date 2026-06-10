import express from "express";
import cors from "cors";
import { connectDB } from "./config/database.js";
import { env } from "./config/environment.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { ollamaService } from "./services/ollama.service.js";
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
╔════════════════════════════════════════╗
║   🤖 AI Chat Application Started       ║
╠════════════════════════════════════════╣
║   Server: http://localhost:${env.PORT}         ║
║   MongoDB: ${env.MONGODB_URI}    ║
║   Ollama: ${env.OLLAMA_BASE_URL}      ║
║   Model: ${env.OLLAMA_MODEL}              ║
║   Environment: ${env.NODE_ENV}           ║
╚════════════════════════════════════════╝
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