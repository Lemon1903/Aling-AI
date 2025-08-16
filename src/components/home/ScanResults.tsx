import { useMutation } from "@tanstack/react-query";
import { CheckCircle, RefreshCw } from "lucide-react";
import React from "react";

import { Button } from "@/components/ui/button";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useBulkAction } from "@/contexts/bulk-action-context";

function ScanResults() {
  const { scanResults, handleRescan, resetDialog } = useBulkAction();

  const saveMutation = useMutation({
    mutationFn: async () => {
      // Logic to save scan results
      console.log("Saving scan results to database:", scanResults);
    },
    onSuccess: () => {
      console.log("Scan results saved successfully");
    },
    onError: (error) => {
      console.error("Error saving scan results:", error);
    },
    onSettled: () => {
      resetDialog();
    },
  });

  return (
    <React.Fragment>
      <DialogHeader>
        <DialogTitle>Scan Results</DialogTitle>
        <DialogDescription>
          Review the extracted data from your receipts. You can confirm to save or rescan if needed.
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-4">
        {/* Scan Results List */}
        <div className="max-h-64 space-y-2 overflow-y-auto">
          {scanResults.map((item, index) => (
            <div key={index} className="rounded border p-3 text-sm">
              <div className="flex items-center justify-between">
                <h4 className="font-medium text-white">{item.name}</h4>
                <span className="text-sm font-semibold text-green-600">
                  ₱{item.totalPrice.toFixed(2)}
                </span>
              </div>
              <div className="mt-1 grid grid-cols-2 gap-2 text-xs text-gray-600">
                <span>Brand: {item.brand || "N/A"}</span>
                <span>Category: {item.category}</span>
                <span>Quantity: {item.quantity}</span>
                <span>Price: ₱{item.price.toFixed(2)}</span>
                <span>Variant: {item.variant || "N/A"}</span>
                <span>Size: {item.size || "N/A"}</span>
              </div>
            </div>
          ))}
        </div>

        {scanResults.length === 0 && (
          <div className="py-8 text-center text-gray-500">
            No items were extracted from the scanned documents.
          </div>
        )}

        <div className="border-t pt-4">
          <div className="flex justify-between text-sm font-medium">
            <span>Total Items: {scanResults.length}</span>
            <span>
              Total Value: ₱{scanResults.reduce((sum, item) => sum + item.totalPrice, 0).toFixed(2)}
            </span>
          </div>
        </div>
      </div>
      <DialogFooter className="flex gap-2">
        <Button variant="outline" onClick={handleRescan} className="flex-1">
          <RefreshCw className="mr-2 h-4 w-4" />
          Rescan
        </Button>
        <Button
          onClick={() => saveMutation.mutate()}
          disabled={saveMutation.isPending || scanResults.length === 0}
          className="flex-1"
        >
          <CheckCircle className="mr-2 h-4 w-4" />
          {saveMutation.isPending ? "Saving..." : "Confirm"}
        </Button>
      </DialogFooter>
    </React.Fragment>
  );
}

export default ScanResults;
