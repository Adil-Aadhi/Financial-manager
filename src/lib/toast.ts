import { toast } from "sonner";

/** One success toast for every save, edit and delete. `queued`: saved on this device only, syncs later. */
export function toastSaved(message: string, queued = false) {
  if (queued) toast.info(message, { description: "Saved on this device. It will sync when you're online." });
  else toast.success(message);
}

const SIGNED_OUT_KEY = "at:signed-out-toast";

/** Signing out reloads the whole page, which would drop a toast, so the login page shows it instead. */
export function toastSignedOutAfterReload(message: string) {
  try {
    sessionStorage.setItem(SIGNED_OUT_KEY, message);
  } catch {
    // Storage can be blocked; signing out still works, just without the toast.
  }
}

/** Shows that message once, and only if the user really ended up on the login page. */
export function showSignedOutToast() {
  try {
    const message = sessionStorage.getItem(SIGNED_OUT_KEY);
    if (message === null) return;
    sessionStorage.removeItem(SIGNED_OUT_KEY);
    if (window.location.pathname === "/login") toastSaved(message);
  } catch {
    // Storage can be blocked.
  }
}
