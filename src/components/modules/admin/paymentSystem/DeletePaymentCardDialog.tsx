"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CardItem } from "./PaymentCardDialog";

interface DeletePaymentCardDialogProps {
  open: boolean;
  onClose: () => void;
  deleteTarget: CardItem | null;
  isDeleting: boolean;
  onConfirm: () => Promise<void> | void;
}

export default function DeletePaymentCardDialog({
  open,
  onClose,
  deleteTarget,
  isDeleting,
  onConfirm,
}: DeletePaymentCardDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen && !isDeleting) onClose();
      }}
    >
      <DialogContent className="bg-[#111827] pt-4 px-4 border-gray-800 text-white max-w-105">
        <DialogHeader>
          <DialogTitle>Delete Payment Card</DialogTitle>
          <DialogDescription className="text-gray-400">
            Are you sure you want to delete this card? This action cannot be
            undone.
          </DialogDescription>
        </DialogHeader>

        {deleteTarget && (
          <div className="rounded-lg border border-gray-700 bg-[#1F2937] p-3 text-sm space-y-1">
            <p className="text-gray-300">
              <span className="text-gray-500">Type:</span>{" "}
              <span className="font-medium capitalize">
                {deleteTarget.type}
              </span>
            </p>
            <p className="text-gray-300">
              <span className="text-gray-500">Title:</span>{" "}
              <span className="font-medium">{deleteTarget.title}</span>
            </p>
            <p className="text-gray-300">
              <span className="text-gray-500">Number:</span>{" "}
              <span className="font-medium">{deleteTarget.number}</span>
            </p>
          </div>
        )}

        <DialogFooter className="pt-2 bg-[#1F2937] border-t border-gray-800 flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isDeleting}
            className="border-gray-600 bg-transparent text-gray-300 hover:bg-gray-800 hover:text-white"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="bg-red-600 hover:bg-red-700 text-white font-semibold"
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}