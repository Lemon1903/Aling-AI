import { Mic, MicOff, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useVoiceRecording } from '@/hooks/useVoiceRecording';

interface VoiceRecorderProps {
  onRecordingComplete: (audioBlob: Blob) => void;
  isProcessing?: boolean;
  disabled?: boolean;
}

export function VoiceRecorder({ 
  onRecordingComplete, 
  isProcessing = false, 
  disabled = false 
}: VoiceRecorderProps) {
  const { 
    isRecording, 
    startRecording, 
    stopRecording, 
    error 
  } = useVoiceRecording();

  const handleToggleRecording = async () => {
    if (isRecording) {
      const audioBlob = await stopRecording();
      if (audioBlob) {
        onRecordingComplete(audioBlob);
      }
    } else {
      await startRecording();
    }
  };

  const isDisabled = disabled || isProcessing;

  return (
    <div className="flex flex-col items-center space-y-4">
      <Button
        onClick={handleToggleRecording}
        disabled={isDisabled}
        size="lg"
        variant={isRecording ? "destructive" : "default"}
        className="w-20 h-20 rounded-full p-0 flex items-center justify-center"
      >
        {isProcessing ? (
          <Loader2 className="w-8 h-8 animate-spin" />
        ) : isRecording ? (
          <MicOff className="w-8 h-8" />
        ) : (
          <Mic className="w-8 h-8" />
        )}
      </Button>
      
      <div className="text-center">
        {isProcessing ? (
          <p className="text-sm text-gray-600">Processing voice command...</p>
        ) : isRecording ? (
          <p className="text-sm text-red-600 font-medium">Recording... Click to stop</p>
        ) : (
          <p className="text-sm text-gray-600">Click to start recording</p>
        )}
      </div>
      
      {error && (
        <p className="text-sm text-red-500 max-w-md text-center">
          Error: {error}
        </p>
      )}
    </div>
  );
}
