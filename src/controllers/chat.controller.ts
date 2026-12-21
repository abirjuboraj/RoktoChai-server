import type { Request, Response } from "express"

import ApiError from "../utils/ApiError.js"

const ROKTOCHAI_SYSTEM_PROMPT = `You are the RoktoChai AI Assistant for a blood donation platform in Bangladesh.
Your role:
- Answer questions about blood donation: donor eligibility, preparation before donating, the donation process, and aftercare.
- Answer questions about using RoktoChai: registering as a donor, creating blood donation requests, searching donors by blood group/district/upazila, responding to pending requests, and supporting via funding.
- Keep responses concise, friendly, accurate, and easy to understand.
- Always remind users to consult a qualified healthcare professional for personal medical advice.
- Politely decline unrelated off-topic requests and guide the user back to blood donation or RoktoChai.`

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
            parts: [
              {
                text: "Understood. I am the RoktoChai AI Assistant and will follow these instructions.",
              },
            ],
          },
        ]
      : []),
    ...history.slice(-16).map((turn) => ({
      role: turn.role === "assistant" ? "model" : "user",
      parts: [{ text: turn.content }],
    })),
    { role: "user", parts: [{ text: message }] },
  ]

  const payload: Record<string, unknown> = { contents }
  if (!isGemma) {
    payload.systemInstruction = { parts: [{ text: ROKTOCHAI_SYSTEM_PROMPT }] }
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }
  )

  if (!res.ok) {
    const errText = await res.text().catch(() => "")
    console.error(`Gemini API error (${res.status}):`, errText)
    throw new ApiError(502, "AI service failed to respond")
  }

  const data = (await res.json()) as {
    candidates?: {
      content?: { parts?: { text?: string; thought?: boolean }[] }
    }[]
  }
  const parts = data.candidates?.[0]?.content?.parts ?? []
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

  const geminiKey = process.env.GEMINI_API_KEY?.trim()
  const geminiModel =
    process.env.GEMINI_AI_MODEL?.trim() || "gemma-4-26b-a4b-it"

  if (!geminiKey) {
    throw new ApiError(
      503,
      "AI assistant is not configured. Set GEMINI_API_KEY on the server."
    )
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

  const reply = await askGemini(geminiKey, geminiModel, message, history)

  return res.status(200).json({
    success: true,
    reply,
  })
}
