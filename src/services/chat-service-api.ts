interface ChatSessionResponse {
  session_id: string;
}

interface ChatMessageResponse {
  content: string;
}

const sessionIds = new Map<string, string>();

export async function getSessionId(key: string): Promise<string> {
  if (sessionIds.has(key)) {
    return sessionIds.get(key)!;
  }

  const response = await fetch(`${import.meta.env.VITE_AI_API_URL}/ai/session`, {
    headers: {
      "x-api-key": import.meta.env.VITE_AI_API_KEY,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Session generation error:", response.status, response.statusText, errorText);
    throw new Error(
      `Session generation failed: ${response.status} ${response.statusText} - ${errorText}`,
    );
  }

  const data = (await response.json()) as ChatSessionResponse;
  sessionIds.set(key, data.session_id);
  return data.session_id;
}

export async function sendChatMessage(sessionId: string, content: string): Promise<string> {
  const response = await fetch(`${import.meta.env.VITE_AI_API_URL}/ai/chat`, {
    method: "POST",
    headers: {
      "session-id": sessionId,
      "Content-Type": "application/json",
      "x-api-key": import.meta.env.VITE_AI_API_KEY,
    },
    body: JSON.stringify({ content }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Chat message error:", response.status, response.statusText, errorText);
    throw new Error(
      `Chat message failed: ${response.status} ${response.statusText} - ${errorText}`,
    );
  }

  const data = (await response.json()) as ChatMessageResponse;
  return data.content;
}
