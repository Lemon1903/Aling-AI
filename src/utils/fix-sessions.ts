/**
 * Utility script to fix existing live sessions by recalculating profit and revenue
 * from actual transaction data.
 *
 * Run this in the browser console or as a one-time script to fix existing data.
 */

import { recalculateAllSessionMetrics } from "@/services/live-session-service";

export async function fixExistingSessions() {
  try {
    console.log("Starting to fix existing live sessions...");
    await recalculateAllSessionMetrics();
    console.log("Successfully updated all live session profit and revenue values!");
  } catch (error) {
    console.error("Error fixing live sessions:", error);
  }
}

// Uncomment this line to run the script immediately
// fixExistingSessions();
