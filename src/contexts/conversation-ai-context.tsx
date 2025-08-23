import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

import { useChatService, type ChatServiceConfig } from "@/hooks/useChatService";
import useSpeechToText from "@/hooks/useSpeechToText";
import { useTextToSpeech } from "@/hooks/useTextToSpeech";
import { useVoiceRecording } from "@/hooks/useVoiceRecording";
import { type SpeechVoices } from "@/services/text-to-speech-api";
import type { ChatSessionType } from "@/types/global";
import { type VoiceCommandOutput } from "@/types/voice-command";

interface ConversationAIState {
  // Recording states
  isRecording: boolean;
  isProcessing: boolean;
  isAISpeaking: boolean;

  // Voice result and error states
  voiceResult: VoiceCommandOutput | null;
  voiceError: string | null;

  // Session state
  sessionPromise: Promise<string> | null;

  // Combined error state
  errorMessage: string | null;
}

interface ConversationAIActions {
  // Recording actions
  startRecording: () => Promise<void>;
  stopAndProcessRecording: () => Promise<string | undefined>;
  cancelOperation: () => void;

  // Voice result actions
  setVoiceResult: (result: VoiceCommandOutput | null) => void;
  setVoiceError: (error: string | null) => void;

  // Session actions
  startVoiceSession: (config: ChatServiceConfig) => Promise<string>;
  endVoiceSession: (type?: ChatSessionType) => void;
  resetVoiceSession: () => void;

  // AI Speech actions
  speakText: (text: string, voice?: SpeechVoices) => Promise<void>;
  stopSpeaking: () => void;
}

type ConversationAIContextType = ConversationAIState &
  ConversationAIActions & {
    // Expose underlying hook states
    chatService: ReturnType<typeof useChatService>;
    textToSpeech: ReturnType<typeof useTextToSpeech>;
    voiceRecording: ReturnType<typeof useVoiceRecording>;
    speechToText: ReturnType<typeof useSpeechToText>;
  };

const ConversationAIContext = createContext<ConversationAIContextType | undefined>(undefined);

interface ConversationAIProviderProps {
  children: ReactNode;
}

export function ConversationAIProvider({ children }: ConversationAIProviderProps) {
  // Local state management
  const [voiceResult, setVoiceResult] = useState<VoiceCommandOutput | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [sessionPromise, setSessionPromise] = useState<Promise<string> | null>(null);

  // Initialize all voice-related hooks
  const chatService = useChatService();
  const textToSpeech = useTextToSpeech();
  const voiceRecording = useVoiceRecording();
  const speechToText = useSpeechToText();

  // Derive combined states
  const isRecording = voiceRecording.isRecording;
  const isProcessing =
    speechToText.isLoading || chatService.isLoading || textToSpeech.isConverting || !!voiceResult;
  const isAISpeaking = textToSpeech.isSpeaking;

  const errorMessage =
    voiceRecording.error ||
    speechToText.error ||
    chatService.error ||
    textToSpeech.error ||
    voiceError;

  // Voice session management
  const startVoiceSession = useCallback(
    async (config: ChatServiceConfig): Promise<string> => {
      setVoiceError(null);
      const sessionPromiseRef = chatService.startSession(config);
      setSessionPromise(sessionPromiseRef);
      return sessionPromiseRef;
    },
    [chatService],
  );

  const endVoiceSession = useCallback(
    (type: ChatSessionType = "query") => {
      chatService.endSession(type);
      setSessionPromise(null);
    },
    [chatService],
  );

  const resetVoiceSession = useCallback(() => {
    chatService.resetSession();
    setSessionPromise(null);
    setVoiceError(null);
    setVoiceResult(null);
  }, [chatService]);

  // Recording management
  const startRecording = useCallback(async () => {
    if (isProcessing || isAISpeaking) {
      return;
    }
    setVoiceError(null);
    voiceRecording.startRecording();
  }, [voiceRecording, isProcessing, isAISpeaking]);

  const stopAndProcessRecording = useCallback(async () => {
    const audioBlob = await voiceRecording.stopRecording();
    if (!audioBlob) {
      setVoiceError("Voice Error: No audio recorded");
      return;
    }

    // Convert speech to text
    const transcribedText = await speechToText.convertSpeechToText(audioBlob);
    if (!transcribedText.trim()) {
      setVoiceError("Voice Error: No speech detected");
      return;
    }

    return transcribedText;
  }, [voiceRecording, speechToText]);

  // Cancel operation
  const cancelOperation = useCallback(() => {
    if (isAISpeaking) {
      textToSpeech.stopSpeaking();
    } else if (isRecording) {
      voiceRecording.stopRecording();
    }
  }, [isAISpeaking, isRecording, textToSpeech, voiceRecording]);

  // AI Speech management
  const speakText = useCallback(
    async (text: string, voice: SpeechVoices = "ash") => {
      await textToSpeech.startSpeaking(text, voice);
    },
    [textToSpeech],
  );

  const stopSpeaking = useCallback(() => {
    textToSpeech.stopSpeaking();
  }, [textToSpeech]);

  const value: ConversationAIContextType = {
    // State
    isRecording,
    isProcessing,
    isAISpeaking,
    voiceResult,
    voiceError,
    sessionPromise,
    errorMessage,

    // Actions
    startRecording,
    stopAndProcessRecording,
    cancelOperation,
    setVoiceResult,
    setVoiceError,
    startVoiceSession,
    endVoiceSession,
    resetVoiceSession,
    speakText,
    stopSpeaking,

    // Underlying hooks
    chatService,
    textToSpeech,
    voiceRecording,
    speechToText,
  };

  return <ConversationAIContext.Provider value={value}>{children}</ConversationAIContext.Provider>;
}

export function useConversationAI() {
  const context = useContext(ConversationAIContext);
  if (!context) {
    throw new Error("useVoice must be used within a VoiceProvider");
  }
  return context;
}

export type { ConversationAIActions, ConversationAIContextType, ConversationAIState };

