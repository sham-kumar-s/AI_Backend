import mongoose from "mongoose";
export const connectDB = async () => {
    try {
        const mongodbUri = process.env.MONGODB_URI || "mongodb://localhost:27017/ai_chat";
        await mongoose.connect(mongodbUri);
        console.log("✅ MongoDB connected successfully");
    }
    catch (error) {
        console.error("❌ MongoDB connection failed:", error);
        process.exit(1);
    }
};
export const disconnectDB = async () => {
    try {
        await mongoose.disconnect();
        console.log("✅ MongoDB disconnected");
    }
    catch (error) {
        console.error("❌ MongoDB disconnection failed:", error);
    }
};
//# sourceMappingURL=database.js.map