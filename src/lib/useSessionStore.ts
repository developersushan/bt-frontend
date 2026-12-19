import { create } from "zustand";
import {
  getSessionEndReason,
  type SessionEndReason,
} from "@/lib/action-result";

interface SessionState {
  /** Why the backend rejected the current session, or null. */
  endedReason: SessionEndReason | null;
  reportSessionEnded: (reason: SessionEndReason) => void;
  clearSessionEnded: () => void;
}

export const useSessionStore = create<SessionState>((set, get) => ({
  endedReason: null,
  reportSessionEnded: (reason) => {
    // "disabled" is more specific than "expired"; never downgrade it.
    if (get().endedReason === "disabled") return;
    set({ endedReason: reason });
  },
  clearSessionEnded: () => set({ endedReason: null }),
}));

/**
 * Reports a rejected session if `value` is a failed action result or an
 * AppError with a backend code of `unauthenticated` / `account_disabled`.
 */
export const reportIfSessionEnded = (value: unknown) => {
  if (typeof window === "undefined") return;

  const reason = getSessionEndReason(value);
  if (reason) {
    useSessionStore.getState().reportSessionEnded(reason);
  }
};
