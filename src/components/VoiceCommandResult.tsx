import type { VoiceCommandOutput } from "@/types/voice-command";
import { CheckCircle, Package, ShoppingCart, XCircle } from "lucide-react";

interface VoiceCommandResultProps {
  result: VoiceCommandOutput;
  isPending: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function VoiceCommandResult({
  result,
  isPending,
  onConfirm,
  onCancel,
}: VoiceCommandResultProps) {
  const isAddOperation = result.operation.toLowerCase() === "add";

  return (
    <div className="mx-auto max-w-md rounded-lg bg-white p-6 shadow-lg">
      <div className="mb-4 flex items-center space-x-3">
        {isAddOperation ? (
          <Package className="h-6 w-6 text-green-600" />
        ) : (
          <ShoppingCart className="h-6 w-6 text-blue-600" />
        )}
        <h3 className="text-lg font-semibold dark:text-black">
          {isAddOperation ? "Restock Items" : "Items Sold"}
        </h3>
      </div>

      <div className="mb-6 space-y-3">
        {result.items.map((item, index) => (
          <div key={index} className="flex items-center justify-between rounded-md bg-gray-50 p-3">
            <div>
              <p className="font-medium text-gray-900">{item.name}</p>
              <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
            </div>
            {item.price >= 0 && (
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">
                  ₱{(item.quantity * item.price).toFixed(2)}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="flex space-x-3">
        <button
          className="flex flex-1 items-center justify-center space-x-2 rounded-md bg-green-600 px-4 py-2 text-white transition-colors hover:bg-green-700"
          disabled={isPending}
          onClick={onConfirm}
        >
          <CheckCircle className="h-4 w-4" />
          <span>Confirm</span>
        </button>
        <button
          onClick={onCancel}
          className="flex flex-1 items-center justify-center space-x-2 rounded-md bg-gray-600 px-4 py-2 text-white transition-colors hover:bg-gray-700"
        >
          <XCircle className="h-4 w-4" />
          <span>Cancel</span>
        </button>
      </div>
    </div>
  );
}
