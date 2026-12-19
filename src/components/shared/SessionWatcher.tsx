"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { clearSessionAction } from "@/services/auth.service";
import { useModalStore, useProfileStore } from "@/lib/useModalStore";
import { useSessionStore } from "@/lib/useSessionStore";
import type { SessionEndReason } from "@/lib/action-result";

/** Query keys that hold public data and can survive a logout. */
const PUBLIC_QUERY_KEYS = new Set(["games", "banners", "category"]);

export const SESSION_END_MESSAGES: Record<SessionEndReason, string> = {
  expired: "Your session has ended. Please log in again.",
  disabled: "Your account has been disabled. Please contact support.",
};

/**
 * Runs once when the backend rejects the session (token expired, revoked by
 * a login on another device or a password change, invalid, or the account
 * was disabled): clears the cookie and private cached data, tells the user
 * why, and asks them to log in again.
 */
export function SessionWatcher() {
  const endedReason = useSessionStore((state) => state.endedReason);
  const clearSessionEnded = useSessionStore((state) => state.clearSessionEnded);
  const setActiveModal = useModalStore((state) => state.setActiveModal);
  const setProfileModalOpen = useProfileStore(
    (state) => state.setProfileModalOpen,
  );
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const handlingRef = useRef(false);

  useEffect(() => {
    if (!endedReason || handlingRef.current) return;
    handlingRef.current = true;

    const handle = async () => {
      try {
        await clearSessionAction();
      } catch {
        // The server already deletes the cookie when it can.
      }

      queryClient.removeQueries({
        predicate: (query) =>
          !PUBLIC_QUERY_KEYS.has(String(query.queryKey[0])),
      });

      // The Personal Center shows private data: close it.
      setProfileModalOpen(false);

      toast.error(SESSION_END_MESSAGES[endedReason], {
        id: "session-ended",
      });

      if (pathname.startsWith("/admin")) {
        router.replace("/?auth=login");
      } else {
        setActiveModal("login");
        router.refresh();
      }

      clearSessionEnded();
      handlingRef.current = false;
    };

    void handle();
  }, [
    endedReason,
    clearSessionEnded,
    pathname,
    queryClient,
    router,
    setActiveModal,
    setProfileModalOpen,
  ]);

  return null;
}

/**
 * Rendered by a Server Component that found a rejected token while
 * rendering (cookies cannot be changed during a render).
 */
export function SessionEndedNotice({ reason }: { reason: SessionEndReason }) {
  const reportSessionEnded = useSessionStore(
    (state) => state.reportSessionEnded,
  );

  useEffect(() => {
    reportSessionEnded(reason);
  }, [reason, reportSessionEnded]);

  return null;
}
