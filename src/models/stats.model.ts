import { type Collection } from "mongodb"

import { getDB } from "../config/db.js"
import type { DonationStatus } from "../types/index.js"
import { type DonationRequestDoc } from "./donation-request.model.js"

export type ChartBucket = { label: string; count: number }

export type RequestOverview = {
  totalRequests: number
  statusCounts: Record<DonationStatus, number>
  charts: {
    daily: ChartBucket[]
    weekly: ChartBucket[]
    monthly: ChartBucket[]
  }
}

type FacetRow = { _id: string; count: number }

type FacetResult = {
  total: { value: number }[]
  statuses: { _id: DonationStatus; count: number }[]
  daily: FacetRow[]
  weekly: FacetRow[]
  monthly: FacetRow[]
}

const collection = (): Collection<DonationRequestDoc> =>
  getDB().collection<DonationRequestDoc>("donationRequests")

function toBuckets(
  rows: FacetRow[],
  kind: "daily" | "weekly" | "monthly",
): ChartBucket[] {
  return rows
    .slice()
    .reverse()
    .map((row) => {
      const date = new Date(`${row._id}T00:00:00Z`)
      let label = row._id

      if (!Number.isNaN(date.getTime())) {
        label = date.toLocaleDateString("en-US", {
          month: "short",
          ...(kind === "monthly"
            ? { year: "2-digit" }
            : { day: "numeric" }),
          timeZone: "UTC",
        })
        if (kind === "weekly") label = `Wk ${label}`
      }

      return { label, count: row.count }
    })
}

/**
 * One aggregation pass builds the dashboard totals, status breakdown, and all
 * three chart time buckets — no full request documents are sent to the client.
 */
export async function getRequestOverview(): Promise<RequestOverview> {
  const [result] = await collection()
    .aggregate<FacetResult>([
      {
        $facet: {
          total: [{ $count: "value" }],
          statuses: [
            { $group: { _id: "$donationStatus", count: { $sum: 1 } } },
          ],
          daily: [
            {
              $group: {
                _id: {
                  $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
                },
                count: { $sum: 1 },
              },
            },
            { $sort: { _id: -1 } },
            { $limit: 7 },
          ],
          weekly: [
            {
              $group: {
                _id: {
                  $dateToString: {
                    format: "%Y-%m-%d",
                    date: {
                      $dateTrunc: {
                        date: "$createdAt",
                        unit: "week",
                        binSize: 1,
                        startOfWeek: "Sunday",
                      },
                    },
                  },
                },
                count: { $sum: 1 },
              },
            },
            { $sort: { _id: -1 } },
            { $limit: 7 },
          ],
          monthly: [
            {
              $group: {
                _id: {
                  $dateToString: { format: "%Y-%m", date: "$createdAt" },
                },
                count: { $sum: 1 },
              },
            },
            { $sort: { _id: -1 } },
            { $limit: 7 },
          ],
        },
      },
    ])
    .toArray()

  const facet: FacetResult = result ?? {
    total: [],
    statuses: [],
    daily: [],
    weekly: [],
    monthly: [],
  }

  const statusCounts: Record<DonationStatus, number> = {
    pending: 0,
    inProgress: 0,
    done: 0,
    cancelled: 0,
  }
  for (const row of facet.statuses) {
    if (row._id in statusCounts) statusCounts[row._id] = row.count
  }

  return {
    totalRequests: facet.total[0]?.value ?? 0,
    statusCounts,
    charts: {
      daily: toBuckets(facet.daily, "daily"),
      weekly: toBuckets(facet.weekly, "weekly"),
      monthly: toBuckets(facet.monthly, "monthly"),
    },
  }
}
