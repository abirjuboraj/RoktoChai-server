import type { Request, Response } from "express"

import { getFallbackReply } from "../config/chat-fallback.js"
import {
  DEFAULT_CHAT_MODEL,
  GEMMA_ACKNOWLEDGMENT,
  ROKTOCHAI_SYSTEM_PROMPT,
} from "../config/chat-prompt.js"
import { getQuickReply } from "../config/chat-knowledge.js"
import ApiError from "../utils/ApiError.js"

type HistoryTurn = {
  role: "user" | "assistant"
  content: string
}

async function askGemini(
  apiKey: string,
  model: string,
  message: string,
  history: HistoryTurn[]
): Promise<string> {
  const isGemma = model.toLowerCase().startsWith("gemma")

  const contents = [
    ...(isGemma
      ? [
          {
            role: "user",
            parts: [{ text: `Instructions:\n${ROKTOCHAI_SYSTEM_PROMPT}` }],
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
    payload.systemInstruction = { parts: [{ text: ROKTOCHAI_SYSTEM_PROMPT }] }
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15_000),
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
  const answerPart = [...parts].reverse().find((p) => !p.thought && p.text)
  const text = answerPart?.text?.trim()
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

  // Answer trained basic questions directly and instantly. Only ambiguous,
  // multi-topic or conversational messages go to the AI model.
  const quickReply = getQuickReply(message)
  if (quickReply) {
    return res.status(200).json({ success: true, reply: quickReply })
  }

  const geminiKey = process.env.GEMINI_API_KEY?.trim()
  const geminiModel = process.env.GEMINI_AI_MODEL?.trim() || DEFAULT_CHAT_MODEL

  if (!geminiKey) {
    console.error("[Chat] GEMINI_API_KEY is not configured; using built-in answer")
    return res.status(200).json({
      success: true,
      reply: getFallbackReply(message),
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

  let reply: string
  let fallback = false

  try {
    reply = await askGemini(geminiKey, geminiModel, message, history)
  } catch (error) {
    // Keep the conversation useful even when the upstream model is down.
    console.error("[Chat] Gemini failed; using built-in answer:", error)
    reply = getFallbackReply(message)
    fallback = true
  }

  return res.status(200).json({
    success: true,
    reply,
    ...(fallback ? { fallback: true } : {}),
  })
}
