"use client";

import { usePathname } from "next/navigation";
import { isExamScreenPath } from "@/lib/exam-screen";

/** Renders its children everywhere except on exam screens, where site chrome must not appear. */
export function OutsideExamScreen({ children }: { children: React.ReactNode }) {
  return isExamScreenPath(usePathname()) ? null : <>{children}</>;
}
