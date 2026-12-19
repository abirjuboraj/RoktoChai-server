import { type Collection, type ObjectId } from "mongodb"

import { getDB } from "../config/db.js"
import type {
  CreateDonationRequestData,
  DonationRequestUpdate,
  DonationStatus,
} from "../types/index.js"
import { toObjectId } from "../utils/ids.js"

export type DonationRequestDoc = CreateDonationRequestData & {
  _id: ObjectId
  donationStatus: DonationStatus
  donorId: string | null
  donorName: string | null
  donorEmail: string | null
  createdAt: Date
  updatedAt: Date
}

const collection = (): Collection<DonationRequestDoc> =>
  getDB().collection<DonationRequestDoc>("donationRequests")

export async function insertDonationRequest(data: CreateDonationRequestData) {
  const now = new Date()
  const result = await collection().insertOne({
    ...data,
    donationStatus: "pending",
    donorId: null,
    donorName: null,
    donorEmail: null,
    createdAt: now,
    updatedAt: now,
  } as DonationRequestDoc)

  return findDonationRequestById(result.insertedId.toHexString())
}

export async function findDonationRequestById(id: string) {
  const objectId = toObjectId(id)
  if (!objectId) return null
  return collection().findOne({ _id: objectId })
}

export async function findDonationRequestsByUser(
  requesterId: string,
  status?: DonationStatus,
) {
  const filter = status
    ? { requesterId, donationStatus: status }
    : { requesterId }
  return collection().find(filter).sort({ createdAt: -1 }).toArray()
}

// Requests this user confirmed as a donor (donorId comes from the JWT).
export async function findDonationRequestsByDonor(donorId: string) {
  return collection()
    .find({ donorId })
    .sort({ createdAt: -1 })
    .toArray()
}

export async function findPublicDonationRequests() {
  return collection()
    .find({ donationStatus: "pending" })
    .sort({ createdAt: -1 })
    .toArray()
}

export async function findAllDonationRequests(status?: DonationStatus) {
  const filter = status ? { donationStatus: status } : {}
  return collection().find(filter).sort({ createdAt: -1 }).toArray()
}

export async function updateDonationRequestById(
  id: string,
  update: DonationRequestUpdate,
) {
  const objectId = toObjectId(id)
  if (!objectId) return null

  const result = await collection().updateOne(
    { _id: objectId },
    { $set: { ...update, updatedAt: new Date() } },
  )
  if (result.matchedCount === 0) return null
  return findDonationRequestById(id)
}

export async function deleteDonationRequestById(id: string) {
  const objectId = toObjectId(id)
  if (!objectId) return false

  const result = await collection().deleteOne({ _id: objectId })
  return result.deletedCount > 0
}

// Confirms a donation in one atomic step: the status filter means a request
// that another donor already claimed cannot be confirmed a second time.
export async function confirmDonation(
  id: string,
  donor: { id: string; name: string; email: string },
) {
  const objectId = toObjectId(id)
  if (!objectId) return null

  const result = await collection().updateOne(
    { _id: objectId, donationStatus: "pending" },
    {
      $set: {
        donationStatus: "inProgress",
        donorId: donor.id,
        donorName: donor.name,
        donorEmail: donor.email,
        updatedAt: new Date(),
      },
    },
  )
  if (result.matchedCount === 0) return null
  return findDonationRequestById(id)
}

export async function updateDonationStatus(
  id: string,
  status: DonationStatus,
  allowedFrom?: DonationStatus[],
) {
  const objectId = toObjectId(id)
  if (!objectId) return null

  const filter = allowedFrom?.length
    ? { _id: objectId, donationStatus: { $in: allowedFrom } }
    : { _id: objectId }

  const result = await collection().updateOne(filter, {
    $set: { donationStatus: status, updatedAt: new Date() },
  })
  if (result.matchedCount === 0) return null
  return findDonationRequestById(id)
}

// export async function countDonationRequests() {
//   return collection().countDocuments()
// }
