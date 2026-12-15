import express from "express";
import {
  startConversation,
  getConversations,
  getMessages,
  sendMessage,
  markConversationRead,
  getUnreadMessageCount,
} from "../controllers/conversationController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validateBody, validateObjectId, validateQuery } from "../middleware/validate.js";
import { writeLimiter } from "../middleware/rateLimiters.js";
import {
  startConversationSchema,
  sendMessageSchema,
  conversationQuerySchema,
  messageQuerySchema,
} from "../validators/conversationValidators.js";

const router = express.Router();

router.post(
  "/",
  protect,
  writeLimiter,
  validateBody(startConversationSchema),
  startConversation,
);
router.get("/", protect, validateQuery(conversationQuerySchema), getConversations);
router.get("/unread-count", protect, getUnreadMessageCount);
router.get(
  "/:id/messages",
  protect,
  validateObjectId(),
  validateQuery(messageQuerySchema),
  getMessages,
);
router.post(
  "/:id/messages",
  protect,
  validateObjectId(),
  writeLimiter,
  validateBody(sendMessageSchema),
  sendMessage,
);
router.patch("/:id/read", protect, validateObjectId(), markConversationRead);

export default router;
