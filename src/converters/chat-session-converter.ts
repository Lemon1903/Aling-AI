import type { ChatSession } from "@/types/global";
import type { FirestoreDataConverter } from "firebase/firestore";

export const chatSessionConverter: FirestoreDataConverter<ChatSession> = {
  toFirestore(chatSession) {
    return chatSession;
  },

  fromFirestore(snapshot, options): ChatSession {
    const data = snapshot.data(options);
    return {
      id: snapshot.id,
      type: data.type,
      isActive: data.isActive,
      messages: data.messages.map((message: any) => ({
        ...message,
        timestamp: message.timestamp.toDate(),
      })),
      startedAt: data.startedAt.toDate(),
      endedAt: data.endedAt ? data.endedAt.toDate() : null,
    };
  },
};
