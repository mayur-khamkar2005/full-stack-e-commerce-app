import mongoose from "mongoose";
import { ApiError } from "../utils/ApiError.js";

export const notFound = (req, _res, next) => {
  next(new ApiError(404, `Route not found: ${req.originalUrl}`));
};

export const errorHandler = (error, _req, res, _next) => {
  let statusCode = error.statusCode || 500;
  let message = error.message || "Something went wrong.";
  let details = error.details || null;

  if (error.name === "MulterError") {
    statusCode = 400;
    message =
      error.code === "LIMIT_FILE_SIZE"
        ? "Image must be smaller than 3 MB."
        : error.message || "File upload failed.";
  }

  if (error.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(error.keyValue || {})[0] || "field";
    message = `Duplicate value for ${duplicateField}.`;
  }

  if (error instanceof mongoose.Error.CastError) {
    statusCode = 404;
    message = "Requested resource was not found.";
  }

  if (error instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = "Validation failed.";
    details = Object.values(error.errors).map((item) => item.message);
  }

  res.status(statusCode).json({
    success: false,
    message,
    details,
  });
};
