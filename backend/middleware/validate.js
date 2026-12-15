import { ZodError } from "zod";
import AppError from "../utils/AppError.js";

const formatIssues = (error, source) =>
  error.issues.map((issue) => ({
    field: issue.path.length > 0 ? issue.path.join(".") : source,
    message: issue.message,
  }));

export const validateBody = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    return next(
      new AppError("Validation failed", 400, formatIssues(result.error, "body")),
    );
  }

  req.body = result.data;
  return next();
};

export const validateQuery = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.query);

  if (!result.success) {
    return next(
      new AppError("Invalid query parameters", 400, formatIssues(result.error, "query")),
    );
  }

  req.validatedQuery = result.data;
  return next();
};

export const validateObjectId = (paramName = "id") => (req, _res, next) => {
  const value = req.params[paramName];

  if (!/^[a-f\d]{24}$/i.test(value || "")) {
    return next(new AppError("Invalid identifier", 400));
  }

  return next();
};

export const zodErrorToAppError = (error) => {
  if (error instanceof ZodError) {
    return new AppError("Validation failed", 400, formatIssues(error, "body"));
  }

  return error;
};
