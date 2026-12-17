"use client";

import React, { useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useForm } from "@tanstack/react-form";
import { EWalletType } from "@/components/modules/admin/PaymentCard";
import AppField from "@/components/shared/form/AppField";
import { PaymentCardPayload } from "@/services/admin/paymentcard.service";
import { AppSelect } from "@/components/shared/form/AppSelect.tsx";

export interface CardItem {
  id?: number;
  type: EWalletType;
  title: string;
  number: string;
}

interface PaymentCardDialogProps {
  open: boolean;
  onClose: () => void;
  editingCard: CardItem | null;
  isSaving: boolean;
  onSubmit: (payload: PaymentCardPayload) => Promise<void> | void;
}

const PAYMENT_TYPE_OPTIONS = [
  { label: "bKash", value: "bkash" },
  { label: "Nagad", value: "nagad" },
  { label: "Rocket", value: "rocket" },
];

export default function PaymentCardDialog({
  open,
  onClose,
  editingCard,
  isSaving,
  onSubmit,
}: PaymentCardDialogProps) {
  const form = useForm({
    defaultValues: {
      type: "" as EWalletType | "",
      title: "",
      number: "",
    },
    onSubmit: async ({ value }) => {
      await onSubmit({
        type: value.type as EWalletType,
        title: value.title,
        number: value.number,
      });
    },
  });

  // Reset form when editingCard changes or modal opens
  useEffect(() => {
    if (open && editingCard) {
      form.reset({
        type: editingCard.type,
        title: editingCard.title,
        number: editingCard.number,
      });
    } else if (open && !editingCard) {
      form.reset({ type: "", title: "", number: "" });
    }
  }, [open, editingCard, form]);

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
      <DialogContent className="bg-[#111827] border-gray-800 pt-4 px-4 text-white max-w-125">
        <DialogHeader>
          <DialogTitle>
            {editingCard ? "Edit Payment Card" : "Add New Payment Card"}
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            {editingCard
              ? "Update the payment details."
              : "Enter the payment details below."}
          </DialogDescription>
        </DialogHeader>

        <form
          method="POST"
          action="#"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            void form.handleSubmit();
          }}
          className="space-y-4 py-4"
        >
          <form.Field name="type">
            {(field) => (
              <AppSelect
                field={field}
                label="Payment Type"
                options={PAYMENT_TYPE_OPTIONS}
                placeholder="Select Type"
              />
            )}
          </form.Field>

          <form.Field name="title">
            {(field) => (
              <AppField
                label="Title"
                field={field}
                type="text"
                placeholder="e.g., bKash Personal"
              />
            )}
          </form.Field>

          <form.Field name="number">
            {(field) => (
              <AppField
                label="Number"
                field={field}
                type="text"
                placeholder="01712345678"
              />
            )}
          </form.Field>

          <DialogFooter className="pt-4 bg-[#1F2937] border-t border-gray-800 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="border-gray-600 bg-transparent text-gray-300 hover:bg-gray-800 hover:text-white"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSaving}
              className="bg-yellow-500 hover:bg-yellow-600 text-black font-semibold"
            >
              {isSaving
                ? "Saving..."
                : editingCard
                  ? "Update Card"
                  : "Save Card"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}