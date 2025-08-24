import {
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  query,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";

import { liveSessionConverter } from "@/converters/live-session-converter";
import type { LiveSession, LiveSessionInput } from "@/types/global";

const db = getFirestore();
const liveSessionsCollection = collection(db, "live_sessions").withConverter(liveSessionConverter);

// Create a new live session
export async function createLiveSession(sessionData: LiveSessionInput): Promise<LiveSession> {
  const newSessionRef = doc(liveSessionsCollection);

  await setDoc(newSessionRef, {
    ...sessionData,
    created_at: new Date(),
  });

  const sessionDoc = await getDoc(newSessionRef);
  return { ...sessionData, id: newSessionRef.id } as LiveSession;
}

// Get a live session by ID
export async function getLiveSession(id: string): Promise<LiveSession | null> {
  const sessionRef = doc(liveSessionsCollection, id);
  const sessionDoc = await getDoc(sessionRef);

  if (sessionDoc.exists()) {
    return sessionDoc.data();
  }

  return null;
}

// Get current active session (if any)
export async function getActiveSession(): Promise<LiveSession | null> {
  const activeSessionsQuery = query(liveSessionsCollection, where("time_end", "==", null));
  const querySnapshot = await getDocs(activeSessionsQuery);

  if (querySnapshot.empty) {
    return null;
  }

  // Return the most recent active session
  const sessions = querySnapshot.docs.map((doc) => doc.data());
  sessions.sort((a, b) => {
    const timeA = a.time_start instanceof Date ? a.time_start.getTime() : 0;
    const timeB = b.time_start instanceof Date ? b.time_start.getTime() : 0;
    return timeB - timeA; // Latest first
  });

  return sessions[0];
}

// End a live session
export async function endLiveSession(id: string): Promise<void> {
  const sessionRef = doc(liveSessionsCollection, id);
  await updateDoc(sessionRef, {
    time_end: new Date(),
  });
}

// Add a transaction to a live session
export async function addTransactionToSession(
  sessionId: string,
  transactionId: string,
): Promise<void> {
  const sessionRef = doc(liveSessionsCollection, sessionId);
  const sessionDoc = await getDoc(sessionRef);

  if (!sessionDoc.exists()) {
    throw new Error(`Session with ID ${sessionId} not found`);
  }

  const session = sessionDoc.data();
  const transactions = [...session.transactions, transactionId];

  await updateDoc(sessionRef, {
    transactions,
  });
}

// Add a viewer count entry to a live session
export async function updateSessionViewers(sessionId: string, viewerCount: number): Promise<void> {
  const sessionRef = doc(liveSessionsCollection, sessionId);
  const sessionDoc = await getDoc(sessionRef);

  if (!sessionDoc.exists()) {
    throw new Error(`Session with ID ${sessionId} not found`);
  }

  const session = sessionDoc.data();
  const viewers = [
    ...session.viewers,
    {
      count: viewerCount,
      timestamp: new Date(),
    },
  ];

  await updateDoc(sessionRef, {
    viewers,
  });
}

// Update session profit
export async function updateSessionProfit(sessionId: string, profit: number): Promise<void> {
  const sessionRef = doc(liveSessionsCollection, sessionId);
  await updateDoc(sessionRef, {
    profit,
  });
}
