import type { NextFunction, Request, Response } from "express"
import cors from "cors"
import express from "express"

import { connectToMongoDB } from "./config/db.js"
import routes from "./routes/index.js"

const app = express()

const allowedOrigins = (process.env.CLIENT_ORIGIN ?? "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean)

app.use(cors({ origin: allowedOrigins, credentials: true }))

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Root welcome — does not require a database connection.
app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "RoktoChai API is running",
    docs: "/api/v1",
  })
})

// Keeps serverless invocations connected; a no-op when already connected.
app.use(async (_req, _res, next) => {
  try {
    await connectToMongoDB()
    next()
  } catch (error) {
    next(error)
  }
})

app.use("/api/v1", routes)

app.use((_req, res) => {
  res.status(404).json({ success: false, message: "Route not found" })
})

app.use(
  (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const message = err instanceof Error ? err.message : "Internal server error"
    console.error("[RoktoChai API]", err)
    res.status(500).json({ success: false, message })
  },
)

export default app
