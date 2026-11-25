// Push notifications for the Capacitor iOS app.
//
// The app asks for permission at a moment it makes sense (the first time you
// open notifications or messages), never on first launch. Once granted, it
// registers with Apple on every launch (device tokens can change) and hands the
// token to the backend, which pushes follows, comments, replies, mentions and DMs.

import { PushNotifications } from "@capacitor/push-notifications";

const TOKEN_KEY = "nb_push_token";

export function storedPushToken() {
  try { return localStorage.getItem(TOKEN_KEY) || ""; } catch (e) { return ""; }
}

function storeToken(t) {
  try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY); } catch (e) { /* storage unavailable */ }
}

export async function pushPermission() {
  try {
    const { receive } = await PushNotifications.checkPermissions();
    return receive; // "granted" | "denied" | "prompt" | "prompt-with-rationale"
  } catch (e) {
    return "denied";
  }
}

let listenersAdded = false;

// Wire the listeners once. `handlers` is read through a ref by the caller so
// taps always use the app's latest state.
export async function initPush({ onToken, onTap, onReceive }) {
  if (listenersAdded) return;
  listenersAdded = true;
  await PushNotifications.addListener("registration", (t) => {
    storeToken(t.value);
    onToken(t.value);
  });
  await PushNotifications.addListener("registrationError", (err) => {
    console.warn("push registration failed", err && err.error);
  });
  // Tapped a notification (cold start or background). Capacitor keeps this
  // event until a listener is attached, so a tap that launched the app still arrives.
  await PushNotifications.addListener("pushNotificationActionPerformed", (action) => {
    onTap((action && action.notification && action.notification.data) || {});
  });
  // Arrived while the app is open (shown as a banner via presentationOptions).
  await PushNotifications.addListener("pushNotificationReceived", (n) => {
    if (onReceive) onReceive((n && n.data) || {});
  });
}

// Register if permission is already granted (silent; run on every launch).
export async function registerIfGranted() {
  if ((await pushPermission()) === "granted") await PushNotifications.register();
}

// Show the iOS permission prompt if it hasn't been answered yet, then register.
export async function askForPush() {
  const state = await pushPermission();
  if (state === "granted") { await PushNotifications.register(); return true; }
  if (state !== "prompt" && state !== "prompt-with-rationale") return false; // already declined: iOS won't ask again
  const { receive } = await PushNotifications.requestPermissions();
  if (receive === "granted") { await PushNotifications.register(); return true; }
  return false;
}

export function forgetPushToken() {
  storeToken("");
}
