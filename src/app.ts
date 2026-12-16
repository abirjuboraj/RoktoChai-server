import cors from "cors"
import express from "express"

const app = express()

const allowedOrigins = (process.env.CLIENT_ORIGIN ?? "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean)

app.use(cors({ origin: allowedOrigins, credentials: true }))

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use((_req, res) => {
  res.status(404).json({ success: false, message: "Route not found" })
})

export default app
