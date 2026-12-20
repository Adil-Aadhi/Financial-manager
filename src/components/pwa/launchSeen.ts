/**
 * The launch splash plays once per app launch (a browsing session), including when that first
 * launch happens offline. Later full document loads in the same session (offline navigation
 * fallbacks, returning to Home) must not replay it. sessionStorage is cleared when the PWA is
 * closed, so a real cold launch animates again.
 */
export const LAUNCH_SEEN_KEY = "at:launch-seen";

/**
 * Runs before first paint: hides the server-rendered splash if it was already shown. Otherwise, in
 * an iOS Home Screen app (navigator.standalone), marks the launch as following the static startup
 * image, so the splash starts from that image's frame instead of animating in from nothing.
 */
export const launchSeenScript = `try{var d=document.documentElement;if(sessionStorage.getItem("${LAUNCH_SEEN_KEY}")==="1")d.setAttribute("data-launch-seen","1");else if(navigator.standalone===true)d.setAttribute("data-launch-handoff","1")}catch(e){}`;

export function hasSeenLaunch(): boolean {
  try {
    return sessionStorage.getItem(LAUNCH_SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

export function markLaunchSeen() {
  try {
    sessionStorage.setItem(LAUNCH_SEEN_KEY, "1");
  } catch {
    // Storage can be blocked; the splash then behaves as before.
  }
}
