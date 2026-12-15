import AppError from "../utils/AppError.js";

export const notFound = (req, _res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

const buildErrorResponse = (error) => {
  if (error.name === "MulterError") {
    if (error.code === "LIMIT_FILE_SIZE") {
      const maxMb = Number(process.env.RESUME_MAX_MB || 5);

      return {
        statusCode: 413,
        message: `Resume must be ${maxMb} MB or smaller`,
      };
    }

    return {
      statusCode: 400,
      message: "Invalid resume upload",
    };
  }

  if (error.name === "ValidationError" && error.errors) {
    return {
      statusCode: 400,
      message: "Validation failed",
      errors: Object.values(error.errors).map((item) => ({
        field: item.path,
        message: item.message,
      })),
    };
  }

  if (error.name === "CastError") {
    return {
      statusCode: 400,
      message: "Invalid identifier",
    };
  }

  if (error.code === 11000) {
    const fields = Object.keys(error.keyValue || {});

    if (fields.includes("email")) {
      return { statusCode: 409, message: "Email already registered" };
    }

    if (fields.includes("studentId") && fields.includes("internshipId")) {
      return {
        statusCode: 409,
        message: "You have already applied to this internship",
      };
    }

    return { statusCode: 409, message: "Resource already exists" };
  }

  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return { statusCode: 400, message: "Invalid JSON payload" };
  }

  if (error.statusCode) {
    return {
      statusCode: error.statusCode,
      message: error.message,
      errors: error.errors,
    };
  }

  return {
    statusCode: 500,
    message: "Internal server error",
  };
};

export const errorHandler = (error, _req, res, _next) => {
  const { statusCode, message, errors } = buildErrorResponse(error);

  if (statusCode >= 500 && process.env.NODE_ENV !== "test") {
    console.error(error);
  }

  const payload = {
    success: false,
    message,
  };

  if (errors) {
    payload.errors = errors;
  }

  res.status(statusCode).json(payload);
};
