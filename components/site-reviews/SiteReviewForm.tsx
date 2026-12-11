"use client";
import { ReviewPromptPicker } from "./ReviewPromptPicker";

import { useActionState, useRef, useState } from "react";
import Link from "next/link";
import { Star, Upload, Video, PenLine } from "lucide-react";
import { requestReviewUploadAction, submitSiteReviewAction, type SiteReviewFormState } from "@/app/actions/site-reviews";
import {
  REVIEW_MAX_CHARS,
  REVIEW_MIN_CHARS,
  REWARD_PERCENT,
  TEXT_REWARD_MIN_CHARS,
  VIDEO_MAX_BYTES,
  VIDEO_MAX_SECONDS,
  VIDEO_TYPES,
  exceedsVideoLimit,
  VIDEO_USAGE_CONSENT_TEXT,
  type ReviewKind,
} from "@/lib/site-reviews";
import { intlLocale, t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

const EXAMS = [
  ["", "Seçmek istemiyorum"],
  ["YDS", "YDS / e-YDS"],
  ["YOKDIL_SOSYAL", "YÖKDİL Sosyal"],
  ["YOKDIL_SAGLIK", "YÖKDİL Sağlık"],
  ["YOKDIL_FEN", "YÖKDİL Fen"],
  ["IELTS", "IELTS"],
  ["TOEFL", "TOEFL"],
  ["PTE", "PTE"],
] as const;
const EXAM_LABEL_EN: Record<string, string> = { "": "Prefer not to say", YOKDIL_SOSYAL: "YÖKDİL Social Sciences", YOKDIL_SAGLIK: "YÖKDİL Health Sciences", YOKDIL_FEN: "YÖKDİL Natural Sciences" };

/** Length of a local video file in seconds, or null when the browser can't tell. */
function readDuration(file: File) {
  return new Promise<number | null>((resolve) => {
    const video = document.createElement("video");
    const url = URL.createObjectURL(file);
    const done = (v: number | null) => {
      URL.revokeObjectURL(url);
      resolve(v);
    };
    video.preload = "metadata";
    video.onloadedmetadata = () => done(Number.isFinite(video.duration) ? video.duration : null);
    video.onerror = () => done(null);
    setTimeout(() => done(null), 15000);
    video.src = url;
  });
}

/** PUT straight to R2 with progress (fetch has no upload progress). */
function uploadWithProgress(url: string, file: File, onProgress: (pct: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("content-type", file.type);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Upload failed (${xhr.status}). / Yükleme başarısız.`)));
    xhr.onerror = () => reject(new Error("Bağlantı hatası, yükleme yarıda kaldı. / Connection error; the upload stopped part-way."));
    xhr.send(file);
  });
}

export function SiteReviewForm({
  defaultName,
  promotionOn,
  rewarded,
  emailVerified,
  uploadsAvailable,
}: {
  defaultName: string;
  promotionOn: boolean;
  rewarded: Record<ReviewKind, boolean>;
  emailVerified: boolean;
  uploadsAvailable: boolean;
}) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, action, pending] = useActionState(submitSiteReviewAction, { status: "idle" } as SiteReviewFormState);
  const [kind, setKind] = useState<ReviewKind>("TEXT");
  const [rating, setRating] = useState(0);
  const [body, setBody] = useState("");
  const [videoMode, setVideoMode] = useState<"upload" | "link">(uploadsAvailable ? "upload" : "link");
  const [videoKey, setVideoKey] = useState("");
  const [videoSeconds, setVideoSeconds] = useState<number | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const rewardOpen = promotionOn && emailVerified && !rewarded[kind];
  const length = body.trim().length;

  async function onFile(file: File | undefined) {
    setUploadError("");
    setVideoKey("");
    if (!file) return;
    if (!(VIDEO_TYPES as readonly string[]).includes(file.type)) return setUploadError(L("Yalnızca MP4 veya WebM video yükleyebilirsin. iPhone'da Ayarlar → Kamera → Formatlar → \"En Uyumlu\" seçeneğini kullan.", "You can only upload MP4 or WebM video. On iPhone, use Settings → Camera → Formats → \"Most Compatible\"."));
    if (file.size > VIDEO_MAX_BYTES) return setUploadError(L("Video en fazla 200 MB olabilir. Daha kısa ya da 720p bir kayıt dene.", "The video can be at most 200 MB. Try a shorter or 720p recording."));
    const seconds = await readDuration(file);
    if (seconds !== null && exceedsVideoLimit(seconds)) {
      if (fileRef.current) fileRef.current.value = "";
      return setUploadError(L(`Bu video ${Math.round(seconds)} saniye. Video yorum en fazla ${VIDEO_MAX_SECONDS} saniye olabilir; lütfen kısaltıp tekrar yükle.`, `This video is ${Math.round(seconds)} seconds. A video review can be at most ${VIDEO_MAX_SECONDS} seconds; please shorten it and upload again.`));
    }
    setVideoSeconds(seconds === null ? null : Math.round(seconds));
    const ticket = await requestReviewUploadAction(file.type, file.size);
    if (!ticket.ok) return setUploadError(ticket.message);
    try {
      setProgress(0);
      await uploadWithProgress(ticket.url, file, setProgress);
      setVideoKey(ticket.key);
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : L("Yükleme başarısız.", "Upload failed."));
      setProgress(null);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  if (state.status === "success") {
    return (
      <div className="dashboard-panel space-y-3 text-center">
        <p className="text-lg font-extrabold">{L("Teşekkürler! 🎉", "Thank you! 🎉")}</p>
        <p className="text-sm text-[color:var(--muted)]">{state.message} {L("Onaylandığında sitede yayınlanacak ve sana haber vereceğiz.", "Once approved it will be published on the site and we'll let you know.")}</p>
        {state.ebookUnlocked ? <div className="space-y-3">
          {state.trialEndsAt ? <p className="text-sm">{L("Dijital deneme bitişi", "Digital trial ends")}: {new Date(state.trialEndsAt).toLocaleString(intlLocale(locale), { timeZone: "Europe/Istanbul" })}. {L("Kart veya otomatik yenileme yok.", "No card or automatic renewal.")}</p> : null}
          <Link href="/dashboard/books" className="primary-button">{L("Tüm kitaplarımı aç", "Open all my books")}</Link>
          <Link href="/dashboard" className="secondary-button">{L("Netfener’i dene", "Try Netfener")}</Link>
        </div> : null}
        {state.couponCode ? (
          <div className="mx-auto max-w-sm rounded-2xl border-2 border-dashed border-[color:var(--brand)] p-4">
            <p className="text-sm font-bold">{L(`%${state.percent} plan indirimin`, `Your ${state.percent}% plan discount`)}</p>
            <p className="mt-1 select-all font-mono text-2xl font-black tracking-wider">{state.couponCode}</p>
            <p className="mt-1 text-xs text-[color:var(--muted)]">{L("Dilediğin bir planı sepete ekleyip bu kodu gir. 90 gün geçerli, tek kullanımlık.", "Add any plan to your cart and enter this code. Valid for 90 days, single use.")}</p>
            <Link href="/planlar" className="primary-button mt-3 text-sm">{L("Planları gör", "See plans")}</Link>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <form action={action} className="dashboard-panel space-y-5">
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="rating" value={rating} />
      <input type="hidden" name="videoKey" value={videoKey} />
      <input type="hidden" name="videoSeconds" value={videoSeconds ?? ""} />

      <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={L("Yorum türü", "Review type")}>
        {(["TEXT", "VIDEO"] as const).map((k) => (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={kind === k}
            onClick={() => setKind(k)}
            className={`rounded-2xl border p-3 text-left text-sm transition ${kind === k ? "border-[color:var(--brand)] bg-[color:var(--brand)]/5" : "border-[color:var(--border)]"}`}
          >
            <span className="flex items-center gap-2 font-extrabold">
              {k === "TEXT" ? <PenLine size={16} aria-hidden="true" /> : <Video size={16} aria-hidden="true" />}
              {k === "TEXT" ? L("Yazılı yorum", "Written review") : L("Video yorum", "Video review")}
            </span>
            {promotionOn ? (
              <span className="mt-1 block text-xs text-[color:var(--muted)]">
                {rewarded[k] ? L("Ödülünü aldın", "You got your reward") : k === "TEXT" ? L(`%${REWARD_PERCENT.TEXT} plan indirimi (en az ${TEXT_REWARD_MIN_CHARS} karakter)`, `${REWARD_PERCENT.TEXT}% plan discount (at least ${TEXT_REWARD_MIN_CHARS} characters)`) : L(`%${REWARD_PERCENT.VIDEO} plan indirimi — en fazla ${VIDEO_MAX_SECONDS} saniye`, `${REWARD_PERCENT.VIDEO}% plan discount — up to ${VIDEO_MAX_SECONDS} seconds`)}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {promotionOn && !emailVerified ? (
        <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{L("Ödül kazanmak için önce e-posta adresini doğrula (panelin üstündeki bağlantıdan).", "To earn the reward, first verify your email (with the link at the top of the panel).")}</p>
      ) : null}

      <div>
        <p className="label">{L("Puanın", "Your rating")}</p>
        <div className="flex items-center gap-1" role="radiogroup" aria-label="Puan">
          {[1, 2, 3, 4, 5].map((v) => (
            <button key={v} type="button" onClick={() => setRating(v)} aria-label={L(`${v} yıldız`, `${v} stars`)} aria-pressed={rating === v} className="p-0.5">
              <Star size={26} className={rating >= v ? "fill-[color:var(--warning)] text-[color:var(--warning)]" : "text-[color:var(--border-strong)]"} />
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="label">
          {L("Yorumda görünecek adın", "The name shown on your review")}
          <input name="displayName" defaultValue={defaultName} required maxLength={60} className="auth-input mt-1" />
        </label>
        <label className="label">
          {L("Hazırlandığın sınav", "Exam you prepared for")}
          <select name="examCode" className="auth-input mt-1" defaultValue="">
            {EXAMS.map(([value, label]) => (
              <option key={value} value={value}>{locale === "en" ? EXAM_LABEL_EN[value] ?? label : label}</option>
            ))}
          </select>
        </label>
      </div>

      {kind === "VIDEO" ? (
        <div className="space-y-3 rounded-2xl border border-[color:var(--border)] p-4">
          <p className="rounded-xl bg-amber-50 p-2 text-sm font-bold text-amber-900">⏱ {L(`Video yorum en fazla ${VIDEO_MAX_SECONDS} saniye olmalıdır. Daha uzun videolar kabul edilmez.`, `A video review must be at most ${VIDEO_MAX_SECONDS} seconds. Longer videos aren't accepted.`)}</p>
          {uploadsAvailable ? (
            <div className="flex gap-2 text-sm">
              <button type="button" onClick={() => setVideoMode("upload")} className={`rounded-full px-3 py-1 font-bold ${videoMode === "upload" ? "bg-[color:var(--brand)] text-white" : "border border-[color:var(--border)]"}`}>{L("Video yükle", "Upload video")}</button>
              <button type="button" onClick={() => setVideoMode("link")} className={`rounded-full px-3 py-1 font-bold ${videoMode === "link" ? "bg-[color:var(--brand)] text-white" : "border border-[color:var(--border)]"}`}>{L("Bağlantı paylaş", "Share a link")}</button>
            </div>
          ) : null}
          {videoMode === "upload" ? (
            <div>
              <label className="flex cursor-pointer items-center gap-2 text-sm font-bold">
                <Upload size={16} aria-hidden="true" /> MP4 veya WebM · en fazla {VIDEO_MAX_SECONDS} saniye · en fazla 200 MB
                <input ref={fileRef} type="file" accept="video/mp4,video/webm" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
              </label>
              {progress !== null ? (
                <div className="mt-2">
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
                    <div className="h-full rounded-full bg-[color:var(--brand)] transition-all" style={{ width: `${progress}%` }} />
                  </div>
                  <p className="mt-1 text-xs text-[color:var(--muted)]">{videoKey ? `${L("Video yüklendi", "Video uploaded")} ✓${videoSeconds ? ` (${videoSeconds} ${L("sn", "s")})` : ""}` : `${L("Yükleniyor…", "Uploading…")} %${progress}`}</p>
                </div>
              ) : null}
              {uploadError ? <p className="mt-2 text-sm font-semibold text-[color:var(--danger)]">{uploadError}</p> : null}
            </div>
          ) : (
            <div className="space-y-2">
              <label className="label">
                {L("Video bağlantısı (YouTube — liste dışı olabilir —, Instagram, TikTok veya Google Drive)", "Video link (YouTube — unlisted is fine —, Instagram, TikTok or Google Drive)")}
                <input name="videoLink" type="url" placeholder="https://youtu.be/…" className="auth-input mt-1" />
              </label>
              <label className="flex items-start gap-2 text-xs font-semibold">
                <input type="checkbox" name="confirmsMaxLength" required className="mt-0.5 size-4 shrink-0" />
                <span>{L(`Videom ${VIDEO_MAX_SECONDS} saniyeyi geçmiyor. Daha uzun videolar yayınlanmaz ve bağlı ödül iptal edilir.`, `My video is no longer than ${VIDEO_MAX_SECONDS} seconds. Longer videos aren't published and their reward is cancelled.`)}</span>
              </label>
            </div>
          )}
          <label className="flex items-start gap-2 text-xs leading-5">
            <input type="checkbox" name="usageConsent" required className="mt-0.5 size-4 shrink-0" />
            <span>{VIDEO_USAGE_CONSENT_TEXT}</span>
          </label>
        </div>
      ) : null}

      {kind === "TEXT" ? <ReviewPromptPicker value={body} onChange={setBody} /> : null}
      <label className="label block">
        {kind === "VIDEO" ? L("Kısa bir not (isteğe bağlı)", "A short note (optional)") : L("Yorumun", "Your review")}
        <textarea
          name="body"
          rows={kind === "VIDEO" ? 3 : 8}
          maxLength={REVIEW_MAX_CHARS}
          required={kind === "TEXT"}
          minLength={kind === "TEXT" ? REVIEW_MIN_CHARS : undefined}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={kind === "TEXT" ? L("Hangi sınava hazırlandın, neleri kullandın, neler işine yaradı, neleri geliştirmeliyiz?", "Which exam did you prepare for, what did you use, what helped, and what should we improve?") : ""}
          className="auth-input mt-1"
        />
        {kind === "TEXT" ? (
          <span className={`mt-1 block text-xs ${rewardOpen && length < TEXT_REWARD_MIN_CHARS ? "text-amber-700" : "text-[color:var(--muted)]"}`}>
            {length} {L("karakter", "characters")}{rewardOpen ? (length >= TEXT_REWARD_MIN_CHARS ? L(" — %50 indirim için yeterli ✓", " — enough for the 50% discount ✓") : L(` — %50 indirim için ${TEXT_REWARD_MIN_CHARS - length} karakter daha`, ` — ${TEXT_REWARD_MIN_CHARS - length} more characters for the 50% discount`)) : ""}
          </span>
        ) : null}
      </label>

      <p className="text-xs text-[color:var(--muted)]">
        {L("Ödül, yorumunun olumlu ya da olumsuz olmasına bağlı değildir. Dürüst görüşün bizim için en değerlisi. Yorumlar yayından önce incelenir; ödül alan yorumlarda sağlanan hediye veya indirim açıkça belirtilir. Uygunsuz ya da konuyla ilgisiz yorumlar yayınlanmaz ve bağlı kupon iptal edilir.", "The reward doesn't depend on whether your review is positive or negative. Your honest view matters most to us. Reviews are checked before publication; any gift or discount given for a review is clearly stated. Inappropriate or off-topic reviews aren't published and their coupon is cancelled.")}
      </p>

      {state.status === "error" ? <p className="text-sm font-semibold text-[color:var(--danger)]">{state.message}</p> : null}
      <button
        type="submit"
        disabled={pending || rating === 0 || (kind === "VIDEO" && videoMode === "upload" && !videoKey)}
        className="primary-button w-full justify-center"
      >
        {pending ? L("Gönderiliyor…", "Sending…") : L("Yorumu gönder", "Send review")}
      </button>
    </form>
  );
}
