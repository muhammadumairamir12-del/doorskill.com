/* ═══════════════════════════════════════════════════════════════════
   DOORSKILL — PURE AUTHENTICATION LOGIC & SEAMS
   Environment-agnostic helpers (works in Browser ES modules and Node).
   ═══════════════════════════════════════════════════════════════════ */

export const SESSION_KEYS = ["uid", "role", "name", "photo", "status", "email"];

export const ERROR_MESSAGES = {
  "auth/invalid-email": "That email address doesn’t look valid. Please check it.",
  "auth/user-disabled": "This account has been disabled. Please contact support.",
  "auth/user-not-found": "No DoorSkill account was found for that email.",
  "auth/wrong-password": "Incorrect email or password. Please try again.",
  "auth/invalid-credential": "Incorrect email or password. Please try again.",
  "auth/invalid-login-credentials": "Incorrect email or password. Please try again.",
  "auth/email-already-in-use": "An account with this email already exists. Try signing in instead.",
  "auth/weak-password": "That password is too weak. Use at least 8 characters with letters and numbers.",
  "auth/too-many-requests": "Too many attempts. Please wait a few minutes and try again.",
  "auth/network-request-failed": "Network error. Check your connection and try again.",
  "auth/popup-blocked": "Your browser blocked the Google sign-in window. Please allow popups or try again.",
  "auth/popup-closed-by-user": "Google sign-in was cancelled.",
  "auth/cancelled-popup-request": "Google sign-in was cancelled.",
  "auth/operation-not-allowed": "This sign-in method isn’t enabled yet. Please contact support.",
  "auth/account-exists-with-different-credential": "An account already exists with this email using a different sign-in method.",
  "auth/requires-recent-login": "Please sign in again to continue.",
  "auth/unauthorized-domain": "This domain isn’t authorized for sign-in yet. Add it in Firebase Console → Authentication → Settings → Authorized domains.",
  "auth/operation-not-supported-in-this-environment": "Sign-in requires an http:// or https:// URL (not file://). Please run a local server or open the hosted site.",
  "permission-denied": "Signed in, but profile sync was blocked by Firestore rules."
};

export function friendlyAuthError(error) {
  if (!error) return "Something went wrong. Please try again.";
  const code = error.code || "";
  if (ERROR_MESSAGES[code]) return ERROR_MESSAGES[code];
  if (code.startsWith("auth/")) return "Sign-in failed. Please try again.";
  return error.message || "Something went wrong. Please try again.";
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || "").trim());
}

export function checkPassword(password) {
  const value = String(password || "");
  if (value.length < 8) return "Password must be at least 8 characters.";
  if (!/[a-z]/.test(value)) return "Password must include a lowercase letter.";
  if (!/[A-Z]/.test(value)) return "Password must include an uppercase letter.";
  if (!/[0-9]/.test(value)) return "Password must include a number.";
  return "";
}

export function getSafeRedirect(loc = typeof window !== "undefined" ? window.location : null) {
  if (!loc) return "";
  const params = new URLSearchParams(loc.search || "");
  const raw = params.get("redirect") || params.get("next");
  if (!raw) return "";
  try {
    const url = new URL(raw, loc.href);
    if (!["http:", "https:", "file:"].includes(url.protocol)) return "";
    if (url.origin !== loc.origin) return "";
    return url.pathname + url.search + url.hash;
  } catch {
    return "";
  }
}

export function basePath(pathname = typeof window !== "undefined" ? window.location.pathname : "") {
  const p = String(pathname || "");
  if (p.includes("/auth/") || p.includes("/dashboard/") || p.includes("/pages/")) {
    return "../";
  }
  return "";
}

export function dashboardPath(role, pathname) {
  const base = basePath(pathname);
  if (role === "admin") return base + "admin.html";
  if (role === "teacher") return base + "dashboard/teacher.html";
  return base + "dashboard/student.html";
}

export function clearSession(storage = typeof localStorage !== "undefined" ? localStorage : null) {
  if (!storage) return;
  SESSION_KEYS.forEach(key => storage.removeItem("ds_" + key));
}

export function writeSession(user, profile, role, teacherStatus, storage = typeof localStorage !== "undefined" ? localStorage : null) {
  if (!storage) return;
  storage.setItem("ds_uid", user.uid);
  storage.setItem("ds_role", role);
  storage.setItem("ds_name", profile.fullName || user.displayName || "");
  storage.setItem("ds_email", user.email || profile.email || "");
  storage.setItem("ds_photo", user.photoURL || profile.photoURL || "");
  if (role === "teacher") storage.setItem("ds_status", teacherStatus || "pending");
}

/**
 * Pure orchestrator for post-authentication session finalization.
 * Dependencies are injected so it can be unit-tested without Firebase SDK.
 */
export async function finalizeAuthWithDeps(user, extra = {}, deps = {}) {
  const {
    ensureUserProfile,
    readRole,
    ensureStudentRecord,
    signOutFn,
    storage,
    loc
  } = deps;

  const profile = await ensureUserProfile(user, extra);
  const { role, teacherStatus } = await readRole(user);

  const accountStatus = String(profile?.accountStatus || "active").toLowerCase();
  if (teacherStatus === "banned" || accountStatus === "banned" || accountStatus === "disabled") {
    if (signOutFn) await signOutFn();
    clearSession(storage);
    const err = new Error("This account has been disabled. Please contact support.");
    err.code = "doorskill/account-banned";
    throw err;
  }

  writeSession(user, profile, role, teacherStatus, storage);
  if (role === "student" && ensureStudentRecord) {
    await ensureStudentRecord(user, profile);
  }
  const target = getSafeRedirect(loc) || dashboardPath(role, loc?.pathname);
  return { profile, role, teacherStatus, target };
}
