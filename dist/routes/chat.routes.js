import express from "express";
import * as chatController from "../controllers/chat.controller.js";
const router = express.Router();
/**
 * Chat endpoints
 */
router.post("/send", chatController.sendMessage);
router.get("/:chatId", chatController.getChat);
router.get("/user/:userId", chatController.getUserChats);
router.delete("/:chatId", chatController.deleteChat);
/**
 * Memory endpoints
 */
router.get("/memories/:userId", chatController.getUserMemories);
router.delete("/memories/:userId", chatController.clearMemories);
export default router;
//# sourceMappingURL=chat.routes.js.map