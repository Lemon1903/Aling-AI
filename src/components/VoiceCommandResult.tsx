import { CheckCircle, XCircle, Package, ShoppingCart } from 'lucide-react';
import type { AIPromptResponse } from '@/types/voice-command';

interface VoiceCommandResultProps {
  result: AIPromptResponse;
  onConfirm: () => void;
  onCancel: () => void;
}

export function VoiceCommandResult({ result, onConfirm, onCancel }: VoiceCommandResultProps) {
  const isAddOperation = result.operation.toLowerCase() === 'add';
  
  return (
    <div className="bg-white rounded-lg shadow-lg p-6 max-w-md mx-auto">
      <div className="flex items-center space-x-3 mb-4">
        {isAddOperation ? (
          <Package className="w-6 h-6 text-green-600" />
        ) : (
          <ShoppingCart className="w-6 h-6 text-blue-600" />
        )}
        <h3 className="text-lg font-semibold">
          {isAddOperation ? 'Restock Items' : 'Items Sold'}
        </h3>
      </div>
      
      <div className="space-y-3 mb-6">
        {result.items.map((item, index) => (
          <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-md">
            <div>
              <p className="font-medium text-gray-900">{item.name}</p>
              <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
            </div>
            {item.price >= 0 && (
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">₱{item.price.toFixed(2)}</p>
              </div>
            )}
          </div>
        ))}
      </div>
      
      <div className="flex space-x-3">
        <button
          onClick={onConfirm}
          className="flex-1 flex items-center justify-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
        >
          <CheckCircle className="w-4 h-4" />
          <span>Confirm</span>
        </button>
        <button
          onClick={onCancel}
          className="flex-1 flex items-center justify-center space-x-2 bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 transition-colors"
        >
          <XCircle className="w-4 h-4" />
          <span>Cancel</span>
        </button>
      </div>
    </div>
  );
}
