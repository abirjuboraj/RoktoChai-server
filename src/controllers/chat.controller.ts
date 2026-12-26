import type { Request, Response } from "express"

import type { ChatAccess } from "../config/chat-knowledge.js"
import { getServiceUnavailableReply } from "../config/chat-fallback.js"
import {
  buildSystemPrompt,
  DEFAULT_CHAT_MODEL,
  FALLBACK_CHAT_MODELS,
  GEMMA_ACKNOWLEDGMENT,
} from "../config/chat-prompt.js"
import ApiError from "../utils/ApiError.js"

type HistoryTurn = {
  role: "user" | "assistant"
  content: string
}

async function askGemini(
  apiKey: string,
  model: string,
  message: string,
  history: HistoryTurn[],
  access: ChatAccess
): Promise<string> {
  const isGemma = model.toLowerCase().startsWith("gemma")
  const systemPrompt = buildSystemPrompt(access)

  const contents = [
    ...(isGemma
      ? [
          {
            role: "user",
            parts: [{ text: `Instructions:\n${systemPrompt}` }],
          },
          {
            role: "model",
            parts: [{ text: GEMMA_ACKNOWLEDGMENT }],
          },
        ]
      : []),
    // Keep enough recent turns for the model to resolve short replies like
    // "yes", "A+" or "tomorrow" against the user's last question.
    ...history.slice(-24).map((turn) => ({
      role: turn.role === "assistant" ? "model" : "user",
      parts: [{ text: turn.content }],
    })),
    { role: "user", parts: [{ text: message }] },
  ]

  // Thinking Gemma models spend part of this budget on thought tokens; keeping
  // a generous cap prevents useful answers from being cut off mid-sentence.
  const payload: Record<string, unknown> = {
    contents,
    generationConfig: { maxOutputTokens: 1200 },
  }
  if (!isGemma) {
    payload.systemInstruction = { parts: [{ text: systemPrompt }] }
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(12_000),
    }
  )

  if (!res.ok) {
    const errText = await res.text().catch(() => "")
    console.error(`Gemini API error (${res.status}):`, errText)
    throw new ApiError(502, "AI service failed to respond")
  }

  const data = (await res.json()) as {
    candidates?: {
      finishReason?: string
      content?: { parts?: { text?: string; thought?: boolean }[] }
    }[]
  }
  const candidate = data.candidates?.[0]
  if (
    candidate?.finishReason &&
    candidate.finishReason !== "STOP" &&
    candidate.finishReason !== "MAX_TOKENS"
  ) {
    console.warn(`[Chat] Gemini finishReason: ${candidate.finishReason}`)
    throw new ApiError(502, "AI response was blocked")
  }
  const parts = candidate?.content?.parts ?? []
  const text = parts
    .filter((p) => !p.thought && typeof p.text === "string")
    .map((p) => p.text as string)
    .join("")
    .trim()
  if (!text) {
    throw new ApiError(502, "Empty response from AI service")
  }
  return text
}

export const handleChatMessage = async (req: Request, res: Response) => {
  const body = req.body as Record<string, unknown>
  const message = typeof body.message === "string" ? body.message.trim() : ""

  if (!message) {
    throw new ApiError(400, "Message is required")
  }

  // Access comes from optionalAuth's verified JWT (never from request body), so
  // guests and non-privileged roles only receive their own scoped knowledge.
  const user = req.user
  const access: ChatAccess = {
    signedIn: Boolean(user),
    role: user?.role ?? "donor",
    status: user?.status ?? "active",
  }

  // Every message goes to the language model, which reads the factual knowledge
  // allowed for this access level and generates a question-specific answer.
  const geminiKey = process.env.GEMINI_API_KEY?.trim()
  const geminiModel = process.env.GEMINI_AI_MODEL?.trim() || DEFAULT_CHAT_MODEL

  if (!geminiKey) {
    console.error("[Chat] GEMINI_API_KEY is not configured")
    return res.status(200).json({
      success: true,
      reply: getServiceUnavailableReply(message),
      fallback: true,
    })
  }

  const rawHistory = Array.isArray(body.history) ? body.history : []
  const history: HistoryTurn[] = rawHistory.filter(
    (item): item is HistoryTurn =>
      Boolean(item) &&
      typeof item === "object" &&
      (item.role === "user" || item.role === "assistant") &&
      typeof item.content === "string" &&
      item.content.trim().length > 0
  )

  const models = [
    geminiModel,
    ...FALLBACK_CHAT_MODELS.filter((model) => model !== geminiModel),
  ]

  let reply: string | null = null
  let lastError: unknown = null

  for (let i = 0; i < models.length; i++) {
    try {
      reply = await askGemini(geminiKey, models[i], message, history, access)
      break
    } catch (error) {
      lastError = error
      console.warn(`[Chat] ${models[i]} failed:`, error)
      if (i < models.length - 1) {
        // Give a transient 429/503 a moment to clear before the next model.
        await new Promise((resolve) => setTimeout(resolve, 600))
      }
    }
  }

  let fallback = false
  if (!reply) {
    // Never substitute a hardcoded topic answer when generation fails.
    console.error("[Chat] All Gemini models failed:", lastError)
    reply = getServiceUnavailableReply(message)
    fallback = true
  }

  return res.status(200).json({
    success: true,
    reply,
    ...(fallback ? { fallback: true } : {}),
  })
}
