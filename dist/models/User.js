import mongoose, { Schema } from "mongoose";
import { generateUserId } from "../utils/uuid.js";
const userSchema = new Schema({
    userId: {
        type: String,
        required: true,
        unique: true,
        default: generateUserId,
        index: true,
    },
    name: {
        type: String,
        required: true,
        trim: true,
    },
}, { timestamps: true });
export const User = mongoose.model("User", userSchema);
//# sourceMappingURL=User.js.map