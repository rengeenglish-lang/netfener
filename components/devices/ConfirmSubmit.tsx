"use client";

import type { ReactNode } from "react";

/** A submit button that asks for confirmation first. Used for sign-outs that cannot be undone. */
export function ConfirmSubmit({ message, className, children }: { message: string; className?: string; children: ReactNode }) {
  return (
    <button type="submit" className={className} onClick={(event) => { if (!window.confirm(message)) event.preventDefault(); }}>
      {children}
    </button>
  );
}
