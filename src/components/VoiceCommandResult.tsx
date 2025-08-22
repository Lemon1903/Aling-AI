import { CheckCircle, Package, ShoppingCart, XCircle } from "lucide-react";

import Results from "@/components/home/Results";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useSaveTransaction } from "@/hooks/useSaveTransaction";
import type { VoiceCommandOutput } from "@/types/voice-command";

interface VoiceCommandResultProps {
  result: VoiceCommandOutput;
  onClose?: () => void;
}

export function VoiceCommandResult({ result, onClose }: VoiceCommandResultProps) {
  // bali baguhin nalang to para di rekta db ang dagdag
  const saveTransaction = useSaveTransaction();

  const handleCancel = () => {
    onClose?.();
  };

  const handleConfirm = () => {
    saveTransaction.mutate(result, {
      onSettled: () => onClose?.(),
    });
  };

  const isAddOperation = result.operation.toLowerCase() === "add";

  console.log("VoiceCommandResult", result);

  return (
    <Dialog open={!!result} onOpenChange={(isOpen) => !isOpen && handleCancel()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-3">
            {isAddOperation ? (
              <Package className="h-6 w-6 text-green-600" />
            ) : (
              <ShoppingCart className="h-6 w-6 text-blue-600" />
            )}
            <span>{isAddOperation ? "Restock Items" : "Items Sold"}</span>
          </DialogTitle>
          <DialogDescription>
            {isAddOperation
              ? "Review the items to be added to inventory"
              : "Review the items that were sold"}
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-96 overflow-hidden">
          <Results results={result.items} />
        </div>

        <DialogFooter className="flex space-x-3">
          <Button
            variant="outline"
            onClick={handleCancel}
            className="flex flex-1 items-center space-x-2"
          >
            <XCircle className="h-4 w-4" />
            <span>Cancel</span>
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={saveTransaction.isPending}
            className="flex flex-1 items-center space-x-2"
          >
            <CheckCircle className="h-4 w-4" />
            <span>Confirm</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
