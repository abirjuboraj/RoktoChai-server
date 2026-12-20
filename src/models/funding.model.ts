import { type Collection, type ObjectId } from "mongodb"

import { getDB } from "../config/db.js"
import type { FundingData } from "../types/index.js"

// Dedicated collection for Stripe funding payments (separate from users and
// donation requests). Only verified payments are stored here.
export type FundingDoc = FundingData & {
  _id: ObjectId
  createdAt: Date
  updatedAt: Date
}

const collection = (): Collection<FundingDoc> =>
  getDB().collection<FundingDoc>("fundings")

let indexPromise: Promise<void> | null = null

// Guarantees one record per Stripe Checkout Session. `sparse` keeps legacy
// documents without a session id from blocking index creation.
function ensureIndexes(): Promise<void> {
  if (!indexPromise) {
    indexPromise = collection()
      .createIndex(
        { stripeSessionId: 1 },
        { unique: true, sparse: true, name: "uniq_stripeSessionId" }
      )
      .then(() => undefined)
      .catch((error: unknown) => {
        indexPromise = null
        throw error
      })
  }
  return indexPromise
}

export async function insertFunding(data: FundingData) {
  await ensureIndexes()

  const now = new Date()
  const result = await collection().insertOne({
    ...data,
    createdAt: now,
    updatedAt: now,
  } as FundingDoc)

  return result.insertedId.toHexString()
}

// Idempotency check used by the verify-session controller.
export async function findPaymentBySessionId(stripeSessionId: string) {
  return collection().findOne({ stripeSessionId })
}

export async function findAllFundings() {
  return collection().find().sort({ createdAt: -1 }).toArray()
}

export async function findFundingsByUser(userId: string) {
  return collection().find({ userId }).sort({ createdAt: -1 }).toArray()
}

export async function totalFunding() {
  const [result] = await collection()
    .aggregate<{ total: number }>([
      {
        $group: {
          _id: null,
          total: {
            $sum: {
              $cond: [{ $eq: ["$paymentStatus", "paid"] }, "$amount", 0],
            },
          },
        },
      },
    ])
    .toArray()

  return result?.total ?? 0
}
