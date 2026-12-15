import { z } from "zod";
import { objectIdSchema, paginationSchema } from "./commonValidators.js";

export const startConversationSchema = z.object({
  participantId: objectIdSchema,
});

export const sendMessageSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Message cannot be empty")
    .max(2000, "Message is too long"),
});

export const conversationQuerySchema = z.object({
  ...paginationSchema,
});

export const messageQuerySchema = z.object({
  ...paginationSchema,
});
