import "dotenv/config"

import app from "./app.js"
import { connectToMongoDB, disconnectFromMongoDB } from "./config/db.js"

const port = Number(process.env.PORT) || 5000

async function startServer() {
  await connectToMongoDB()

  const server = app.listen(port, () => {
    console.log(`[RoktoChai API] listening on port ${port}`)
  })

  async function shutdown(signal: string) {
    console.log(`[RoktoChai API] ${signal} received, shutting down`)
    server.close(async () => {
      await disconnectFromMongoDB()
      process.exit(0)
    })
  }

  process.on("SIGINT", () => void shutdown("SIGINT"))
  process.on("SIGTERM", () => void shutdown("SIGTERM"))
}

startServer().catch((error: unknown) => {
  console.error("[RoktoChai API] failed to start:", error)
  process.exit(1)
})
