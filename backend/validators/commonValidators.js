import { z } from "zod";
import { canonicalSkill } from "../../shared/skills.js";

export const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Identifier is invalid");

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password must be at most 72 characters")
  .regex(/[A-Za-z]/, "Password must contain a letter")
  .regex(/\d/, "Password must contain a number");

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("Email is invalid")
  .max(160, "Email is too long");

export const skillsSchema = z
  .array(z.string().trim().min(1).max(80))
  .max(30, "At most 30 skills are allowed")
  .superRefine((skills, context) => {
    const seen = new Set();

    skills.forEach((skill, index) => {
      const canonical = canonicalSkill(skill);

      if (!canonical) {
        context.addIssue({
          code: "custom",
          path: [index],
          message: `Unknown skill "${skill}". Choose a skill from the catalog.`,
        });
        return;
      }

      if (seen.has(canonical)) {
        context.addIssue({
          code: "custom",
          path: [index],
          message: `"${canonical}" is already included.`,
        });
        return;
      }

      seen.add(canonical);
    });
  })
  .transform((skills) => [...new Set(skills.map(canonicalSkill).filter(Boolean))]);

export const paginationSchema = {
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
};

export const skillsQuerySchema = z
  .string()
  .max(400)
  .optional()
  .transform((value) =>
    value
      ? [
          ...new Set(
            value
              .split(",")
              .map((skill) => canonicalSkill(skill) || skill.trim())
              .filter(Boolean),
          ),
        ].slice(0, 10)
      : [],
  );
