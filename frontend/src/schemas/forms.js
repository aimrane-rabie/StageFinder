import { z } from "zod";

const skillsArraySchema = z
  .array(z.string().min(1))
  .max(30, "Choose at most 30 skills");

const passwordRules = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password must be at most 72 characters")
  .regex(/[A-Za-z]/, "Password must contain a letter")
  .regex(/\d/, "Password must contain a number");

export const loginSchema = z.object({
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z
  .object({
    role: z.enum(["student", "company"]),
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
    email: z.string().trim().min(1, "Email is required").email("Enter a valid email address"),
    password: passwordRules,
    city: z.string().trim().min(2, "City is required").max(80),
    skills: skillsArraySchema.optional().default([]),
    education: z.string().max(200).optional().default(""),
    companyName: z.string().max(120).optional().default(""),
    description: z.string().max(3000).optional().default(""),
  })
  .superRefine((data, context) => {
    if (data.role === "company" && data.companyName.trim().length < 2) {
      context.addIssue({
        code: "custom",
        path: ["companyName"],
        message: "Company name is required for company accounts",
      });
    }
  });

export const studentProfileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  city: z.string().trim().min(2, "City is required").max(80),
  skills: skillsArraySchema,
  education: z.string().max(200),
  cv: z.string().max(3000),
});

export const companyProfileSchema = z.object({
  name: z.string().trim().min(2, "Contact name must be at least 2 characters").max(80),
  companyName: z.string().trim().min(2, "Company name is required").max(120),
  city: z.string().trim().min(2, "City is required").max(80),
  description: z.string().max(3000),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: passwordRules,
    confirmPassword: z.string().min(1, "Confirm your new password"),
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: "New password must be different from the current password",
    path: ["newPassword"],
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const internshipFormSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(140),
  description: z
    .string()
    .trim()
    .min(20, "Description must be at least 20 characters")
    .max(5000),
  city: z.string().trim().min(2, "City is required").max(80),
  duration: z.string().trim().min(2, "Duration is required").max(80),
  requiredSkills: skillsArraySchema.min(1, "Choose at least one required skill"),
  status: z.enum(["open", "closed"]),
});

export const applicationFormSchema = z.object({
  coverLetter: z.string().max(3000, "Cover letter must be at most 3000 characters"),
});
