import type { FirebaseError } from "firebase/app";
import { orderBy } from "firebase/firestore";
import { createContext, useContext, type ReactNode } from "react";

import { chatSessionConverter } from "@/converters/chat-session-converter";
import useRealtimeData from "@/hooks/useRealtimeData";
import type { ChatSession } from "@/types/global";

interface State {
  chatSessions?: ChatSession[];
  isLoading: boolean;
  error: FirebaseError | null;
}

const ChatSessionContext = createContext<State | null>(null);

function ChatSessionProvider({ children }: { children: ReactNode }) {
  const { data, isLoading, error } = useRealtimeData<ChatSession>({
    collectionName: "chat_sessions",
    converter: chatSessionConverter,
    queryConstraints: [orderBy("startedAt", "desc")],
  });

  return (
    <ChatSessionContext.Provider
      value={{
        chatSessions: data,
        isLoading,
        error,
      }}
    >
      {children}
    </ChatSessionContext.Provider>
  );
}

export function useChatSession() {
  const context = useContext(ChatSessionContext);
  if (!context) {
    throw new Error("useChatSession must be used within a ChatSessionProvider");
  }
  return context;
}

export default ChatSessionProvider;
