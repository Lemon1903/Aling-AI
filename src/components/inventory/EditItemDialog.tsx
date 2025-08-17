"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTheme } from "@/contexts/theme-context";
import { cn } from "@/lib/utils";
import type { Item } from "@/types/global";

interface EditItemDialogProps {
  isOpen: boolean;
  item: (Item & { id?: string }) | null;
  onClose: () => void;
  onSave: () => void;
  editForm: {
    name: string;
    quantity: number;
    price: number;
  };
  onFormChange: (form: { name: string; quantity: number; price: number }) => void;
}

export default function EditItemDialog({
  isOpen,
  onClose,
  onSave,
  editForm,
  onFormChange,
}: EditItemDialogProps) {
  const { theme } = useTheme();

  const handleCancel = () => {
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className={cn(
          "border sm:max-w-md",
          theme === "dark" ? "border-slate-700 bg-slate-800" : "border-gray-200 bg-white",
        )}
      >
        <DialogHeader>
          <DialogTitle className={cn(theme === "dark" ? "text-white" : "text-gray-900")}>
            I-edit ang Produkto
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label
              htmlFor="edit-name"
              className={cn(theme === "dark" ? "text-slate-300" : "text-gray-700")}
            >
              Pangalan ng Produkto
            </Label>
            <Input
              id="edit-name"
              value={editForm.name}
              onChange={(e) => onFormChange({ ...editForm, name: e.target.value })}
              placeholder="Pangalan ng produkto"
              className={cn(
                theme === "dark"
                  ? "border-slate-600 bg-slate-700 text-white placeholder:text-slate-400"
                  : "border-gray-300 bg-white text-gray-900 placeholder:text-gray-500",
              )}
            />
          </div>
          <div>
            <Label
              htmlFor="edit-quantity"
              className={cn(theme === "dark" ? "text-slate-300" : "text-gray-700")}
            >
              Dami
            </Label>
            <Input
              id="edit-quantity"
              type="number"
              value={editForm.quantity}
              onChange={(e) =>
                onFormChange({
                  ...editForm,
                  quantity: parseInt(e.target.value) || 0,
                })
              }
              placeholder="Dami"
              className={cn(
                theme === "dark"
                  ? "border-slate-600 bg-slate-700 text-white placeholder:text-slate-400"
                  : "border-gray-300 bg-white text-gray-900 placeholder:text-gray-500",
              )}
            />
          </div>
          <div>
            <Label
              htmlFor="edit-price"
              className={cn(theme === "dark" ? "text-slate-300" : "text-gray-700")}
            >
              Presyo
            </Label>
            <Input
              id="edit-price"
              type="number"
              step="0.01"
              value={editForm.price}
              onChange={(e) =>
                onFormChange({ ...editForm, price: parseFloat(e.target.value) || 0 })
              }
              placeholder="Presyo"
              className={cn(
                theme === "dark"
                  ? "border-slate-600 bg-slate-700 text-white placeholder:text-slate-400"
                  : "border-gray-300 bg-white text-gray-900 placeholder:text-gray-500",
              )}
            />
          </div>
          <div className="flex gap-2 pt-4">
            <Button
              onClick={onSave}
              className={cn(
                "flex-1 text-white",
                theme === "dark"
                  ? "bg-purple-600 hover:bg-purple-700"
                  : "bg-purple-500 hover:bg-purple-600",
              )}
            >
              I-save
            </Button>
            <Button
              onClick={handleCancel}
              variant="outline"
              className={cn(
                "flex-1",
                theme === "dark"
                  ? "border-slate-600 bg-slate-700/50 text-slate-300 hover:bg-slate-600/70"
                  : "border-gray-300 bg-gray-50 text-gray-700 hover:bg-gray-100",
              )}
            >
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
