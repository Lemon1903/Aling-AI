import ScanResults from "@/components/home/ScanResults";
import UploadContent from "@/components/home/UploadContent";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { useBulkAction } from "@/contexts/bulk-action-context";

function BulkActionDialog() {
  const { currentStep, resetDialog } = useBulkAction();

  return (
    <Dialog onOpenChange={(open) => !open && resetDialog()}>
      <DialogTrigger asChild>
        <Button>Bulk Action</Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        {currentStep === "upload" ? <UploadContent /> : <ScanResults />}
      </DialogContent>
    </Dialog>
  );
}

export default BulkActionDialog;
