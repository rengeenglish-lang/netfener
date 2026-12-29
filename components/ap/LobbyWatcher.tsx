"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { lobbyStateAction } from "@/app/actions/ap-class-exams";

/** Keeps the lobby current: when the teacher starts (or ends) the exam, the page updates by itself. */
export function LobbyWatcher({ assignmentId, state }: { assignmentId: string; state: string }) {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(async () => {
      const r = await lobbyStateAction(assignmentId).catch(() => null);
      if (r && r.state !== state) router.refresh();
    }, 4000);
    return () => clearInterval(t);
  }, [assignmentId, router, state]);
  return null;
}
