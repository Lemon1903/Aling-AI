import { Button } from "@/components/ui/button";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useBulkAction } from "@/contexts/bulk-action-context";
import { cn } from "@/lib/utils";
import { FileText, Upload, X } from "lucide-react";
import React, { useRef } from "react";

function UploadContent() {
  // prettier-ignore
  const {
    uploadedFiles,
    isProcessing,
    handleFileUpload,
    handleScanDocument,
    removeFile 
  } = useBulkAction();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <React.Fragment>
      <DialogHeader>
        <DialogTitle>Upload Receipts</DialogTitle>
        <DialogDescription>
          Upload one or more receipt images to scan and extract data automatically.
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-4">
        {/* File Upload Area */}
        <div
          className={cn(
            "cursor-pointer rounded-lg border-2 border-dashed border-gray-600 p-6 text-center transition-colors",
            isProcessing
              ? "cursor-not-allowed opacity-50"
              : "hover:border-gray-400 aria-disabled:hover:border-gray-300",
          )}
          aria-disabled={isProcessing}
          onClick={!isProcessing ? triggerFileUpload : undefined}
          tabIndex={isProcessing ? -1 : 0}
        >
          <Upload className="mx-auto mb-2 h-12 w-12 text-gray-400" />
          <p className="mb-1 text-sm text-gray-600">Click to upload or drag and drop</p>
          <p className="text-xs text-gray-500">PNG, JPG, PDF up to 10MB each</p>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,.pdf"
            onChange={handleFileUpload}
            className="hidden"
            disabled={isProcessing}
          />
        </div>

        {/* Uploaded Files List */}
        {uploadedFiles.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Uploaded Files ({uploadedFiles.length})</h4>
            <div className="max-h-32 space-y-1 overflow-y-auto">
              {uploadedFiles.map((file, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between rounded bg-gray-50 p-2 text-sm"
                >
                  <div className="flex flex-1 items-center space-x-2">
                    <FileText className="size-4 flex-shrink-0 text-gray-500" />
                    <span className="max-w-64 truncate text-black">{file.name}</span>
                    <span className="flex-1 text-right text-xs text-gray-500">
                      ({(file.size / 1024 / 1024).toFixed(1)}MB)
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="ml-2 size-6 text-red-500 hover:text-red-700"
                    disabled={isProcessing}
                    onClick={() => removeFile(index)}
                  >
                    <X className="size-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <DialogFooter>
        {/* Scan Document Button */}
        <Button
          onClick={handleScanDocument}
          disabled={uploadedFiles.length === 0 || isProcessing}
          className="w-full"
        >
          <FileText className="mr-2 h-4 w-4" />
          {isProcessing ? "Scanning..." : "Scan Document"}
        </Button>
      </DialogFooter>
    </React.Fragment>
  );
}

export default UploadContent;
