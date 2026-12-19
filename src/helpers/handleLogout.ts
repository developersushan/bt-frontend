import { logoutAction } from "@/services/auth.service";
import { toast } from "sonner";

export const handleLogout = async (event?: { preventDefault: () => void }) => {
  // Also used as a form onSubmit handler: stop the native submit so the
  // page does not navigate away before the cookie is cleared.
  event?.preventDefault();

  const toastId = toast.loading("Logging out...");
  try {
    const result = await logoutAction();
    // The cookie is always deleted on this device, even if the backend
    // could not be reached, so the user is signed out either way.
    if (result.ok) {
      toast.success(result.message || "Logged out successfully", { id: toastId });
    } else {
      toast.warning(result.message, { id: toastId });
    }
    window.location.reload();
  } catch {
    toast.error("Logout failed. Try again!", { id: toastId });
  }
};
