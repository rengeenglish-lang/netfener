"use client";

import { getPushPublicKeyAction, savePushSubscriptionAction } from "@/app/actions/push";

/** What this device can do with phone notifications right now. */
export type PushState = "unsupported" | "ios-install" | "blocked" | "off" | "on";

function keyToBytes(base64: string) {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

export const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
export const isStandalone = () =>
  window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

/** Registers the service worker and reads whether this device already gets notifications. */
export async function readPushState(): Promise<PushState> {
  // iPhone/iPad allow notifications only inside the app added to the home screen.
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return isIos() && !isStandalone() ? "ios-install" : "unsupported";
  if (Notification.permission === "denied") return "blocked";
  const registration = await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
  return (await registration.pushManager.getSubscription()) && Notification.permission === "granted" ? "on" : "off";
}

/**
 * Asks for permission and subscribes this device. Must run from a tap (browsers refuse otherwise).
 * "signed-out" when nobody is signed in: notifications belong to an account.
 */
export async function turnOnPush(): Promise<PushState | "signed-out" | "failed"> {
  const key = await getPushPublicKeyAction().catch(() => null);
  if (!key) return "signed-out";
  const permission = await Notification.requestPermission();
  if (permission !== "granted") return permission === "denied" ? "blocked" : "off";
  try {
    const registration = await navigator.serviceWorker.ready;
    const sub = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyToBytes(key) });
    return (await savePushSubscriptionAction(JSON.parse(JSON.stringify(sub)))) ? "on" : "failed";
  } catch {
    return "failed";
  }
}
