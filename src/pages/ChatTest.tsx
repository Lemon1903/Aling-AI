import { Bot, Loader2, MessageCircle, RefreshCw, Send, User } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { sendChatMessage } from "@/services/chat-service-api";

interface ChatMessage {
  id: string;
  content: string;
  role: "user" | "assistant";
  timestamp: Date;
}

function ChatTest() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [isInitializing, setIsInitializing] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom when new messages are added
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Auto-resize textarea based on content
  const autoResizeTextarea = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      // Reset height to auto to get the scroll height
      textarea.style.height = "auto";
      // Set the height to match the scroll height (content height)
      const newHeight = Math.min(textarea.scrollHeight, 200); // Max height of 200px
      textarea.style.height = `${newHeight}px`;
    }
  };

  // Handle input change and auto-resize
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputMessage(e.target.value);
    // Auto-resize on next tick to ensure the value is updated
    setTimeout(() => autoResizeTextarea(), 0);
  };

  // Initialize chat session
  const initializeSession = async () => {
    setIsInitializing(true);
    setError("");
    try {
      const newSessionId = await initializeSession("chat-test");
      setSessionId(newSessionId);
      setMessages([]);
    } catch (err) {
      setError(
        `Failed to initialize chat session: ${err instanceof Error ? err.message : "Unknown error"}`,
      );
    } finally {
      setIsInitializing(false);
    }
  };

  // Initialize session on component mount
  useEffect(() => {
    initializeSession();
  }, []);

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading || !sessionId) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      content: inputMessage.trim(),
      role: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    // Reset textarea height after sending message
    setTimeout(() => autoResizeTextarea(), 0);
    setIsLoading(true);
    setError("");

    try {
      const response = await sendChatMessage(sessionId, userMessage.content);

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: response,
        role: "assistant",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      setError(`Failed to send message: ${err instanceof Error ? err.message : "Unknown error"}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    setMessages([]);
    setInputMessage("");
    setError("");
    // Reset textarea height after clearing
    setTimeout(() => autoResizeTextarea(), 0);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="container mx-auto max-w-4xl p-4">
      <Card className="flex h-[80vh] flex-col">
        <CardHeader className="flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageCircle className="h-6 w-6" />
              <div>
                <CardTitle>Chat Service Test</CardTitle>
                <CardDescription>Test the AI chat service functionality</CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {sessionId && (
                <Badge variant="outline" className="text-xs">
                  Session: {sessionId.slice(0, 8)}...
                </Badge>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={initializeSession}
                disabled={isInitializing}
              >
                {isInitializing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
                New Session
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={clearChat}
                disabled={messages.length === 0}
              >
                Clear Chat
              </Button>
            </div>
          </div>
        </CardHeader>

        <Separator />

        <CardContent className="flex flex-1 flex-col overflow-hidden p-0">
          {/* Messages Area */}
          <div className="flex-1 overflow-hidden">
            <ScrollArea className="h-full p-4" ref={scrollAreaRef}>
              <div className="space-y-4">
                {messages.length === 0 && !isInitializing && sessionId && (
                  <div className="text-muted-foreground py-8 text-center">
                    <MessageCircle className="mx-auto mb-4 h-12 w-12 opacity-50" />
                    <p>Start a conversation with the AI assistant</p>
                    <p className="mt-2 text-sm">
                      Try asking questions about your inventory or general topics
                    </p>
                  </div>
                )}

                {isInitializing && (
                  <div className="text-muted-foreground py-8 text-center">
                    <Loader2 className="mx-auto mb-4 h-8 w-8 animate-spin" />
                    <p>Initializing chat session...</p>
                  </div>
                )}

                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex items-start gap-3 ${
                      message.role === "user" ? "flex-row-reverse" : "flex-row"
                    }`}
                  >
                    <div
                      className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${
                        message.role === "user"
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-secondary-foreground"
                      }`}
                    >
                      {message.role === "user" ? (
                        <User className="h-4 w-4" />
                      ) : (
                        <Bot className="h-4 w-4" />
                      )}
                    </div>

                    <div
                      className={`max-w-[80%] flex-1 ${
                        message.role === "user" ? "text-right" : "text-left"
                      }`}
                    >
                      <div
                        className={`inline-block rounded-lg p-3 ${
                          message.role === "user"
                            ? "bg-primary text-primary-foreground ml-auto"
                            : "bg-muted"
                        }`}
                      >
                        <p className="break-words whitespace-pre-wrap">{message.content}</p>
                      </div>
                      <p className="text-muted-foreground mt-1 text-xs">
                        {formatTime(message.timestamp)}
                      </p>
                    </div>
                  </div>
                ))}

                {isLoading && (
                  <div className="flex items-start gap-3">
                    <div className="bg-secondary text-secondary-foreground flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full">
                      <Bot className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <div className="bg-muted inline-block rounded-lg p-3">
                        <div className="flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span className="text-muted-foreground text-sm">Thinking...</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>
          </div>

          {error && (
            <div className="flex-shrink-0 p-4">
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            </div>
          )}

          {/* Input Area */}
          <div className="flex-shrink-0 border-t p-4">
            <div className="flex gap-2">
              <Textarea
                ref={textareaRef}
                placeholder="Type your message here..."
                value={inputMessage}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                disabled={isLoading || !sessionId || isInitializing}
                className="min-h-[40px] flex-1 resize-none overflow-hidden"
                rows={1}
                style={{ height: "40px" }}
              />
              <Button
                onClick={sendMessage}
                disabled={!inputMessage.trim() || isLoading || !sessionId || isInitializing}
                size="icon"
                className="self-end"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
            <p className="text-muted-foreground mt-2 text-xs">
              Press Enter to send • Shift+Enter for new line
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default ChatTest;
