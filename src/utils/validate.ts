import type { BloodGroup, DonationStatus } from "../types/index.js"

export const BLOOD_GROUPS: BloodGroup[] = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
]

export const DONATION_STATUSES: DonationStatus[] = [
  "pending",
  "inProgress",
  "done",
  "cancelled",
]

export function isBloodGroup(value: unknown): value is BloodGroup {
  return typeof value === "string" && BLOOD_GROUPS.includes(value as BloodGroup)
}

export function isDonationStatus(value: unknown): value is DonationStatus {
  return (
    typeof value === "string" &&
    DONATION_STATUSES.includes(value as DonationStatus)
  )
}

export function isDateString(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

export function isTimeString(value: unknown): value is string {
  return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
}

export function isNonEmptyString(value: unknown, maxLength = 200): value is string {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.trim().length <= maxLength
  )
}
