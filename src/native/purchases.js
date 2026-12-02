// noteblock Pro purchases (iOS app only), through RevenueCat.
//
// Each buyer is identified to RevenueCat by their noteblock user id, so the
// server's webhook can match purchases to accounts. The website can't sell Pro
// (Apple payments only run in the app); it reads the tier from the server.

import { Capacitor } from "@capacitor/core";

// RevenueCat's PUBLIC App Store SDK key (starts with "appl_"). It's meant to
// ship inside the app. Empty = purchases unavailable, and the app says so.
export const REVENUECAT_IOS_KEY = "appl_wkgWRweQJxkbNFVlJSWIGVilUYC";

export function purchasesAvailable() {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === "ios" && !!REVENUECAT_IOS_KEY;
}

let Purchases = null;
let configured = false;   // configure() may only run once per app launch
let currentUser = null;

async function rc() {
  if (!Purchases) Purchases = (await import("@revenuecat/purchases-capacitor")).Purchases;
  return Purchases;
}

// Configure once, then keep RevenueCat's user in step with whoever is logged in.
export async function initPurchases(userId) {
  if (!purchasesAvailable() || !userId) return false;
  const P = await rc();
  if (!configured) {
    await P.configure({ apiKey: REVENUECAT_IOS_KEY, appUserID: userId });
    configured = true;
  } else if (currentUser !== userId) {
    await P.logIn({ appUserID: userId });
  }
  currentUser = userId;
  return true;
}

// The monthly Pro package from the current offering, with its local price.
export async function getProPackage() {
  if (!purchasesAvailable()) return null;
  const P = await rc();
  const offerings = await P.getOfferings();
  const cur = offerings && offerings.current;
  if (!cur) return null;
  return cur.monthly || (cur.availablePackages || [])[0] || null;
}

// Resolves "purchased" | "cancelled". Throws on a real failure.
export async function buyPro(pkg) {
  const P = await rc();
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
  const P = await rc();
  const { customerInfo } = await P.restorePurchases();
  const active = (customerInfo && customerInfo.entitlements && customerInfo.entitlements.active) || {};
  return !!(active.noteblock_rate_review_music_pro || active.pro);
}

export async function logOutPurchases() {
  if (!configured || !currentUser) return;
  try { const P = await rc(); await P.logOut(); } catch (e) { /* anonymous already, etc. */ }
  currentUser = null;
}
