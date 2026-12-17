import type { NextFunction, Request, Response } from "express"
import { createRemoteJWKSet, jwtVerify } from "jose"

import ApiError from "../utils/ApiError.js"

export type AuthUser = {
  id: string
  _id: string
  name: string
  email: string
  role: "admin" | "donor" | "volunteer"
  status: "active" | "blocked"
  image: string | null
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser
    }
  }
}

// The frontend mints JWTs with Better Auth's jwt() plugin. This server only
// verifies them against that app's JWKS endpoint — no shared secret needed.
const authBaseUrl = (
  process.env.CLIENT_ORIGIN?.split(",")[0]?.trim() ||
  "http://localhost:3000"
).replace(/\/+$/, "")

const JWKS = createRemoteJWKSet(new URL(`${authBaseUrl}/api/auth/jwks`))

function stringClaim(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined
}

const resolveUserFromToken = async (req: Request): Promise<AuthUser | null> => {
  const authHeader = req.headers.authorization

  if (!authHeader?.startsWith("Bearer ")) return null

  const token = authHeader.slice(7).trim()
  if (!token) return null

  try {
    const { payload } = await jwtVerify(token, JWKS)
    if (!payload.email) return null

    const userId = stringClaim(payload.sub) ?? stringClaim(payload.id)
    const email = stringClaim(payload.email)
    if (!userId || !email) return null

    return {
      id: userId,
      _id: userId,
      name: stringClaim(payload.name) || "User",
      email,
      role: (stringClaim(payload.role) as AuthUser["role"]) || "donor",
      status: (stringClaim(payload.status) as AuthUser["status"]) || "active",
      image: stringClaim(payload.image) ?? null,
    }
  } catch {
    return null
  }
}

export const verifyToken = async (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  try {
    const user = await resolveUserFromToken(req)
    if (!user) return next(new ApiError(401, "Unauthorized"))

    req.user = user
    return next()
  } catch (error) {
    return next(error)
  }
}

export const optionalAuth = async (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  try {
    const user = await resolveUserFromToken(req)
    if (user) req.user = user
    return next()
  } catch (error) {
    return next(error)
  }
}

// Roles are read from the verified JWT payload, per the approved decision.
export const requireRoles = (...roles: AuthUser["role"][]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) return next(new ApiError(401, "Unauthorized"))
    if (!roles.includes(req.user.role)) return next(new ApiError(403, "Forbidden"))
    return next()
  }
}

export const verifyDonor = requireRoles("donor")
export const verifyVolunteer = requireRoles("volunteer")
export const verifyAdmin = requireRoles("admin")
export const verifyStaff = requireRoles("admin", "volunteer")

// Blocked users cannot create requests. A newly blocked user gets this applied
// on their next token refresh, matching the JWT-as-authority decision.
export const verifyActive = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  if (!req.user) return next(new ApiError(401, "Unauthorized"))
  if (req.user.status !== "active") {
    return next(new ApiError(403, "Your account is blocked"))
  }
  return next()
}
