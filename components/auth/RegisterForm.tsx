"use client";

import { useActionState, useMemo, useState } from "react";
import { TR_PROVINCES, countryOptions } from "@/lib/geo";
import { registerAction, type RegisterFormState } from "@/app/actions/register";
import { MARKETING_CHANNELS, MARKETING_CONSENT_TEXT } from "@/lib/consent";
import { SubjectPicker, type SubjectGroup } from "@/components/auth/SubjectPicker";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

const initialState: RegisterFormState = { status: "idle" };

export function RegisterForm({next, src, referral, bookFlow = false, teacher = false, subjectGroups = []}: {next?: string; src?: string; referral?: string; bookFlow?: boolean; teacher?: boolean; subjectGroups?: SubjectGroup[]}) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, formAction, pending] = useActionState(registerAction, initialState);
  const [type, setType] = useState<"student" | "teacher">(teacher ? "teacher" : "student");
  const [country, setCountry] = useState("TR");
  const countries = useMemo(() => countryOptions(locale), [locale]);
  return (
    <form action={formAction} className="panel space-y-4">
<input type="hidden" name="next" value={next || ""} />
<input type="hidden" name="src" value={src || ""} />
<input type="hidden" name="ref" value={referral || ""} />
      {bookFlow ? null : (
        <fieldset>
          <legend className="label">{L("Hesap türü", "Account type")}</legend>
          <div className="mt-1 grid grid-cols-2 gap-2">
            {([["student", L("Öğrenci", "Student"), L("Sınavlara ve AP denemelerine hazırlanıyorum.", "I’m preparing for exams and AP mocks.")], ["teacher", L("Öğretmen", "Teacher"), L("Deneme yazıp öğrencilerimi değerlendirmek istiyorum.", "I want to write mocks and assess my students.")]] as const).map(([value, label, hint]) => (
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
        <label className="label" htmlFor="name">{L("Adın Soyadın", "Your full name")}</label>
        <input id="name" name="name" required className="auth-input" />
      </div>
      <div>
        <label className="label" htmlFor="email">{L("E-posta", "Email")}</label>
        <input id="email" name="email" type="email" required className="auth-input" />
      </div>
      <div>
        <label className="label" htmlFor="phone">{L("Telefon (opsiyonel)", "Phone (optional)")}</label>
        <input id="phone" name="phone" className="auth-input" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="country">{L("Ülke", "Country")}</label>
          <select id="country" name="country" required value={country} onChange={(e) => setCountry(e.target.value)} className="auth-input" autoComplete="country">
            {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="city">{L("Şehir", "City")}</label>
          <input id="city" name="city" required minLength={2} maxLength={80} list={country === "TR" ? "tr-provinces" : undefined} autoComplete="address-level2" className="auth-input" />
          {country === "TR" ? <datalist id="tr-provinces">{TR_PROVINCES.map((p) => <option key={p} value={p} />)}</datalist> : null}
        </div>
      </div>
      {type === "teacher" ? (
        <div className="space-y-4 rounded-lg border border-[color:var(--border)] p-3">
          <p className="text-xs text-[color:var(--muted)]">{L("Öğretmen hesapları yönetici onayıyla açılır, çünkü öğretmenler öğrenci bilgilerini görür. Onaya kadar hesabın normal hesap olarak çalışır; onaylanınca bildirim alırsın.", "Teacher accounts are opened with admin approval, because teachers see student information. Until then your account works as a normal account; you are notified when it is approved.")}</p>
          <div>
            <label className="label" htmlFor="institution">{L("Okul veya kurum", "School or institution")}</label>
            <input id="institution" name="institution" required maxLength={160} className="auth-input" />
          </div>
          <div>
            <label className="label" htmlFor="subjects">{L("Öğrettiğin dersler veya sınavlar", "Subjects or exams you teach")}</label>
            <SubjectPicker groups={subjectGroups} />
          </div>
          <div>
            <label className="label" htmlFor="otherSubject">{L("Diğer (listede yoksa, opsiyonel)", "Other (if not in the list, optional)")}</label>
            <input id="otherSubject" name="otherSubject" maxLength={200} className="auth-input" />
          </div>
          <div>
            <label className="label" htmlFor="note">{L("Not (opsiyonel)", "Note (optional)")}</label>
            <textarea id="note" name="note" rows={2} maxLength={1000} className="auth-input" />
          </div>
        </div>
      ) : null}
      <div>
        <label className="label" htmlFor="password">{L("Şifre", "Password")}</label>
        <input id="password" name="password" type="password" required minLength={8} className="auth-input" />
      </div>
      <div className="space-y-3 rounded-lg border border-[color:var(--border)] p-3 text-sm">
        <label className="flex items-start gap-2">
          <input type="checkbox" name="terms" required className="mt-1 size-4 shrink-0" />
          <span>
            {locale === "en" ? <>I have read and accept the <a href="/legal/uyelik-sozlesmesi" target="_blank" className="font-bold text-[color:var(--brand)] underline">Membership Agreement</a> (in Turkish).</> : <><a href="/legal/uyelik-sozlesmesi" target="_blank" className="font-bold text-[color:var(--brand)] underline">Üyelik Sözleşmesi</a>&apos;ni okudum ve kabul ediyorum.</>} <span className="text-[color:var(--danger)]">*</span>
          </span>
        </label>
        <p className="text-xs text-[color:var(--muted)]">
          {locale === "en" ? <>You can read the <a href="/legal/aydinlatma-metni" target="_blank" className="underline">KVKK Privacy Notice</a> about how your personal data is processed (in Turkish).</> : <>Kişisel verilerinin işlenmesine ilişkin <a href="/legal/aydinlatma-metni" target="_blank" className="underline">KVKK Aydınlatma Metni</a>&apos;ni okuyabilirsin.</>}
        </p>
        <fieldset className="border-t border-[color:var(--border)] pt-3">
          <legend className="text-xs font-bold text-[color:var(--muted)]">{L("İsteğe bağlı", "Optional")}</legend>
          <p className="mt-1 text-xs text-[color:var(--muted)]">
            {locale === "en" ? <span className="mb-1 block">Optional consent for campaign, discount, new content, exam schedule, lesson and service announcements through the channels you tick. The binding text is in Turkish:</span> : null}
            <span lang="tr">{MARKETING_CONSENT_TEXT}</span> <a href="/legal/acik-riza-metni" target="_blank" className="underline">{L("Açık Rıza Metni", "Explicit Consent Text")}</a>
          </p>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            {MARKETING_CHANNELS.map((c) => (
              <label key={c.key} className="flex items-center gap-2 text-xs">
                <input type="checkbox" name={c.key} className="size-4" />
                {L(c.label, c.labelEn)}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      {state.status === "error" ? <p className="text-sm font-semibold text-[color:var(--danger)]">{state.message}</p> : null}
      <button type="submit" disabled={pending} className="primary-button w-full justify-center">
        {pending ? L("Hesap oluşturuluyor…", "Creating your account…") : bookFlow ? L("Kitabım için kaydol", "Sign up for my book") : type === "teacher" ? L("Öğretmen olarak kaydol", "Sign up as a teacher") : L("Ücretsiz Denemeye Başla", "Start your free trial")}
      </button>
    </form>
  );
}
