import ScanResults from "@/components/home/ScanResults";
import UploadContent from "@/components/home/UploadContent";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { useBulkAction } from "@/contexts/bulk-action-context";
import { ScanLine } from "lucide-react";

function BulkActionDialog() {
  const { currentStep, resetDialog } = useBulkAction();

  return (
    <Dialog onOpenChange={(open) => !open && resetDialog()}>
      <DialogTrigger asChild>
        <button className="text-center">
          <div className="w-full p-2 md:p-3 rounded-lg border-2 border-gray-200 bg-gray-50 dark:border-gray-600 dark:bg-gray-700/30 opacity-60">
            <div className="rounded-lg bg-gray-100 p-1.5 md:p-2 mb-1 md:mb-2 mx-auto w-fit dark:bg-gray-700/50">
              <ScanLine className="h-4 w-4 md:h-5 md:w-5 text-gray-500 dark:text-gray-400" />
            </div>
            <div className="text-xs font-medium text-gray-500 dark:text-gray-400">
              Bulk Scanner
            </div>
            <div className="text-xs text-gray-400 dark:text-gray-500">
              Coming Soon
            </div>
          </div>
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        {currentStep === "upload" ? <UploadContent /> : <ScanResults />}
      </DialogContent>
    </Dialog>
  );
}

export default BulkActionDialog;
