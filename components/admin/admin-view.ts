"use client";

import { useSyncExternalStore } from "react";

/**
 * The Super Admin's panel layout: the sidebar (default) or the cards view. Remembered per browser;
 * every part of the page that cares follows changes at once.
 */
export type AdminView = "sidebar" | "cards";
const KEY = "nf:admin-view";
const EVENT = "nf-admin-view";

function read(): AdminView {
  try {
    return localStorage.getItem(KEY) === "cards" ? "cards" : "sidebar";
  } catch {
    return "sidebar";
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function useAdminView(): AdminView {
  return useSyncExternalStore(subscribe, read, () => "sidebar");
}

export function setAdminView(view: AdminView) {
  try {
    localStorage.setItem(KEY, view);
  } catch {
    /* private mode: the choice lasts for this page only */
  }
  window.dispatchEvent(new Event(EVENT));
}
