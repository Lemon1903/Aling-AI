"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { doc, updateDoc } from "firebase/firestore";
import type { ReactNode } from "react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod/v4";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { db } from "@/lib/firebase";
import type { Item } from "@/types/global";

interface EditItemDialogProps {
  item: Item;
  children: ReactNode;
}

const editSchema = z.object({
  name: z.string().min(2).max(100),
  quantity: z.coerce.number().min(0),
  buyingPrice: z.coerce.number().min(0),
  sellingPrice: z.coerce.number().min(0),
});

export default function EditItemDialog({ item, children }: EditItemDialogProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm({
    resolver: zodResolver(editSchema),
    defaultValues: {
      name: item.name,
      quantity: item.quantity,
      buyingPrice: item.buyingPrice,
      sellingPrice: item.sellingPrice,
    },
  });

  async function handleSubmit(values: z.infer<typeof editSchema>) {
    try {
      setIsLoading(true);
      const itemRef = doc(db, "items", item.id!);
      await updateDoc(itemRef, {
        name: values.name,
        quantity: values.quantity,
        buyingPrice: values.buyingPrice,
        sellingPrice: values.sellingPrice,
      });

      // Close the dialog after successful save
      setOpen(false);

      // Reset form to new values
      form.reset({
        name: values.name,
        quantity: values.quantity,
        buyingPrice: values.buyingPrice,
        sellingPrice: values.sellingPrice,
      });
    } catch (error) {
      console.error("Error updating item:", error);
      // Optionally show an error message to the user
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(newOpen) => {
        setOpen(newOpen);
        // Reset form when dialog opens
        if (newOpen) {
          form.reset({
            name: item.name,
            quantity: item.quantity,
            buyingPrice: item.buyingPrice,
            sellingPrice: item.sellingPrice,
          });
        }
      }}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-gray-900 dark:text-white">I-edit ang Produkto</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pangalan ng Produkto</FormLabel>
                  <FormControl>
                    <Input placeholder="Pangalan ng produkto" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="quantity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Dami</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="Dami"
                      {...field}
                      value={field.value?.toString() ?? ""}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="buyingPrice"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Presyo ng pagbili</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="Presyo"
                      {...field}
                      value={field.value?.toString() ?? ""}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="sellingPrice"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Presyo ng pagbenta</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="Presyo"
                      {...field}
                      value={field.value?.toString() ?? ""}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex gap-2 pt-4">
              <Button
                type="submit"
                disabled={isLoading}
                className="flex-1 bg-purple-500 text-white hover:bg-purple-600 dark:bg-purple-600 dark:hover:bg-purple-700"
              >
                {isLoading ? "Nagi-save..." : "I-save"}
              </Button>
              <DialogClose asChild>
                <Button
                  variant="outline"
                  type="button"
                  className="flex-1 border-gray-300 bg-gray-50 text-gray-700 hover:bg-gray-100 dark:border-slate-600 dark:bg-slate-700/50 dark:text-slate-300 dark:hover:bg-slate-600/70"
                >
                  Cancel
                </Button>
              </DialogClose>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
