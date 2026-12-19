import { type Collection, type ObjectId } from "mongodb"

import { getDB } from "../config/db.js"
import type { FundingData } from "../types/index.js"

export type FundingDoc = FundingData & {
  _id: ObjectId
  paymentStatus: "pending" | "paid"
  createdAt: Date
  updatedAt: Date
}

const collection = (): Collection<FundingDoc> =>
  getDB().collection<FundingDoc>("fundings")

export async function insertFunding(data: FundingData) {
  const now = new Date()
  const result = await collection().insertOne({
    ...data,
    paymentStatus: "pending",
    createdAt: now,
    updatedAt: now,
  } as FundingDoc)
  return result.insertedId.toHexString()
}

export async function findAllFundings() {
  return collection().find().sort({ createdAt: -1 }).toArray()
}

// export async function findFundingsByUser(userId: string) {
//   return collection().find({ userId }).sort({ createdAt: -1 }).toArray()
// }

export async function totalFunding() {
  const [result] = await collection()
    .aggregate<{ total: number }>([
      {
        $group: {
          _id: null,
          total: {
            $sum: {
              $cond: [
                { $eq: ["$paymentStatus", "paid"] },
                "$amount",
                0,
              ],
            },
          },
        },
      },
    ])
    .toArray()

  return result?.total ?? 0
}
