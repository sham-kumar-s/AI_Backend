import { Request, Response } from "express";
import { chatService } from "../services/chat.service.js";
import { memoryService } from "../services/memory.service.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { ValidationError } from "../utils/errors.js";

/**
 * POST /api/chat/send
 * Send a message to the chat
 */
export const sendMessage = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { userId, message, chatId } = req.body;

  if (!userId) {
    throw new ValidationError("userId (username) is required");
  }
  if (!message) {
    throw new ValidationError("message is required");
  }

  // userId from frontend is actually the username (display name)
  // Pass it as username to the service
  const response = await chatService.processMessage(userId, message, chatId);

  res.status(200).json({
    status: "success",
    data: response,
  });
});

/**
 * GET /api/chat/:chatId
 * Get a specific chat with all messages
 */
export const getChat = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { chatId } = req.params;
  const { userId } = req.query;

  if (!userId) {
    throw new ValidationError("userId is required");
  }

  const chat = await chatService.getOrCreateChat(userId as string, chatId);

  res.status(200).json({
    status: "success",
    data: chat,
  });
});

/**
 * GET /api/chat/user/:userId
 * Get all chats for a user
 */
export const getUserChats = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { userId } = req.params;

  if (!userId) {
    throw new ValidationError("userId is required");
  }

  const chats = await chatService.getUserChats(userId);

  res.status(200).json({
    status: "success",
    data: chats,
  });
});

/**
 * DELETE /api/chat/:chatId
 * Delete a specific chat
 */
export const deleteChat = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { chatId } = req.params;
  const { userId } = req.query;

  if (!userId) {
    throw new ValidationError("userId is required");
  }

  await chatService.deleteChat(chatId, userId as string);

  res.status(200).json({
    status: "success",
    message: "Chat deleted successfully",
  });
});

/**
 * GET /api/chat/memories/:userId
 * Get all memories for a user
 */
export const getUserMemories = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { userId } = req.params;
    const { limit = "10" } = req.query;

    if (!userId) {
      throw new ValidationError("userId is required");
    }

    const memories = await memoryService.getRelevantMemories(
      userId,
      parseInt(limit as string, 10)
    );

    res.status(200).json({
      status: "success",
      data: memories,
    });
  }
);

/**
 * DELETE /api/chat/memories/:userId
 * Clear all memories for a user
 */
export const clearMemories = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { userId } = req.params;

  if (!userId) {
    throw new ValidationError("userId is required");
  }

  const deletedCount = await memoryService.clearUserMemories(userId);

  res.status(200).json({
    status: "success",
    message: `Cleared ${deletedCount} memories`,
  });
});
