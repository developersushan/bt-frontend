/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import { HiOutlinePlus } from "react-icons/hi";

import {
  allPaymentCards,
  createPaymentCard,
  updatePaymentCard,
  deletePaymentCard,
  PaymentCardPayload,
} from "@/services/admin/paymentcard.service";
import { unwrapActionResult } from "@/lib/action-result";
import { toast } from "sonner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import LoadingState from "@/components/shared/Loading";
import { EWalletType, PaymentCard } from "../PaymentCard";
import PaymentCardDialog from "./PaymentCardDialog";
import DeletePaymentCardDialog from "./DeletePaymentCardDialog";

interface CardItem {
  id?: number;
  type: EWalletType;
  title: string;
  number: string;
}

function PaymentSystem() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<CardItem | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<CardItem | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const queryClient = useQueryClient();

  // 1. GET
  const { data: paymentCards, isLoading } = useQuery({
    queryKey: ["get-payment-system"],
    queryFn: async () => unwrapActionResult(await allPaymentCards()),
    staleTime: 0,
  });

  const cards: CardItem[] =
    (paymentCards as { data?: CardItem[] } | undefined)?.data ?? [];

  // 2. CREATE
  const { mutateAsync: createMutate, isPending: isCreating } = useMutation({
    mutationKey: ["payment-create"],
    mutationFn: async (payload: PaymentCardPayload) =>
      unwrapActionResult(await createPaymentCard(payload)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["get-payment-system"] });
    },
  });

  // 3. UPDATE
  const { mutateAsync: updateMutate, isPending: isUpdating } = useMutation({
    mutationKey: ["payment-update"],
    mutationFn: async ({
      id,
      payload,
    }: {
      id: number;
      payload: PaymentCardPayload;
    }) => unwrapActionResult(await updatePaymentCard(id, payload)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["get-payment-system"] });
    },
  });

  // 4. DELETE
  const { mutateAsync: deleteMutate, isPending: isDeleting } = useMutation({
    mutationKey: ["payment-delete"],
    mutationFn: async (id: number) =>
      unwrapActionResult(await deletePaymentCard(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["get-payment-system"] });
      toast.success("Card deleted");
      cancelDelete();
    },
    onError: (err: any) => {
      toast.error(err?.message || "Failed to delete card");
    },
  });

  const isSaving = isCreating || isUpdating;

  // 5. Save handler
  const handleSave = async (payload: PaymentCardPayload) => {
    const toastId = toast.loading("Saving card...");
    try {
      if (editingCard?.id) {
        await updateMutate({ id: editingCard.id, payload });
        toast.success("Card updated successfully!", { id: toastId });
      } else {
        await createMutate(payload);
        toast.success("Card created successfully!", { id: toastId });
      }
      closeModal();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.body?.message ||
          err?.message ||
          "An error occurred while saving card",
        { id: toastId },
      );
    }
  };

  // 6. Handlers
  const handleEdit = (card: CardItem) => {
    setEditingCard(card);
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    setEditingCard(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingCard(null);
  };

  const handleDeleteClick = (card: CardItem) => {
    setDeleteTarget(card);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget?.id) return;
    await deleteMutate(deleteTarget.id);
  };

  const cancelDelete = () => {
    setIsDeleteOpen(false);
    setDeleteTarget(null);
  };

  if (isLoading) return <LoadingState />;

  return (
    <div className="min-h-screen bg-[#0B1120] p-6">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">Payment Cards</h1>
          <button
            onClick={handleAddNew}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-yellow-500 text-black hover:bg-yellow-600 transition-colors shadow-lg"
            title="Add New Card"
          >
            <HiOutlinePlus className="h-6 w-6 font-bold" />
          </button>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => (
            <PaymentCard
              key={card.id}
              type={card.type}
              title={card.title}
              number={card.number}
              onEdit={() => handleEdit(card)}
              onDelete={() => handleDeleteClick(card)}
            />
          ))}
        </div>

        {/* Empty State */}
        {cards.length === 0 && (
          <div className="text-center py-12 text-gray-500 border border-dashed border-gray-800 rounded-lg">
            No payment cards added yet. Click the + button to add one.
          </div>
        )}
      </div>

      {/* Add/Edit Dialog */}
      <PaymentCardDialog
        open={isModalOpen}
        onClose={closeModal}
        editingCard={editingCard}
        isSaving={isSaving}
        onSubmit={handleSave}
      />

      {/* Delete Confirm Dialog */}
      <DeletePaymentCardDialog
        open={isDeleteOpen}
        onClose={cancelDelete}
        deleteTarget={deleteTarget}
        isDeleting={isDeleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

export default PaymentSystem;
