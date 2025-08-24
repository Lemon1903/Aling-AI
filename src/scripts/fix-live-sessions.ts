/**
 * Quick fix script to recalculate profit and revenue for existing live sessions
 * Run this once to update all existing sessions with proper profit and revenue values
 */

import { recalculateAllSessionMetrics } from "@/services/live-session-service";

console.log("🔧 Starting to fix existing live sessions...");

recalculateAllSessionMetrics()
  .then(() => {
    console.log("✅ Successfully updated all live session profit and revenue values!");
    console.log("🎉 All sessions now have accurate profit and revenue data.");
  })
  .catch((error) => {
    console.error("❌ Error fixing live sessions:", error);
  });
