import { type Collection, type ObjectId } from "mongodb"

import { getDB } from "../config/db.js"
import type { UserRole, UserStatus } from "../types/index.js"
import { escapeRegex, toObjectId } from "../utils/ids.js"

export type UserDoc = {
  _id: ObjectId
  name: string
  email: string
  image?: string | null
  role: UserRole
  status: UserStatus
  bloodGroup?: string
  district?: string
  upazila?: string
  createdAt?: Date
  updatedAt?: Date
}

const collection = (): Collection<UserDoc> =>
  getDB().collection<UserDoc>("user")

export async function findUserById(id: string) {
  const objectId = toObjectId(id)
  if (!objectId) return null
  return collection().findOne({ _id: objectId })
}

// export async function findUserByEmail(email: string) {
//   return collection().findOne({ email })
// }

export async function findAllUsers(options: {
  status?: UserStatus
  search?: string
}) {
  const filter: Record<string, unknown> = {}

  if (options.status) filter.status = options.status
  if (options.search) {
    const pattern = new RegExp(escapeRegex(options.search), "i")
    filter.$or = [{ name: pattern }, { email: pattern }]
  }

  return collection().find(filter).sort({ createdAt: -1 }).toArray()
}

export async function updateUserRoleById(id: string, role: UserRole) {
  const objectId = toObjectId(id)
  if (!objectId) return null

  const result = await collection().updateOne(
    { _id: objectId },
    { $set: { role, updatedAt: new Date() } },
  )
  if (result.matchedCount === 0) return null
  return findUserById(id)
}

export async function updateUserStatusById(id: string, status: UserStatus) {
  const objectId = toObjectId(id)
  if (!objectId) return null

  const result = await collection().updateOne(
    { _id: objectId },
    { $set: { status, updatedAt: new Date() } },
  )
  if (result.matchedCount === 0) return null
  return findUserById(id)
}

export async function updateUserProfileById(
  id: string,
  update: {
    name?: string
    image?: string
    bloodGroup?: string
    district?: string
    upazila?: string
  },
) {
  const objectId = toObjectId(id)
  if (!objectId) return null

  const result = await collection().updateOne(
    { _id: objectId },
    { $set: { ...update, updatedAt: new Date() } },
  )
  if (result.matchedCount === 0) return null
  return findUserById(id)
}

export async function countUsers() {
  return collection().countDocuments()
}

export async function searchActiveDonors(filters: {
  bloodGroup?: string
  district?: string
  upazila?: string
}) {
  const query: Record<string, unknown> = { status: "active" }
  if (filters.bloodGroup) query.bloodGroup = filters.bloodGroup
  if (filters.district) query.district = filters.district
  if (filters.upazila) query.upazila = filters.upazila

  return collection()
    .find(query, {
      projection: {
        name: 1,
        email: 1,
        image: 1,
        bloodGroup: 1,
        district: 1,
        upazila: 1,
      },
    })
    .sort({ createdAt: -1 })
    .toArray()
}
