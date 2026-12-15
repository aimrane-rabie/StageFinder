import { z } from "zod";
import {
  emailSchema,
  objectIdSchema,
  passwordSchema,
  skillsSchema,
} from "./commonValidators.js";

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
    email: emailSchema,
    password: passwordSchema,
    role: z.enum(["student", "company"], {
      message: "Role must be student or company",
    }),
    skills: skillsSchema.optional().default([]),
    education: z.string().trim().max(200).optional().default(""),
    companyName: z.string().trim().max(120).optional().default(""),
    description: z.string().trim().max(3000).optional().default(""),
    city: z.string().trim().max(80).optional().default(""),
  })
  .superRefine((data, context) => {
    if (data.role === "company" && data.companyName.length < 2) {
      context.addIssue({
        code: "custom",
        path: ["companyName"],
        message: "Company name is required for company accounts",
      });
    }
  });

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required").max(72),
});

export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    city: z.string().trim().max(80).optional(),
    skills: skillsSchema.optional(),
    education: z.string().trim().max(200).optional(),
    cv: z.string().trim().max(3000).optional(),
    companyName: z.string().trim().min(2).max(120).optional(),
    description: z.string().trim().max(3000).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update",
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required").max(72),
    newPassword: passwordSchema,
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must be different from the current password",
    path: ["newPassword"],
  });

export const userIdParamSchema = z.object({
  id: objectIdSchema,
});
