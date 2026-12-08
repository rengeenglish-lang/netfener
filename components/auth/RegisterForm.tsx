"use client";

import { useActionState, useState } from "react";
import { registerAction, type RegisterFormState } from "@/app/actions/register";
import { MARKETING_CHANNELS, MARKETING_CONSENT_TEXT } from "@/lib/consent";
import { SubjectPicker, type SubjectGroup } from "@/components/auth/SubjectPicker";

const initialState: RegisterFormState = { status: "idle" };

export function RegisterForm({next, src, referral, bookFlow = false, teacher = false, subjectGroups = []}: {next?: string; src?: string; referral?: string; bookFlow?: boolean; teacher?: boolean; subjectGroups?: SubjectGroup[]}) {
  const [state, formAction, pending] = useActionState(registerAction, initialState);
  const [type, setType] = useState<"student" | "teacher">(teacher ? "teacher" : "student");
  return (
    <form action={formAction} className="panel space-y-4">
<input type="hidden" name="next" value={next || ""} />
<input type="hidden" name="src" value={src || ""} />
<input type="hidden" name="ref" value={referral || ""} />
      {bookFlow ? null : (
        <fieldset>
          <legend className="label">Hesap türü</legend>
          <div className="mt-1 grid grid-cols-2 gap-2">
            {([["student", "Öğrenci", "Sınavlara ve AP denemelerine hazırlanıyorum."], ["teacher", "Öğretmen", "Deneme yazıp öğrencilerimi değerlendirmek istiyorum."]] as const).map(([value, label, hint]) => (
              <label key={value} className={`cursor-pointer rounded-lg border p-3 text-sm ${type === value ? "border-[color:var(--brand)] bg-[color:var(--brand-soft)]" : "border-[color:var(--border)]"}`}>
                <span className="flex items-center gap-2 font-bold">
                  <input type="radio" name="accountType" value={value} checked={type === value} onChange={() => setType(value)} className="size-4" />
                  {label}
                </span>
                <span className="mt-1 block text-xs text-[color:var(--muted)]">{hint}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <div>
        <label className="label" htmlFor="name">Adın Soyadın</label>
        <input id="name" name="name" required className="auth-input" />
      </div>
      <div>
        <label className="label" htmlFor="email">E-posta</label>
        <input id="email" name="email" type="email" required className="auth-input" />
      </div>
      <div>
        <label className="label" htmlFor="phone">Telefon (opsiyonel)</label>
        <input id="phone" name="phone" className="auth-input" />
      </div>
      {type === "teacher" ? (
        <div className="space-y-4 rounded-lg border border-[color:var(--border)] p-3">
          <p className="text-xs text-[color:var(--muted)]">Öğretmen hesapları yönetici onayıyla açılır, çünkü öğretmenler öğrenci bilgilerini görür. Onaya kadar hesabın normal hesap olarak çalışır; onaylanınca bildirim alırsın.</p>
          <div>
            <label className="label" htmlFor="institution">Okul veya kurum</label>
            <input id="institution" name="institution" required maxLength={160} className="auth-input" />
          </div>
          <div>
            <label className="label" htmlFor="subjects">Öğrettiğin dersler veya sınavlar</label>
            <SubjectPicker groups={subjectGroups} />
          </div>
          <div>
            <label className="label" htmlFor="otherSubject">Diğer (listede yoksa, opsiyonel)</label>
            <input id="otherSubject" name="otherSubject" maxLength={200} className="auth-input" />
          </div>
          <div>
            <label className="label" htmlFor="note">Not (opsiyonel)</label>
            <textarea id="note" name="note" rows={2} maxLength={1000} className="auth-input" />
          </div>
        </div>
      ) : null}
      <div>
        <label className="label" htmlFor="password">Şifre</label>
        <input id="password" name="password" type="password" required minLength={8} className="auth-input" />
      </div>
      <div className="space-y-3 rounded-lg border border-[color:var(--border)] p-3 text-sm">
        <label className="flex items-start gap-2">
          <input type="checkbox" name="terms" required className="mt-1 size-4 shrink-0" />
          <span>
            <a href="/legal/uyelik-sozlesmesi" target="_blank" className="font-bold text-[color:var(--brand)] underline">Üyelik Sözleşmesi</a>&apos;ni okudum ve kabul ediyorum. <span className="text-[color:var(--danger)]">*</span>
          </span>
        </label>
        <p className="text-xs text-[color:var(--muted)]">
          Kişisel verilerinin işlenmesine ilişkin <a href="/legal/aydinlatma-metni" target="_blank" className="underline">KVKK Aydınlatma Metni</a>&apos;ni okuyabilirsin.
        </p>
        <fieldset className="border-t border-[color:var(--border)] pt-3">
          <legend className="text-xs font-bold text-[color:var(--muted)]">İsteğe bağlı</legend>
          <p className="mt-1 text-xs text-[color:var(--muted)]">
            {MARKETING_CONSENT_TEXT} <a href="/legal/acik-riza-metni" target="_blank" className="underline">Açık Rıza Metni</a>
          </p>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            {MARKETING_CHANNELS.map((c) => (
              <label key={c.key} className="flex items-center gap-2 text-xs">
                <input type="checkbox" name={c.key} className="size-4" />
                {c.label}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      {state.status === "error" ? <p className="text-sm font-semibold text-[color:var(--danger)]">{state.message}</p> : null}
      <button type="submit" disabled={pending} className="primary-button w-full justify-center">
        {pending ? "Hesap oluşturuluyor…" : bookFlow ? "Kitabım için kaydol" : type === "teacher" ? "Öğretmen olarak kaydol" : "Ücretsiz Denemeye Başla"}
      </button>
    </form>
  );
}
