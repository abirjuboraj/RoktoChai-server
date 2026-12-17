import { MongoClient, type Db } from "mongodb"

let client: MongoClient | null = null
let db: Db | null = null
let connectionPromise: Promise<MongoClient> | null = null

function getConnectionConfig() {
  const uri = process.env.MONGODB_URI
  const dbName = process.env.DB_NAME

  if (!uri) throw new Error("MONGODB_URI is not configured")
  if (!dbName) throw new Error("DB_NAME is not configured")

  return { uri, dbName }
}

export async function connectToMongoDB(): Promise<MongoClient> {
  if (client && db) return client

  if (!connectionPromise) {
    const { uri, dbName } = getConnectionConfig()
    const nextClient = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      retryWrites: true,
    })

    connectionPromise = nextClient
      .connect()
      .then((connected) => {
        client = connected
        db = connected.db(dbName)
        console.log("[RoktoChai DB] connected to MongoDB")
        return connected
      })
      .catch((error: unknown) => {
        connectionPromise = null
        client = null
        db = null
        throw error
      })
  }

  return connectionPromise
}

export function getDB(): Db {
  if (!db) throw new Error("MongoDB is not connected. Call connectToMongoDB() first.")
  return db
}

export function getClient(): MongoClient {
  if (!client) throw new Error("MongoDB is not connected. Call connectToMongoDB() first.")
  return client
}

export async function disconnectFromMongoDB(): Promise<void> {
  if (client) {
    await client.close()
    client = null
    db = null
    connectionPromise = null
  }
}
