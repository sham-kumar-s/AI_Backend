import mongoose, { Schema, Document } from "mongoose";
import { IUser } from "../types/index.js";
import { generateUserId } from "../utils/uuid.js";

interface IUserDocument extends Omit<IUser, "_id">, Document {}

const userSchema = new Schema<IUserDocument>(
  {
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
  },
  { timestamps: true }
);

export const User = mongoose.model<IUserDocument>("User", userSchema);
