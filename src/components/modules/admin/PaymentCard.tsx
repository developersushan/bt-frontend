// components/PaymentCard.tsx
import React from "react";

export type EWalletType = "bkash" | "nagad" | "rocket";

export interface PaymentCardProps {
  type: EWalletType;
  title: string;
  number: string;
  onEdit?: () => void;
  onDelete?: () => void;
}

const THEME: Record<
  EWalletType,
  { badge: string; label: string; border: string; bg: string }
> = {
  bkash: {
    badge: "bg-pink-500/20 text-pink-400 border-pink-500/30",
    label: "bK",
    border: "border-pink-500/30 hover:border-pink-500/60",
    bg: "bg-[#1F2937]",
  },
  nagad: {
    badge: "bg-orange-500/20 text-orange-400 border-orange-500/30",
    label: "NG",
    border: "border-orange-500/30 hover:border-orange-500/60",
    bg: "bg-[#1F2937]",
  },
  rocket: {
    badge: "bg-purple-500/20 text-purple-400 border-purple-500/30",
    label: "RK",
    border: "border-purple-500/30 hover:border-purple-500/60",
    bg: "bg-[#1F2937]",
  },
};

export const PaymentCard: React.FC<PaymentCardProps> = ({
  type,
  title,
  number,
  onEdit,
  onDelete,
}) => {
  const theme = THEME[type];

  return (
    <div
      className={`rounded-xl border p-4 transition-all ${theme.bg} ${theme.border}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span
            className={`flex h-10 w-10 items-center justify-center rounded-lg border text-sm font-bold ${theme.badge}`}
          >
            {theme.label}
          </span>
          <div>
            <p className="text-sm font-semibold text-white">{title}</p>
            <p className="text-xs text-gray-400">
              {number || "No number added"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              className="rounded-md border border-gray-700 px-2 py-1 text-xs text-gray-300 hover:bg-gray-700"
            >
              Edit
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="rounded-md border border-red-500/30 px-2 py-1 text-xs text-red-400 hover:bg-red-500/20"
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
