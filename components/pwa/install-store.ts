"use client";

import { useSyncExternalStore } from "react";
import { isIos, isStandalone } from "@/components/push/push-client";

type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

// The browser offers the install prompt once, early; keep it here so anything that renders later still has it.
let deferred: InstallPrompt | null = null;
let installed = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((fn) => fn());
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault(); // our own banner and button instead of the browser's mini bar
    deferred = event as InstallPrompt;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    installed = true;
    deferred = null;
    notify();
  });
}

/** hidden: already the installed app. prompt: the browser can install it in one tap. ios / manual: steps to follow. */
export type InstallState = "hidden" | "prompt" | "ios" | "manual";

function readState(): InstallState {
  if (installed || isStandalone()) return "hidden";
  if (deferred) return "prompt";
  return isIos() ? "ios" : "manual";
}
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export function useInstallState() {
  return useSyncExternalStore(subscribe, readState, () => "hidden" as InstallState);
}

/** Opens the browser's install prompt. False when there is none (show the steps instead). */
export async function promptInstall(): Promise<boolean> {
  if (!deferred) return false;
  const prompt = deferred;
  await prompt.prompt();
  const { outcome } = await prompt.userChoice;
  deferred = null;
  if (outcome === "accepted") installed = true;
  notify();
  return true;
}

/** Where the "install, then turn on notifications" steps live. */
export const INSTALL_PAGE = "/uygulama";
