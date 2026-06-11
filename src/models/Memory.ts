import mongoose, { Schema, Document } from "mongoose";
import { IMemory, MemoryType, MemoryStatus } from "../types/index.js";

interface IMemoryDocument extends Omit<IMemory, "_id">, Document {}

const memorySchema = new Schema<IMemoryDocument>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    username: {
      type: String,
      default: null,
    },
    type: {
      type: String,
      enum: ["identity", "preference", "fact", "context"],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    importance: {
      type: Number,
      min: 1,
      max: 10,
      default: 5,
    },
    // Phase 3: Memory Quality Management
    memoryKey: {
      type: String,
      default: null,
      index: true,
    },
    memoryVersion: {
      type: Number,
      default: 1,
    },
    lastReferencedAt: {
      type: Date,
      default: null,
      index: true,
    },
    // Phase 4: Memory Categorization
    category: {
      type: String,
      enum: ["single_value", "multi_value"],
      default: "multi_value",
    },
    value: {
      type: String,
      default: null,
    },
    // Phase 5: Memory Schema Upgrade - Metadata & Quality
    normalizedValue: {
      type: String,
      default: null,
      index: true,
    },
    sourceMessage: {
      type: String,
      default: null,
    },
    confidence: {
      type: Number,
      min: 0,
      max: 1,
      default: 0.75,
    },
    tags: {
      type: [String],
      default: [],
      index: true,
    },
    status: {
      type: String,
      enum: ["active", "obsolete", "archived", "contradicted"],
      default: "active",
      index: true,
    },
    referenceCount: {
      type: Number,
      default: 1,
    },
    // Phase 6: Vector embedding for similarity search
    embedding: {
      type: [Number],
      default: null,
      index: false, // Not indexed in MongoDB, only in Qdrant
    },
    embeddingModelUsed: {
      type: String,
      default: "nomic-embed-text",
    },
    vectorSearchEnabled: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Index for efficient querying
memorySchema.index({ userId: 1, type: 1 });
memorySchema.index({ userId: 1, importance: -1 });
// Phase 3: Index for duplicate detection
memorySchema.index({ userId: 1, type: 1, memoryKey: 1 });
// Phase 4: Index for value-based duplicate detection (multi-value)
memorySchema.index({ userId: 1, type: 1, memoryKey: 1, value: 1 });
// Phase 5: Compound indexes for efficient querying
memorySchema.index({ userId: 1, memoryKey: 1 });
memorySchema.index({ userId: 1, memoryKey: 1, normalizedValue: 1 });
// Phase 5: Status and reference tracking indexes
memorySchema.index({ userId: 1, status: 1 });
memorySchema.index({ userId: 1, referenceCount: -1 });

export const Memory = mongoose.model<IMemoryDocument>("Memory", memorySchema);
