import { z } from "zod";
import {
  paginationSchema,
  skillsQuerySchema,
  skillsSchema,
} from "./commonValidators.js";

export const createInternshipSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(140),
  description: z
    .string()
    .trim()
    .min(20, "Description must be at least 20 characters")
    .max(5000),
  city: z.string().trim().min(2, "City is required").max(80),
  duration: z.string().trim().min(2, "Duration is required").max(80),
  requiredSkills: skillsSchema.refine((skills) => skills.length > 0, {
    message: "At least one required skill is needed",
  }),
  status: z.enum(["open", "closed"]).optional().default("open"),
});

export const updateInternshipSchema = z
  .object({
    title: z.string().trim().min(3).max(140).optional(),
    description: z.string().trim().min(20).max(5000).optional(),
    city: z.string().trim().min(2).max(80).optional(),
    duration: z.string().trim().min(2).max(80).optional(),
    requiredSkills: skillsSchema
      .refine((skills) => skills.length > 0, {
        message: "At least one required skill is needed",
      })
      .optional(),
    status: z.enum(["open", "closed"]).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update",
  });

export const internshipQuerySchema = z.object({
  ...paginationSchema,
  search: z.string().trim().max(100).optional(),
  city: z.string().trim().max(80).optional(),
  duration: z.string().trim().max(80).optional(),
  skills: skillsQuerySchema,
  sort: z.enum(["newest", "oldest", "title"]).optional(),
});

export const companyInternshipQuerySchema = internshipQuerySchema.extend({
  status: z.enum(["open", "closed", "all"]).optional(),
});
