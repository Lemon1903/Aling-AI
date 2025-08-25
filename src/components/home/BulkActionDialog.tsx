import ScanResults from "@/components/home/ScanResults";
import UploadContent from "@/components/home/UploadContent";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { useBulkAction } from "@/contexts/bulk-action-context";

function BulkActionDialog({ children }: { children: React.ReactNode }) {
  const { isOpen, currentStep, toggleDialog } = useBulkAction();

  return (
    <Dialog open={isOpen} onOpenChange={toggleDialog}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-md">
        {currentStep === "upload" ? <UploadContent /> : <ScanResults />}
      </DialogContent>
    </Dialog>
  );
}

export default BulkActionDialog;
