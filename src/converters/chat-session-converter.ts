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
      messages: data.messages.map((message: unknown) => {
        const msg = message as Record<string, unknown>;
        return {
          ...msg,
          timestamp: (msg.timestamp as { toDate?: () => Date })?.toDate?.() || new Date(),
        };
      }),
      startedAt: data.startedAt?.toDate() || new Date(),
      endedAt: data.endedAt?.toDate() || null,
    };
  },
};
