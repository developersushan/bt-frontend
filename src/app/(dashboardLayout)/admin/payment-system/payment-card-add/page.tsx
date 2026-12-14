// app/payment-card/page.tsx
"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { HiOutlinePlus } from "react-icons/hi";
import {
  EWalletType,
  PaymentCard,
} from "@/components/modules/admin/PaymentCard";
import {
  allPaymentCards,
  createPaymentCard,
  updatePaymentCard,
  deletePaymentCard,
} from "@/services/admin/paymentcard.service";

interface CardItem {
  id?: number;
  type: EWalletType;
  title: string;
  number: string;
}

export default function Page() {
  const [cards, setCards] = useState<CardItem[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<CardItem | null>(null);

  // Form State
  const [formData, setFormData] = useState<CardItem>({
    type: "bkash",
    title: "",
    number: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  // ১. ডাটা লোড করা
  const fetchCards = async () => {
    try {
      const res = await allPaymentCards();
      console.log("test data", res);
      setCards(res?.data || []);
    } catch (error) {
      console.error("Error fetching cards:", error);
    }
  };

  useEffect(() => {
    fetchCards();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("FORM DATA BEFORE SUBMIT:", formData);
    setIsLoading(true);
    try {
      const payload = {
        type: formData.type,
        title: formData.title,
        number: formData.number,
      };
      console.log("Saving card with payload:", payload);

      if (editingCard && editingCard.id) {
        await updatePaymentCard(editingCard.id, payload);
      } else {
        await createPaymentCard(payload);
      }

      await fetchCards();
      closeModal();
    } catch (error) {
      console.error("Error saving card:", error);
      alert("Failed to save card. Check validation or permissions.");
    } finally {
      setIsLoading(false);
    }
  };

  // 3. card delete
  const handleDelete = async (id?: number) => {
    if (!id) return;
    if (!confirm("Are you sure you want to delete this card?")) return;
    try {
      await deletePaymentCard(id);
      setCards((prev) => prev.filter((c) => c.id !== id));
    } catch (error) {
      console.error("Error deleting card:", error);
    }
  };

  // 4. edit mode open
  const handleEdit = (card: CardItem) => {
    setEditingCard(card);
    setFormData({
      type: card.type,
      title: card.title,
      number: card.number,
    });
    setIsModalOpen(true);
  };

  // 5. new card mode open
  const handleAddNew = () => {
    setEditingCard(null);
    setFormData({ type: "bkash", title: "", number: "" });
    setIsModalOpen(true);
  };

  // 6.modal close or reset
  const closeModal = () => {
    setIsModalOpen(false);
    setEditingCard(null);
    setFormData({ type: "bkash", title: "", number: "" });
  };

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
              onDelete={() => handleDelete(card.id)}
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

      {/* Add/Edit Modal */}
      <Dialog open={isModalOpen} onOpenChange={closeModal}>
        <DialogContent className="bg-[#111827] border-gray-800 pt-4 px-4 text-white max-w-[500px]">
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

          <form onSubmit={handleSave} className="space-y-4 py-4">
            {/* Type Select - এডিট মোডে ডিজেবল থাকবে */}
            <div className="space-y-2">
              <label className="text-sm text-gray-400">Payment Type</label>
              <Select
                value={formData.type}
                disabled={!!editingCard}
                onValueChange={(val: EWalletType) =>
                  setFormData({ ...formData, type: val })
                }
              >
                <SelectTrigger className="bg-[#1F2937] border-gray-700 text-white disabled:opacity-50">
                  <SelectValue placeholder="Select Type" />
                </SelectTrigger>
                <SelectContent className="bg-[#1F2937] border-gray-700 text-white">
                  <SelectItem value="bkash">bKash</SelectItem>
                  <SelectItem value="nagad">Nagad</SelectItem>
                  <SelectItem value="rocket">Rocket</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Title Input */}
            <div className="space-y-2">
              <label className="text-sm text-gray-400">Title</label>
              <Input
                required
                placeholder="e.g., bKash Personal"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                className="bg-[#1F2937] border-gray-700 text-white"
              />
            </div>

            {/* Number Input */}
            <div className="space-y-2">
              <label className="text-sm text-gray-400">Number</label>
              <Input
                required
                placeholder="01712345678"
                value={formData.number}
                onChange={(e) =>
                  setFormData({ ...formData, number: e.target.value })
                }
                className="bg-[#1F2937] border-gray-700 text-white"
              />
            </div>

            <DialogFooter className="pt-4 ">
              <Button
                type="button"
                variant="outline"
                onClick={closeModal}
                className="border-gray-700 text-gray-300 hover:bg-gray-800"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isLoading}
                className="bg-yellow-500 hover:bg-yellow-600 text-black font-semibold"
              >
                {isLoading
                  ? "Saving..."
                  : editingCard
                    ? "Update Card"
                    : "Save Card"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
