import cors from "cors"
import express from "express"

import { connectToMongoDB } from "./config/db.js"
import { errorMiddleware } from "./middlewares/error.middleware.js"
import { notFoundMiddleware } from "./middlewares/not-found.middleware.js"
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

app.use(notFoundMiddleware)
app.use(errorMiddleware)

export default app
