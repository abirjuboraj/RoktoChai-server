import "dotenv/config"

import {
  connectToMongoDB,
  disconnectFromMongoDB,
  getDB,
} from "../config/db.js"

// One-time migration for records created before the status was renamed from
// "inprogress" to "inProgress". Safe to run more than once: after the first run
// no documents match the old value.
async function main() {
  try {
    await connectToMongoDB()

    const result = await getDB()
      .collection("donationRequests")
      .updateMany(
        { donationStatus: "inprogress" },
        { $set: { donationStatus: "inProgress" } },
      )

    console.log(
      `[RoktoChai] migrated ${result.modifiedCount} donation request(s) to "inProgress"`,
    )
  } finally {
    await disconnectFromMongoDB()
  }
}

main().catch((error: unknown) => {
  console.error("[RoktoChai] status migration failed:", error)
  process.exitCode = 1
})
