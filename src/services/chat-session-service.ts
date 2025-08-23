import { chatSessionConverter } from "@/converters/chat-session-converter";
import { db } from "@/lib/firebase";
import type { ChatSession } from "@/types/global";
import { doc, setDoc } from "firebase/firestore";

export async function saveSession(session: ChatSession | null) {
  if (!session) return;
  const { id, ...rest } = session;
  await setDoc(doc(db, "chat_sessions", id).withConverter(chatSessionConverter), rest);
}
