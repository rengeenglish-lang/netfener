"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { PracticeLibraryData } from "@/lib/daily-practice/learning-types";

const PracticeLibraryContext = createContext<PracticeLibraryData | null>(null);

export function PracticeLibraryProvider({ value, children }: { value: PracticeLibraryData; children: ReactNode }) {
  return <PracticeLibraryContext.Provider value={value}>{children}</PracticeLibraryContext.Provider>;
}

export function usePracticeLibrary() {
  const library = useContext(PracticeLibraryContext);
  if (!library) throw new Error("Practice library provider is missing");
  return library;
}
