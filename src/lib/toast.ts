import { toast } from "sonner";

/** One success toast for every save, edit and delete. `queued`: saved on this device only, syncs later. */
export function toastSaved(message: string, queued = false) {
  if (queued) toast.info(message, { description: "Saved on this device. It will sync when you're online." });
  else toast.success(message);
}
