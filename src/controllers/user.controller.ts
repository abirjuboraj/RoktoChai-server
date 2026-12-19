import type { Request, Response } from "express"

import type { AuthUser } from "../middlewares/auth.middleware.js"
import * as users from "../models/user.model.js"
import type { UserRole, UserStatus } from "../types/index.js"
import ApiError from "../utils/ApiError.js"
import { isNonEmptyString } from "../utils/validate.js"

function currentUser(req: Request): AuthUser {
  if (!req.user) throw new ApiError(401, "Unauthorized")
  return req.user
}

function parseStatus(value: unknown): UserStatus | undefined {
  if (value === undefined || value === "") return undefined
  if (value === "active" || value === "blocked") return value
  throw new ApiError(400, "Invalid user status filter")
}

export const searchDonors = async (req: Request, res: Response) => {
  const bloodGroup = isNonEmptyString(req.query.bloodGroup)
    ? req.query.bloodGroup.trim()
    : undefined
  const district = isNonEmptyString(req.query.district)
    ? req.query.district.trim()
    : undefined
  const upazila = isNonEmptyString(req.query.upazila)
    ? req.query.upazila.trim()
    : undefined

  const data = await users.searchActiveDonors({
    bloodGroup,
    district,
    upazila,
  })

  return res.status(200).json({ success: true, data })
}

export const getMyProfile = async (req: Request, res: Response) => {
  const user = currentUser(req)
  const data = (await users.findUserById(user.id)) ?? {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image,
    role: user.role,
    status: user.status,
  }

  return res.status(200).json({ success: true, data })
}

export const updateMyProfile = async (req: Request, res: Response) => {
  const user = currentUser(req)
  const body = req.body as Record<string, unknown>

  const update: {
    name?: string
    image?: string
    bloodGroup?: string
    district?: string
    upazila?: string
  } = {}

  if (body.name !== undefined) {
    if (!isNonEmptyString(body.name, 120)) throw new ApiError(400, "Invalid name")
    update.name = body.name.trim()
  }
  if (body.image !== undefined) {
    if (!isNonEmptyString(body.image, 500)) throw new ApiError(400, "Invalid image URL")
    update.image = body.image.trim()
  }
  for (const field of ["bloodGroup", "district", "upazila"] as const) {
    if (body[field] === undefined) continue
    if (!isNonEmptyString(body[field], 120)) {
      throw new ApiError(400, `Invalid ${field}`)
    }
    update[field] = (body[field] as string).trim()
  }

  if (Object.keys(update).length === 0) {
    throw new ApiError(400, "No valid fields to update")
  }

  const data = await users.updateUserProfileById(user.id, update)
  if (!data) throw new ApiError(404, "User not found")

  return res.status(200).json({
    success: true,
    message: "Profile updated successfully",
    data,
  })
}

export const getAllUsers = async (req: Request, res: Response) => {
  const search = typeof req.query.search === "string" ? req.query.search : undefined
  const data = await users.findAllUsers({
    status: parseStatus(req.query.status),
    search,
  })

  return res.status(200).json({ success: true, data })
}

export const updateUserRole = async (req: Request, res: Response) => {
  const user = currentUser(req)
  const role = req.body?.role

  if (!["donor", "volunteer", "admin"].includes(role as string)) {
    throw new ApiError(400, "Invalid role")
  }
  if (req.params.id === user.id) {
    throw new ApiError(400, "You cannot change your own role")
  }

  const data = await users.updateUserRoleById(req.params.id, role as UserRole)
  if (!data) throw new ApiError(404, "User not found")

  return res.status(200).json({
    success: true,
    message: "User role updated successfully",
    data,
  })
}

export const updateUserStatus = async (req: Request, res: Response) => {
  const user = currentUser(req)
  const status = req.body?.status

  if (status !== "active" && status !== "blocked") {
    throw new ApiError(400, "Invalid status")
  }
  if (req.params.id === user.id) {
    throw new ApiError(400, "You cannot block yourself")
  }

  const data = await users.updateUserStatusById(
    req.params.id,
    status as UserStatus,
  )
  if (!data) throw new ApiError(404, "User not found")

  return res.status(200).json({
    success: true,
    message: `User is now ${status}`,
    data,
  })
}
