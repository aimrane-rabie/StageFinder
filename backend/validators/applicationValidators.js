import { z } from "zod";
import { APPLICATION_STATUSES } from "../models/Application.js";
import { objectIdSchema, paginationSchema } from "./commonValidators.js";

export const createApplicationSchema = z.object({
  internshipId: objectIdSchema,
  coverLetter: z.string().trim().max(3000).optional().default(""),
});

export const updateApplicationStatusSchema = z.object({
  status: z.enum(APPLICATION_STATUSES, {
    message: "Invalid application status",
  }),
});

export const applicationQuerySchema = z.object({
  ...paginationSchema,
  internshipId: objectIdSchema.optional(),
  status: z.enum(APPLICATION_STATUSES).optional(),
  sort: z.enum(["newest", "oldest", "score"]).optional(),
});
