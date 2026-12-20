import type { Request, Response } from "express"

import * as donationRequests from "../models/donation-request.model.js"
import * as fundings from "../models/funding.model.js"
import * as stats from "../models/stats.model.js"
import * as users from "../models/user.model.js"

export const getDashboardStats = async (_req: Request, res: Response) => {
  const [totalDonors, totalFunding, totalRequests] = await Promise.all([
    users.countUsers(),
    fundings.totalFunding(),
    donationRequests.countDonationRequests(),
  ])

  return res.status(200).json({
    success: true,
    data: {
      totalDonors,
      totalFunding,
      totalRequests,
    },
  })
}

// Single compact response for the admin/volunteer home pages: totals, status
// breakdown and chart buckets, with no full collection documents.
export const getDashboardOverview = async (_req: Request, res: Response) => {
  const [totalDonors, totalFunding, overview] = await Promise.all([
    users.countUsers(),
    fundings.totalFunding(),
    stats.getRequestOverview(),
  ])

  return res.status(200).json({
    success: true,
    data: { totalDonors, totalFunding, ...overview },
  })
}
