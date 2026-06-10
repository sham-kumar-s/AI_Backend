import mongoose, { Schema } from "mongoose";
const messageSchema = new Schema({
    role: {
        type: String,
        enum: ["user", "assistant", "system"],
        required: true,
    },
    content: {
        type: String,
        required: true,
    },
    timestamp: {
        type: Date,
        default: Date.now,
    },
}, { _id: false });
const chatSchema = new Schema({
    userId: {
        type: String,
        required: true,
        index: true,
    },
    title: {
        type: String,
        required: true,
        default: "New Chat",
    },
    messages: {
        type: [messageSchema],
        default: [],
    },
}, { timestamps: true });
export const Chat = mongoose.model("Chat", chatSchema);
//# sourceMappingURL=Chat.js.map