import type { Request, Response } from "express"

import type { AuthUser } from "../middlewares/auth.middleware.js"
import * as requests from "../models/donation-request.model.js"
import type {
  BloodGroup,
  DonationStatus,
  DonationRequestUpdate,
} from "../types/index.js"
import ApiError from "../utils/ApiError.js"
import {
  isBloodGroup,
  isDateString,
  isDonationStatus,
  isNonEmptyString,
  isTimeString,
} from "../utils/validate.js"

function currentUser(req: Request): AuthUser {
  if (!req.user) throw new ApiError(401, "Unauthorized")
  return req.user
}

function queryStatus(req: Request): DonationStatus | undefined {
  const value = req.query.status
  if (value === undefined || value === "") return undefined
  if (!isDonationStatus(value)) {
    throw new ApiError(400, "Invalid donation status filter")
  }
  return value
}

function parseCreateBody(body: Record<string, unknown>) {
  if (!isNonEmptyString(body.recipientName, 120)) {
    throw new ApiError(400, "Recipient name is required")
  }
  if (!isNonEmptyString(body.recipientDistrict, 120)) {
    throw new ApiError(400, "Recipient district is required")
  }
  if (!isNonEmptyString(body.recipientUpazila, 120)) {
    throw new ApiError(400, "Recipient upazila is required")
  }
  if (!isNonEmptyString(body.hospitalName, 160)) {
    throw new ApiError(400, "Hospital name is required")
  }
  if (!isNonEmptyString(body.fullAddressLine, 250)) {
    throw new ApiError(400, "Full address is required")
  }
  if (!isBloodGroup(body.bloodGroup)) {
    throw new ApiError(400, "A valid blood group is required")
  }
  if (!isDateString(body.donationDate)) {
    throw new ApiError(400, "Donation date must be YYYY-MM-DD")
  }
  if (!isTimeString(body.donationTime)) {
    throw new ApiError(400, "Donation time must be HH:mm")
  }
  if (!isNonEmptyString(body.requestMessage, 1000)) {
    throw new ApiError(400, "Request message is required")
  }

  // Status is never accepted from the client — it is always pending.
  return {
    recipientName: body.recipientName.trim(),
    recipientDistrict: body.recipientDistrict.trim(),
    recipientUpazila: body.recipientUpazila.trim(),
    hospitalName: body.hospitalName.trim(),
    fullAddressLine: body.fullAddressLine.trim(),
    bloodGroup: body.bloodGroup as BloodGroup,
    donationDate: body.donationDate,
    donationTime: body.donationTime,
    requestMessage: body.requestMessage.trim(),
  }
}

function parseUpdateBody(body: Record<string, unknown>): DonationRequestUpdate {
  const update: DonationRequestUpdate = {}

  const textFields = [
    "recipientName",
    "recipientDistrict",
    "recipientUpazila",
    "hospitalName",
    "fullAddressLine",
    "requestMessage",
  ] as const

  for (const field of textFields) {
    if (body[field] === undefined) continue
    const max = field === "requestMessage" ? 1000 : 250
    if (!isNonEmptyString(body[field], max)) {
      throw new ApiError(400, `Invalid ${field}`)
    }
    // TypeScript cannot narrow the dynamic key, but the value is a string here.
    ;(update as Record<string, string>)[field] = (body[field] as string).trim()
  }

  if (body.bloodGroup !== undefined) {
    if (!isBloodGroup(body.bloodGroup)) {
      throw new ApiError(400, "Invalid blood group")
    }
    update.bloodGroup = body.bloodGroup
  }
  if (body.donationDate !== undefined) {
    if (!isDateString(body.donationDate)) {
      throw new ApiError(400, "Donation date must be YYYY-MM-DD")
    }
    update.donationDate = body.donationDate
  }
  if (body.donationTime !== undefined) {
    if (!isTimeString(body.donationTime)) {
      throw new ApiError(400, "Donation time must be HH:mm")
    }
    update.donationTime = body.donationTime
  }

  return update
}

export const createDonationRequest = async (req: Request, res: Response) => {
  const user = currentUser(req)
  const data = parseCreateBody(req.body as Record<string, unknown>)

  const created = await requests.insertDonationRequest({
    requesterId: user.id,
    requesterName: user.name,
    requesterEmail: user.email,
    ...data,
  })

  return res.status(201).json({
    success: true,
    message: "Donation request created successfully",
    data: created,
  })
}

export const getMyDonationRequests = async (req: Request, res: Response) => {
  const user = currentUser(req)
  const data = await requests.findDonationRequestsByUser(
    user.id,
    queryStatus(req),
  )

  return res.status(200).json({ success: true, data })
}

export const getDonatedRequests = async (req: Request, res: Response) => {
  const user = currentUser(req)
  const data = await requests.findDonationRequestsByDonor(user.id)
  return res.status(200).json({ success: true, data })
}

export const getPublicDonationRequests = async (_req: Request, res: Response) => {
  const data = await requests.findPublicDonationRequests()
  return res.status(200).json({ success: true, data })
}

export const getAllDonationRequests = async (req: Request, res: Response) => {
  const data = await requests.findAllDonationRequests(queryStatus(req))
  return res.status(200).json({ success: true, data })
}

export const getDonationRequestById = async (req: Request, res: Response) => {
  const data = await requests.findDonationRequestById(req.params.id)
  if (!data) throw new ApiError(404, "Donation request not found")

  return res.status(200).json({ success: true, data })
}

export const updateDonationRequest = async (req: Request, res: Response) => {
  const user = currentUser(req)
  const existing = await requests.findDonationRequestById(req.params.id)

  if (!existing) throw new ApiError(404, "Donation request not found")
  if (user.role !== "admin" && existing.requesterId !== user.id) {
    throw new ApiError(403, "You can only edit your own donation requests")
  }
  if (existing.donationStatus !== "pending") {
    throw new ApiError(400, "Only pending requests can be edited")
  }

  const update = parseUpdateBody(req.body as Record<string, unknown>)
  if (Object.keys(update).length === 0) {
    throw new ApiError(400, "No valid fields to update")
  }

  const data = await requests.updateDonationRequestById(req.params.id, update)
  return res.status(200).json({
    success: true,
    message: "Donation request updated successfully",
    data,
  })
}

export const deleteDonationRequest = async (req: Request, res: Response) => {
  const user = currentUser(req)
  const existing = await requests.findDonationRequestById(req.params.id)

  if (!existing) throw new ApiError(404, "Donation request not found")
  if (user.role !== "admin" && existing.requesterId !== user.id) {
    throw new ApiError(403, "You can only delete your own donation requests")
  }

  await requests.deleteDonationRequestById(req.params.id)
  return res.status(200).json({
    success: true,
    message: "Donation request deleted successfully",
  })
}

// The donor identity comes from the verified JWT, never from the request body.
// A requester can only donate to someone else's request, never their own.
export const donateToRequest = async (req: Request, res: Response) => {
  const user = currentUser(req)

  const existing = await requests.findDonationRequestById(req.params.id)
  if (!existing) throw new ApiError(404, "Donation request not found")
  if (existing.requesterId === user.id) {
    throw new ApiError(403, "You cannot donate to your own donation request")
  }

  const data = await requests.confirmDonation(req.params.id, {
    id: user.id,
    name: user.name,
    email: user.email,
  })
  if (!data) {
    throw new ApiError(
      400,
      "Request not found or no longer available for donation",
    )
  }

  return res.status(200).json({
    success: true,
    message: "Donation confirmed successfully",
    data,
  })
}

export const updateDonationStatus = async (req: Request, res: Response) => {
  const user = currentUser(req)
  const status = req.body?.status

  if (!isDonationStatus(status)) {
    throw new ApiError(400, "Invalid donation status")
  }

  const existing = await requests.findDonationRequestById(req.params.id)
  if (!existing) throw new ApiError(404, "Donation request not found")

  let allowedFrom: DonationStatus[]

  if (user.role === "volunteer") {
    // Volunteers may only complete or cancel an already inProgress request.
    if (status !== "done" && status !== "cancelled") {
      throw new ApiError(
        403,
        "Volunteers can only mark inProgress requests as done or cancelled",
      )
    }
    allowedFrom = ["inProgress"]
  } else if (user.role === "donor") {
    if (existing.requesterId !== user.id) {
      throw new ApiError(403, "You can only manage your own donation requests")
    }
    if (status !== "done" && status !== "cancelled") {
      throw new ApiError(
        400,
        "Donors can only mark inProgress requests as done or cancelled",
      )
    }
    allowedFrom = ["inProgress"]
  } else {
    // Admins can update the status of any request.
    allowedFrom = ["inProgress", "pending"]
  }

  const data = await requests.updateDonationStatus(
    req.params.id,
    status,
    allowedFrom,
  )
  if (!data) {
    throw new ApiError(400, "Status transition is not allowed")
  }

  return res.status(200).json({
    success: true,
    message: "Donation status updated successfully",
    data,
  })
}
