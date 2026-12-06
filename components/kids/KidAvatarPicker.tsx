"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { Camera, RotateCcw } from "lucide-react";
import { resetKidAvatarAction, uploadKidAvatarAction } from "@/app/actions/kid-avatar";

/** Shrinks a photo in the browser (longest side 512px, JPEG) so even big phone photos upload quickly. */
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 512 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("shrink"))), "image/jpeg", 0.88));
}

/**
 * The child's avatar in Çocuk Alanı: their own picture if they uploaded one, otherwise the default character.
 * Tap it to choose a new picture; "Varsayılan" goes back to the character.
 */
export function KidAvatarPicker({ src, fallback, custom }: { src: string | null; fallback: string; custom: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function upload(file: File) {
    start(async () => {
      setError(null);
      try {
        const fd = new FormData();
        fd.append("avatar", new File([await shrink(file)], "avatar.jpg", { type: "image/jpeg" }));
        const r = await uploadKidAvatarAction(fd);
        if (r.ok) router.refresh();
        else setError(r.message);
      } catch {
        setError("Bu resim açılamadı. Başka bir resim dene.");
      }
    });
  }

  return (
    <span className="relative inline-flex flex-col items-end">
      <button
        type="button"
        onClick={() => input.current?.click()}
        disabled={pending}
        className="group relative h-12 w-12 rounded-full ring-4 ring-[#f6f3ff] disabled:opacity-60"
        aria-label="Avatarını değiştir: kendi resmini yükle"
        title="Avatarını değiştir"
      >
        {src ? (
          // Data URL of the child's own avatar (already resized on the server).
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="" className="h-12 w-12 rounded-full object-cover" />
        ) : (
          <Image src={fallback} alt="" width={48} height={48} className="h-12 w-12 rounded-full bg-[#ffe1c4] object-cover object-top" />
        )}
        <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#5b49d6] text-white shadow" aria-hidden="true">
          <Camera size={13} />
        </span>
      </button>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) upload(f);
        }}
      />
      {custom ? (
        <button
          type="button"
          disabled={pending}
          onClick={() => start(async () => { const r = await resetKidAvatarAction(); if (r.ok) router.refresh(); })}
          className="mt-1 inline-flex items-center gap-1 text-[0.65rem] font-bold text-[color:var(--k-muted)] hover:text-[#5b49d6]"
        >
          <RotateCcw size={10} aria-hidden="true" /> Varsayılan
        </button>
      ) : null}
      {pending ? <span role="status" className="mt-1 text-[0.65rem] font-bold text-[color:var(--k-muted)]">Yükleniyor…</span> : null}
      {error ? <span role="alert" className="absolute right-0 top-full mt-1 w-48 rounded-xl bg-white p-2 text-right text-[0.7rem] font-bold text-[#e8453c] shadow">{error}</span> : null}
    </span>
  );
}
