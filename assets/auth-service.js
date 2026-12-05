/* ═══════════════════════════════════════════════════════════════════
   DOORSKILL — AUTHENTICATION SERVICE
   Email/password + Google sign-in, session handling and user profiles.
   ═══════════════════════════════════════════════════════════════════ */
import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
  getAuth,
  setPersistence,
  browserLocalPersistence,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  sendPasswordResetEmail,
  signOut
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const cfg = typeof window !== "undefined" ? window.DS_FIREBASE_CONFIG : null;
if (!cfg) {
  throw new Error("Firebase config missing. Load assets/firebase-config.js before app modules.");
}

export const app = getApps().length ? getApp() : initializeApp(cfg);
export const auth = getAuth(app);
export const db = getFirestore(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

setPersistence(auth, browserLocalPersistence).catch(() => {});

const SESSION_KEYS = ["uid", "role", "name", "photo", "status", "email"];

export function clearSession() {
  SESSION_KEYS.forEach(key => localStorage.removeItem("ds_" + key));
}

/* ── Friendly error messages ─────────────────────────────────────── */
const ERROR_MESSAGES = {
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
  "auth/unauthorized-domain": "This domain isn’t authorized for sign-in yet. Please contact support."
};

export function friendlyAuthError(error) {
  if (!error) return "Something went wrong. Please try again.";
  const code = error.code || "";
  if (ERROR_MESSAGES[code]) return ERROR_MESSAGES[code];
  if (code.startsWith("auth/")) return "Sign-in failed. Please try again.";
  return error.message || "Something went wrong. Please try again.";
}

/* ── Validation ──────────────────────────────────────────────────── */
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

/* ── Redirect helpers ────────────────────────────────────────────── */
export function getSafeRedirect() {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get("redirect") || params.get("next");
  if (!raw) return "";
  try {
    const url = new URL(raw, window.location.href);
    if (!["http:", "https:", "file:"].includes(url.protocol)) return "";
    if (url.origin !== window.location.origin) return "";
    return url.pathname + url.search + url.hash;
  } catch {
    return "";
  }
}

function basePath() {
  return window.location.pathname.includes("/auth/") ? "../" : "";
}

export function dashboardPath(role) {
  const base = basePath();
  if (role === "admin") return base + "admin.html";
  if (role === "teacher") return base + "dashboard/teacher.html";
  return base + "dashboard/student.html";
}

/* ── User profile ────────────────────────────────────────────────── */
export async function ensureUserProfile(user, extra = {}) {
  if (!user) throw new Error("No authenticated user.");
  const userRef = doc(db, "users", user.uid);
  const snap = await getDoc(userRef);
  const email = user.email || "";
  const fullName =
    (extra.fullName && String(extra.fullName).trim()) ||
    snap.data()?.fullName ||
    user.displayName ||
    (email ? email.split("@")[0] : "DoorSkill Learner");
  const photoURL = user.photoURL || snap.data()?.photoURL || "";

  if (!snap.exists()) {
    const profile = {
      uid: user.uid,
      fullName,
      email,
      photoURL,
      role: "student",
      createdAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
      accountStatus: "active"
    };
    await setDoc(userRef, profile);
    return { ...profile, fullName, email, photoURL };
  }

  const existing = snap.data() || {};
  const updates = {};
  if (!existing.uid) updates.uid = user.uid;
  if (!existing.role) updates.role = "student";
  if (!existing.fullName && fullName) updates.fullName = fullName;
  if (!existing.email && email) updates.email = email;
  if (!existing.photoURL && photoURL) updates.photoURL = photoURL;
  if (!existing.accountStatus) updates.accountStatus = "active";
  updates.lastLoginAt = serverTimestamp();
  await updateDoc(userRef, updates);

  return { ...existing, ...updates, fullName: existing.fullName || fullName, email: existing.email || email };
}

async function readRole(user) {
  let userData = {};
  let isAdmin = false;
  let teacherStatus = null;

  try {
    const userSnap = await getDoc(doc(db, "users", user.uid));
    if (userSnap.exists()) userData = userSnap.data();
  } catch {}

  try {
    const adminSnap = await getDoc(doc(db, "admins", user.uid));
    isAdmin = adminSnap.exists();
  } catch {}

  try {
    const teacherSnap = await getDoc(doc(db, "teachers", user.uid));
    if (teacherSnap.exists()) teacherStatus = teacherSnap.data().status || "pending";
  } catch {}

  let role = "student";
  if (isAdmin || userData.role === "admin") role = "admin";
  else if (teacherStatus) role = "teacher";

  return { role, teacherStatus, userData };
}

/* The existing dashboards read this document for XP, badges and enrollments.
   Create it once for new students without touching existing records. */
async function ensureStudentRecord(user, profile) {
  try {
    const ref = doc(db, "students", user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) return;
    await setDoc(ref, {
      uid: user.uid,
      fullName: profile.fullName || user.displayName || "",
      email: user.email || profile.email || "",
      photoURL: user.photoURL || profile.photoURL || "",
      role: "student",
      totalPoints: 0,
      xp: 0,
      level: 1,
      enrolledSkills: [],
      badges: [],
      bio: "",
      createdAt: serverTimestamp()
    });
  } catch {}
}

function writeSession(user, profile, role, teacherStatus) {
  localStorage.setItem("ds_uid", user.uid);
  localStorage.setItem("ds_role", role);
  localStorage.setItem("ds_name", profile.fullName || user.displayName || "");
  localStorage.setItem("ds_email", user.email || profile.email || "");
  localStorage.setItem("ds_photo", user.photoURL || profile.photoURL || "");
  if (role === "teacher") localStorage.setItem("ds_status", teacherStatus || "pending");
}

/**
 * Loads/creates the profile, applies the session, and returns the
 * destination to navigate to.
 */
export async function finalizeAuth(user, extra = {}) {
  const profile = await ensureUserProfile(user, extra);
  const { role, teacherStatus } = await readRole(user);

  if (teacherStatus === "banned") {
    await signOut(auth);
    clearSession();
    const err = new Error("This account has been disabled. Please contact support.");
    err.code = "doorskill/account-banned";
    throw err;
  }

  writeSession(user, profile, role, teacherStatus);
  if (role === "student") await ensureStudentRecord(user, profile);
  const target = getSafeRedirect() || dashboardPath(role);
  return { profile, role, teacherStatus, target };
}

/* ── Sign-in methods ─────────────────────────────────────────────── */
export async function signInWithEmail(email, password) {
  const cred = await signInWithEmailAndPassword(auth, String(email).trim(), password);
  return finalizeAuth(cred.user);
}

export async function registerWithEmail(fullName, email, password) {
  const cred = await createUserWithEmailAndPassword(auth, String(email).trim(), password);
  try {
    await updateProfile(cred.user, { displayName: String(fullName).trim() });
  } catch {}
  return finalizeAuth(cred.user, { fullName });
}

export async function signInWithGoogle() {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return finalizeAuth(result.user);
  } catch (error) {
    if (error && (error.code === "auth/popup-blocked" || error.code === "auth/operation-not-supported-in-this-environment")) {
      await signInWithRedirect(auth, googleProvider);
      return { redirecting: true };
    }
    throw error;
  }
}

export async function handleGoogleRedirect() {
  const result = await getRedirectResult(auth);
  if (result && result.user) return finalizeAuth(result.user);
  return null;
}

export async function sendResetEmail(email) {
  await sendPasswordResetEmail(auth, String(email).trim());
}

export async function signOutUser() {
  clearSession();
  await signOut(auth);
}

/**
 * Resolve the current session once. Returns the signed-in user or null.
 */
export function getCurrentUser() {
  return new Promise(resolve => {
    const unsubscribe = onAuthStateChanged(auth, user => {
      unsubscribe();
      resolve(user);
    });
  });
}

/**
 * Redirect already-authenticated visitors away from auth pages.
 * Returns true when a redirect was started.
 */
export async function redirectIfSignedIn() {
  const user = await getCurrentUser();
  if (!user) return false;
  try {
    const { target } = await finalizeAuth(user);
    window.location.replace(target);
    return true;
  } catch (error) {
    if (error.code === "doorskill/account-banned") {
      window.location.replace(basePath() + "auth/login.html?error=banned");
      return true;
    }
    return false;
  }
}
