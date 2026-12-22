// Built-in answers used when Gemini is unavailable or no API key is configured.
// All basic blood-donation and RoktoChai questions are answered from the
// curated knowledge base instead of a raw service error or a generic refusal.

import { getKnowledgeReply } from "./chat-knowledge.js"

export function getFallbackReply(message: string): string {
  return getKnowledgeReply(message)
}
