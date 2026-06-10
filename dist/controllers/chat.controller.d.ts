import { Request, Response } from "express";
/**
 * POST /api/chat/send
 * Send a message to the chat
 */
export declare const sendMessage: (req: Request, res: Response, next: import("express").NextFunction) => void;
/**
 * GET /api/chat/:chatId
 * Get a specific chat with all messages
 */
export declare const getChat: (req: Request, res: Response, next: import("express").NextFunction) => void;
/**
 * GET /api/chat/user/:userId
 * Get all chats for a user
 */
export declare const getUserChats: (req: Request, res: Response, next: import("express").NextFunction) => void;
/**
 * DELETE /api/chat/:chatId
 * Delete a specific chat
 */
export declare const deleteChat: (req: Request, res: Response, next: import("express").NextFunction) => void;
/**
 * GET /api/chat/memories/:userId
 * Get all memories for a user
 */
export declare const getUserMemories: (req: Request, res: Response, next: import("express").NextFunction) => void;
/**
 * DELETE /api/chat/memories/:userId
 * Clear all memories for a user
 */
export declare const clearMemories: (req: Request, res: Response, next: import("express").NextFunction) => void;
//# sourceMappingURL=chat.controller.d.ts.map