import { ObjectId } from "mongodb"

// Returns null for malformed ids so controllers can answer 400 instead of 500.
export function toObjectId(id: string): ObjectId | null {
  if (!/^[a-f\d]{24}$/i.test(id)) return null
  return new ObjectId(id)
}

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}
