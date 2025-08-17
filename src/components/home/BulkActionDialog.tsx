import ScanResults from "@/components/home/ScanResults";
import UploadContent from "@/components/home/UploadContent";

import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { useBulkAction } from "@/contexts/bulk-action-context";
import { ScanLine } from "lucide-react";

function BulkActionDialog() {
  const { currentStep, resetDialog } = useBulkAction();

  return (
    <Dialog onOpenChange={(open) => !open && resetDialog()}>
      <DialogTrigger asChild>
        <button className="w-full p-1.5 sm:p-2 md:p-3 rounded-lg border-2 border-gray-200 bg-white/50 hover:border-blue-300 dark:border-gray-600 dark:bg-slate-700/30 dark:hover:border-blue-500 transition-all duration-200 text-center">
          <div className="rounded-lg bg-blue-100 dark:bg-blue-900/30 p-1 sm:p-1.5 md:p-2 mb-0.5 sm:mb-1 md:mb-2 mx-auto w-fit">
            <ScanLine className="h-3 w-3 sm:h-4 sm:w-4 md:h-5 md:w-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="text-xs font-medium text-gray-700 dark:text-gray-300">
            Bulk Scanner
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
