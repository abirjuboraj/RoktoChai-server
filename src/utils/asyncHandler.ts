import type { NextFunction, Request, RequestHandler, Response } from "express"

// Forwards rejected promises to Express's central error handler.
export const asyncHandler =
  (
    handler: (
      req: Request,
      res: Response,
      next: NextFunction,
    ) => Promise<unknown> | unknown,
  ): RequestHandler =>
  (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next)
  }

export default asyncHandler
