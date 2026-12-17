import type { NextFunction, Request, Response } from "express"

import ApiError from "../utils/ApiError.js"

export const errorMiddleware = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  let error: ApiError

  if (err instanceof ApiError) {
    error = err
  } else {
    const statusCode =
      (err as { statusCode?: number } | null)?.statusCode ||
      ((err as { name?: string } | null)?.name === "ValidationError" ? 400 : 500)

    error = new ApiError(
      statusCode,
      err instanceof Error ? err.message : "Internal Server Error",
      (err as { errors?: unknown[] } | null)?.errors || [],
      err instanceof Error ? err.stack : undefined,
    )
  }

  if (error.statusCode >= 500) {
    console.error("[RoktoChai API]", err)
  }

  return res.status(error.statusCode).json({
    success: false,
    statusCode: error.statusCode,
    message: error.message,
    errors: error.errors,
    ...(process.env.NODE_ENV === "development" ? { stack: error.stack } : {}),
  })
}

export default errorMiddleware
