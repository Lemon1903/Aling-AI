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
import { transactionConverter } from "@/converters/transaction-converter";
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

  // Automatically recalculate and update profit when a transaction is added
  await calculateAndUpdateSessionProfit(sessionId);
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

// Calculate and update session profit based on actual transactions
export async function calculateAndUpdateSessionProfit(sessionId: string): Promise<number> {
  const sessionRef = doc(liveSessionsCollection, sessionId);
  const sessionDoc = await getDoc(sessionRef);

  if (!sessionDoc.exists()) {
    throw new Error(`Session with ID ${sessionId} not found`);
  }

  const session = sessionDoc.data();

  // Get all transactions for this session
  const transactionsCollection = collection(db, "transactions").withConverter(transactionConverter);
  let totalProfit = 0;

  // Calculate profit from each transaction
  for (const transactionId of session.transactions) {
    const transactionRef = doc(transactionsCollection, transactionId);
    const transactionDoc = await getDoc(transactionRef);

    if (transactionDoc.exists()) {
      const transaction = transactionDoc.data();

      // Calculate profit for each item in the transaction
      const transactionProfit = transaction.items.reduce((itemTotal, item) => {
        const itemProfit = (item.sellingPrice - item.buyingPrice) * item.quantity;
        return itemTotal + itemProfit;
      }, 0);

      totalProfit += transactionProfit;
    }
  }

  // Update the session with the calculated profit
  await updateDoc(sessionRef, {
    profit: totalProfit,
  });

  return totalProfit;
}

// Recalculate profit for all sessions (useful for fixing existing data)
export async function recalculateAllSessionProfits(): Promise<void> {
  const querySnapshot = await getDocs(liveSessionsCollection);

  for (const doc of querySnapshot.docs) {
    const session = doc.data();
    if (session.id && session.transactions.length > 0) {
      try {
        await calculateAndUpdateSessionProfit(session.id);
        console.log(`Updated profit for session ${session.id}`);
      } catch (error) {
        console.error(`Failed to update profit for session ${session.id}:`, error);
      }
    }
  }
}

// Update session profit
export async function updateSessionProfit(sessionId: string, profit: number): Promise<void> {
  const sessionRef = doc(liveSessionsCollection, sessionId);
  await updateDoc(sessionRef, {
    profit,
  });
}
