// noteblock Pro purchases (iOS app only), through RevenueCat.
//
// Each buyer is identified to RevenueCat by their noteblock user id, so the
// server's webhook can match purchases to accounts. The website can't sell Pro
// (Apple payments only run in the app); it reads the tier from the server.

import { Capacitor } from "@capacitor/core";
// Imported statically on purpose. A Capacitor plugin is a proxy that answers to
// ANY property, including `then` — so returning it from an async function (or
// awaiting it) makes JavaScript treat it as a promise and call a native
// "Purchases.then()", which doesn't exist. That silently broke setup in 1.0.5/6.
// Only ever await the plugin's METHOD calls, never the plugin itself.
import { Purchases } from "@revenuecat/purchases-capacitor";

// RevenueCat's PUBLIC App Store SDK key (starts with "appl_"). It's meant to
// ship inside the app. Empty = purchases unavailable, and the app says so.
export const REVENUECAT_IOS_KEY = "appl_wkgWRweQJxkbNFVlJSWIGVilUYC";

export function purchasesAvailable() {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === "ios" && !!REVENUECAT_IOS_KEY;
}

let configured = false;   // configure() may only run once per app launch
let currentUser = null;
let ready = null;         // resolves once RevenueCat is configured for someone
let initError = "";       // why configure() failed, shown on the Pro screen


// Configure once, then keep RevenueCat's user in step with whoever is logged in.
export async function initPurchases(userId) {
  if (!purchasesAvailable() || !userId) return false;
  const P = Purchases;
  const step = (async () => {
    if (!configured) {
      await P.configure({ apiKey: REVENUECAT_IOS_KEY, appUserID: userId });
      configured = true;
    } else if (currentUser !== userId) {
      await P.logIn({ appUserID: userId });
    }
    currentUser = userId;
  })();
  ready = step;
  try { await step; initError = ""; } catch (e) { initError = (e && (e.message || e.errorMessage || e.code)) || String(e); throw e; }
  return true;
}

// The monthly Pro package from the current offering, with its local price.
// Waits for configure() (opening Pro right after launch raced it). Throws with
// a readable reason when Apple/RevenueCat hand back no product.
export async function getProPackage() {
  if (!purchasesAvailable()) return null;
  if (ready) await ready.catch(() => {});
  if (!configured) throw new Error("Purchases couldn't start: " + (initError || "not configured (no signed-in user yet?)"));
  const P = Purchases;
  const offerings = await P.getOfferings();
  const cur = offerings && offerings.current;
  const pkg = cur && (cur.monthly || (cur.availablePackages || [])[0]);
  if (!pkg) throw new Error(cur ? "The Pro subscription isn't available from the App Store yet." : "No current offering in RevenueCat.");
  return pkg;
}

// Resolves "purchased" | "cancelled". Throws on a real failure.
export async function buyPro(pkg) {
  const P = Purchases;
  try {
    await P.purchasePackage({ aPackage: pkg });
    return "purchased";
  } catch (e) {
    if (e && (e.userCancelled || e.code === "1" || e.code === 1)) return "cancelled";
    throw e;
  }
}

// Resolves true if the restore found an active Pro subscription.
export async function restorePro() {
  const P = Purchases;
  const { customerInfo } = await P.restorePurchases();
  const active = (customerInfo && customerInfo.entitlements && customerInfo.entitlements.active) || {};
  return !!(active.noteblock_rate_review_music_pro || active.pro);
}

export async function logOutPurchases() {
  if (!configured || !currentUser) return;
  try { await Purchases.logOut(); } catch (e) { /* anonymous already, etc. */ }
  currentUser = null;
}
