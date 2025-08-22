import { CheckCircle, RefreshCw } from "lucide-react";
import React from "react";

import Results from "@/components/home/Results";
import { Button } from "@/components/ui/button";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useBulkAction } from "@/contexts/bulk-action-context";
import { useSaveTransaction } from "@/hooks/useSaveTransaction";

function ScanResults() {
  const { scanResults, handleRescan, resetDialog } = useBulkAction();
  const saveTransaction = useSaveTransaction();

  function handleSave() {
    saveTransaction.mutate({ operation: "add", items: scanResults }, { onSettled: resetDialog });
  }

  return (
    <React.Fragment>
      <DialogHeader>
        <DialogTitle>Scan Results</DialogTitle>
        <DialogDescription>
          Review the extracted data from your receipts. You can confirm to save or rescan if needed.
        </DialogDescription>
      </DialogHeader>
      <Results results={scanResults} />
      <DialogFooter className="flex gap-2">
        <Button variant="outline" onClick={handleRescan} className="flex-1">
          <RefreshCw className="mr-2 h-4 w-4" />
          Rescan
        </Button>
        <Button
          onClick={handleSave}
          disabled={saveTransaction.isPending || scanResults.length === 0}
          className="flex-1"
        >
          <CheckCircle className="mr-2 h-4 w-4" />
          {saveTransaction.isPending ? "Saving..." : "Confirm"}
        </Button>
      </DialogFooter>
    </React.Fragment>
  );
}

export default ScanResults;
