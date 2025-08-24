import type { LiveSession } from "@/types/global";
import { type FirestoreDataConverter } from "firebase/firestore";

export const liveSessionConverter: FirestoreDataConverter<LiveSession> = {
  toFirestore(session: LiveSession) {
    // We need to explicitly handle the viewers array to avoid TypeScript errors
    const viewers = [];
    if (Array.isArray(session.viewers)) {
      for (const viewer of session.viewers) {
        if (viewer && typeof viewer === "object") {
          viewers.push({
            count: typeof viewer.count === "number" ? viewer.count : 0,
            timestamp: viewer.timestamp instanceof Date ? viewer.timestamp : new Date(),
          });
        }
      }
    }

    return {
      transactions: Array.isArray(session.transactions) ? session.transactions : [],
      time_start: session.time_start ?? null,
      time_end: session.time_end ?? null,
      created_at: session.created_at ?? new Date(),
      viewers: viewers,
      products: Array.isArray(session.products) ? session.products : [],
      profit: typeof session.profit === "number" ? session.profit : 0,
      revenue: typeof session.revenue === "number" ? session.revenue : 0,
    };
  },

  fromFirestore(snapshot, options): LiveSession {
    const data = snapshot.data(options) || {};

    // Process viewers safely
    const viewers = [];
    if (Array.isArray(data.viewers)) {
      for (const v of data.viewers) {
        if (v && typeof v === "object") {
          viewers.push({
            count: Number(v.count || 0),
            timestamp: v.timestamp?.toDate ? v.timestamp.toDate() : new Date(),
          });
        }
      }
    }

    return {
      id: snapshot.id,
      transactions: Array.isArray(data.transactions) ? data.transactions : [],
      time_start: data.time_start?.toDate ? data.time_start.toDate() : null,
      time_end: data.time_end?.toDate ? data.time_end.toDate() : null,
      created_at: data.created_at?.toDate ? data.created_at.toDate() : new Date(),
      viewers: viewers,
      products: Array.isArray(data.products) ? data.products : [],
      profit: typeof data.profit === "number" ? data.profit : 0,
      revenue: typeof data.revenue === "number" ? data.revenue : 0,
    };
  },
};
