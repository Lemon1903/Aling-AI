import { useState } from 'react';
import { VoiceRecorder } from '@/components/VoiceRecorder';
import { VoiceCommandResult } from '@/components/VoiceCommandResult';
import { processVoiceCommand } from '@/services/voice-command-api';
import type { AIPromptResponse } from '@/types/voice-command';

export function VoiceCommandPage() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<AIPromptResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedCommands, setSavedCommands] = useState<AIPromptResponse[]>([]);

  const handleRecordingComplete = async (audioBlob: Blob) => {
    setIsProcessing(true);
    setError(null);
    
    try {
      const commandResult = await processVoiceCommand(audioBlob);
      setResult(commandResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process voice command');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirm = () => {
    if (result) {
      setSavedCommands(prev => [...prev, result]);
      setResult(null);
      // Here you would typically save to your database
      console.log('Saving to database:', result);
    }
  };

  const handleCancel = () => {
    setResult(null);
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Voice Command Inventory
          </h1>
          <p className="text-gray-600">
            Record voice commands to log sales and restocking
          </p>
        </div>

        <div className="mb-8">
          {!result ? (
            <div className="bg-white rounded-lg shadow-lg p-8">
              <VoiceRecorder
                onRecordingComplete={handleRecordingComplete}
                isProcessing={isProcessing}
              />
              
              {error && (
                <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-red-700 text-center">{error}</p>
                  <button
                    onClick={handleReset}
                    className="mt-2 w-full text-red-600 hover:text-red-800 text-sm underline"
                  >
                    Try Again
                  </button>
                </div>
              )}
            </div>
          ) : (
            <VoiceCommandResult
              result={result}
              onConfirm={handleConfirm}
              onCancel={handleCancel}
            />
          )}
        </div>

        {/* Examples section */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Example Commands</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <h3 className="font-medium text-green-700 mb-2">Restocking (ADD)</h3>
              <ul className="text-sm space-y-1 text-gray-600">
                <li>"Bumili ako ng tatlong dosena ng itlog"</li>
                <li>"I bought 5 packs of rice today"</li>
                <li>"May bagong stock ng 10 sardinas"</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-blue-700 mb-2">Sales (SUBTRACT)</h3>
              <ul className="text-sm space-y-1 text-gray-600">
                <li>"Tatlong Coke binenta ko ngayon"</li>
                <li>"Sold 2 breads and 1 milk"</li>
                <li>"Nabenta ko yung dalawang kape"</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Recent commands */}
        {savedCommands.length > 0 && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Recent Commands</h2>
            <div className="space-y-3">
              {savedCommands.slice(-5).reverse().map((command, index) => (
                <div key={index} className="p-3 bg-gray-50 rounded-md">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className={`inline-block px-2 py-1 text-xs rounded-full font-medium ${
                        command.operation.toLowerCase() === 'add' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {command.operation.toLowerCase() === 'add' ? 'RESTOCK' : 'SOLD'}
                      </span>
                      <div className="mt-2">
                        {command.items.map((item, itemIndex) => (
                          <span key={itemIndex} className="text-sm text-gray-700">
                            {item.quantity}x {item.name}
                            {itemIndex < command.items.length - 1 ? ', ' : ''}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
