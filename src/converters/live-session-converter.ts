import { type FirestoreDataConverter } from "firebase/firestore";

// If these aren't already in your "@/types/global", you can add them there instead.
export type LiveSessionViewer = {
  count: number;
  timestamp: Date; // stored as Timestamp in Firestore; converted to Date on read
};

export type LiveSession = {
  id: string;
  transactions: string[]; // or Transaction[] if you store embedded objects; adjust as needed
  time_start: Date | null;
  time_end: Date | null;
  created_at: Date | null;
  viewers: LiveSessionViewer[];
  profit: number; // total profit for the session
};

export const liveSessionConverter: FirestoreDataConverter<LiveSession> = {
  toFirestore(session) {
    // Firestore accepts JS Date objects; if you prefer server time, set these using serverTimestamp() when writing.
    return {
      transactions: session.transactions ?? [],
      time_start: session.time_start ?? null,
      time_end: session.time_end ?? null,
      created_at: session.created_at ?? null,
      viewers:
        session.viewers?.map((v) => ({
          count: v.count,
          // If you're ever passing a Date in, Firestore will store it as a Timestamp automatically.
          timestamp: v.timestamp ?? new Date(),
        })) ?? [],
      profit: session.profit ?? 0,
    };
  },

  fromFirestore(snapshot, options): LiveSession {
    const data = snapshot.data(options) as any;

    return {
      id: snapshot.id,
      transactions: Array.isArray(data?.transactions) ? data.transactions : [],

      time_start: data?.time_start?.toDate ? data.time_start.toDate() : (data?.time_start ?? null),

      time_end: data?.time_end?.toDate ? data.time_end.toDate() : (data?.time_end ?? null),

      created_at: data?.created_at?.toDate ? data.created_at.toDate() : (data?.created_at ?? null),

      viewers: Array.isArray(data?.viewers)
        ? data.viewers.map((v: any) => ({
            count: Number(v?.count ?? 0),
            timestamp: v?.timestamp?.toDate ? v.timestamp.toDate() : (v?.timestamp ?? new Date(0)),
          }))
        : [],

      profit: typeof data?.profit === "number" ? data.profit : 0,
    };
  },
};
