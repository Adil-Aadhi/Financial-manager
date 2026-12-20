import { BACKGROUND_LOCK_MS } from "@/lib/appLock/policy";
import { LOCK_OWNERS_KEY, LOCK_SESSION_KEY } from "@/lib/appLock/store";

/** Pages that are never locked. Opening one ends the tab's unlock, so a new sign-in starts locked. */
export const APP_LOCK_FREE_PATHS = ["/login", "/register", "/forgot-password"];

/**
 * Runs inline in <head> before first paint, so cached financial HTML never shows while locked.
 * If any owner on this device uses App Lock and this tab has no unlock from the last 30 seconds,
 * it sets html[data-app-lock="locked"]; CSS then hides everything except the lock layer. The
 * gate (or AppLockPrepaintRelease on pages without a gate) makes the final decision after
 * hydration. Unreadable storage fails closed. Same rule as isSessionValid in policy.ts.
 */
export const appLockPrepaintScript = `(function(){var d=document.documentElement,p=location.pathname;if(${JSON.stringify(
  APP_LOCK_FREE_PATHS
)}.indexOf(p)>=0){try{sessionStorage.removeItem("${LOCK_SESSION_KEY}")}catch(e){}return}try{var o=JSON.parse(localStorage.getItem("${LOCK_OWNERS_KEY}")||"[]");if(!Array.isArray(o)||!o.length)return;var s=JSON.parse(sessionStorage.getItem("${LOCK_SESSION_KEY}")||"null"),ok=false;if(s&&o.indexOf(s.ownerId)>=0){var r=typeof s.hiddenAt==="number"?s.hiddenAt:s.lastActiveAt,e=Date.now()-r;ok=typeof r==="number"&&e>=0&&e<${BACKGROUND_LOCK_MS}}if(!ok)d.setAttribute("data-app-lock","locked")}catch(e){d.setAttribute("data-app-lock","locked")}})()`;
