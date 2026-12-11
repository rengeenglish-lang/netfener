"use client";

import { useActionState } from "react";
import { updateProfileAction, type ProfileFormState } from "@/app/actions/profile";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

const initialState: ProfileFormState = { status: "idle" };

type ProfileFormProps = {
  name: string;
  phone: string;
  nationalId: string;
  birthDate: string;
  occupation: string;
  educationLevel: string;
};

const OCCUPATIONS = ["Öğrenci", "Öğretmen", "Mühendis", "Sağlık Çalışanı", "Kamu Yöneticisi", "Serbest Meslek", "Diğer"];
/** Stored values stay Turkish; these are only the English option labels. */
const OPTION_EN: Record<string, string> = { Öğrenci: "Student", Öğretmen: "Teacher", Mühendis: "Engineer", "Sağlık Çalışanı": "Healthcare worker", "Kamu Yöneticisi": "Public administrator", "Serbest Meslek": "Self-employed", Diğer: "Other", Lise: "High school", "Ön Lisans": "Associate degree", Lisans: "Bachelor's degree", "Yüksek Lisans": "Master's degree", Doktora: "Doctorate" };
const EDUCATION_LEVELS = ["Lise", "Ön Lisans", "Lisans", "Yüksek Lisans", "Doktora"];

export function ProfileForm({ name, phone, nationalId, birthDate, occupation, educationLevel }: ProfileFormProps) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, formAction, pending] = useActionState(updateProfileAction, initialState);

  return (
    <form action={formAction} className="dashboard-panel space-y-4">
      <div>
        <h2 className="section-title text-lg">{L("Kişisel Bilgiler", "Personal details")}</h2>
      </div>
      <div>
        <label className="label" htmlFor="name">{L("Ad Soyad", "Full name")}</label>
        <input id="name" name="name" required defaultValue={name} className="auth-input" />
      </div>
      <div>
        <label className="label" htmlFor="nationalId">{L("T.C. Kimlik Numaranız (opsiyonel)", "Turkish ID number (optional)")}</label>
        <input id="nationalId" name="nationalId" defaultValue={nationalId} inputMode="numeric" maxLength={11} className="auth-input" />
      </div>
      <div>
        <label className="label" htmlFor="phone">{L("Telefon (Gsm) Numaranız", "Mobile phone number")}</label>
        <input id="phone" name="phone" defaultValue={phone} className="auth-input" />
      </div>
      <div>
        <label className="label" htmlFor="birthDate">{L("Doğum Tarihiniz", "Date of birth")}</label>
        <input id="birthDate" name="birthDate" type="date" defaultValue={birthDate} className="auth-input" />
      </div>
      <div>
        <label className="label" htmlFor="occupation">{L("Mesleğiniz", "Occupation")}</label>
        <select id="occupation" name="occupation" defaultValue={occupation} className="auth-input">
          <option value="">{L("Seçiniz", "Select")}</option>
          {OCCUPATIONS.map((item) => (
            <option key={item} value={item}>{locale === "en" ? OPTION_EN[item] ?? item : item}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="educationLevel">{L("Eğitim Durumunuz", "Education")}</label>
        <select id="educationLevel" name="educationLevel" defaultValue={educationLevel} className="auth-input">
          <option value="">{L("Seçiniz", "Select")}</option>
          {EDUCATION_LEVELS.map((item) => (
            <option key={item} value={item}>{locale === "en" ? OPTION_EN[item] ?? item : item}</option>
          ))}
        </select>
      </div>

      {state.status === "error" ? <p className="text-sm font-semibold text-[color:var(--danger)]">{state.message}</p> : null}
      {state.status === "success" ? <p className="text-sm font-semibold text-[color:var(--success)]">{state.message}</p> : null}

      <button type="submit" disabled={pending} className="primary-button w-full justify-center">
        {pending ? "Kaydediliyor…" : "Kaydet →"}
      </button>
    </form>
  );
}
