/**
 * Consent wording and cookie-consent format, shared by the sign-up form, the profile page, the
 * cookie banner and the server. Change the wording → bump CONSENT_TEXT_VERSION, so the consent
 * log shows which text each person agreed to.
 */
export const CONSENT_TEXT_VERSION = "2026-10-11";

export const TERMS_CONSENT_TEXT = "Üyelik Sözleşmesi'ni okudum ve kabul ediyorum.";
export const MARKETING_CONSENT_TEXT =
  "Netfener'in kampanya, indirim, yeni içerik, sınav programı, ders ve hizmet duyurularını seçtiğim kanallardan göndermesine izin veriyorum. Bu onayı dilediğim zaman geri çekebilirim.";

export const MARKETING_CHANNELS = [
  { key: "marketingEmail", kind: "MARKETING_EMAIL", label: "E-posta almak istiyorum.", labelEn: "I want to receive emails." },
  { key: "marketingSms", kind: "MARKETING_SMS", label: "SMS almak istiyorum.", labelEn: "I want to receive SMS." },
  { key: "marketingPhone", kind: "MARKETING_PHONE", label: "Telefonla aranmak istiyorum.", labelEn: "I want to be called by phone." },
] as const;
export type MarketingKey = (typeof MARKETING_CHANNELS)[number]["key"];

// ---------- cookies ----------

export const COOKIE_CONSENT_NAME = "nf_cookie_consent";
/** Asked again after six months, and whenever the categories change (version). */
export const COOKIE_CONSENT_MAX_AGE = 60 * 60 * 24 * 182;
export const COOKIE_CONSENT_VERSION = 1;

export type CookieChoices = { functional: boolean; analytics: boolean; marketing: boolean };
export type CookieConsent = CookieChoices & { v: number; at: string };

export const COOKIE_CATEGORIES: { key: keyof CookieChoices | "necessary"; title: string; description: string; titleEn: string; descriptionEn: string }[] = [
  { key: "necessary", title: "Zorunlu çerezler", description: "Oturum açma, sepet, ödeme güvenliği, site dili ve çerez tercihinin kendisi. Site bunlar olmadan çalışmaz; her zaman açıktır.", titleEn: "Essential cookies", descriptionEn: "Sign-in, cart, payment security, site language and the cookie choice itself. The site does not work without them; always on." },
  { key: "functional", title: "İşlevsel çerezler", description: "Canlı destek sohbeti (Tawk.to). Kapalıyken sohbet penceresi yüklenmez; bize e-postayla ulaşabilirsin.", titleEn: "Functional cookies", descriptionEn: "Live support chat (Tawk.to). When off, the chat window does not load; you can reach us by email." },
  { key: "analytics", title: "Analitik çerezler", description: "Site kullanımını ölçen araçlar. Netfener şu anda üçüncü taraf analitik aracı kullanmıyor; eklenirse yalnızca bu izinle çalışır.", titleEn: "Analytics cookies", descriptionEn: "Tools that measure how the site is used. Netfener does not use third-party analytics at the moment; if added, they run only with this permission." },
  { key: "marketing", title: "Pazarlama çerezleri", description: "Reklam ve yeniden pazarlama araçları. Şu anda kullanılmıyor; eklenirse yalnızca bu izinle çalışır.", titleEn: "Marketing cookies", descriptionEn: "Advertising and remarketing tools. Not used at the moment; if added, they run only with this permission." },
];

export function parseCookieConsent(raw: string | undefined | null): CookieConsent | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(decodeURIComponent(raw)) as Partial<CookieConsent>;
    if (value.v !== COOKIE_CONSENT_VERSION) return null;
    return { v: value.v, at: String(value.at ?? ""), functional: value.functional === true, analytics: value.analytics === true, marketing: value.marketing === true };
  } catch {
    return null;
  }
}

export function serializeCookieConsent(choices: CookieChoices, now = new Date()) {
  const value: CookieConsent = { v: COOKIE_CONSENT_VERSION, at: now.toISOString(), ...choices };
  return encodeURIComponent(JSON.stringify(value));
}

/** Speaking Club: consent to sessions being recorded and shared on Netfener's social media (a condition of joining). */
export const SPEAKING_CLUB_CONSENT_KIND = "SPEAKING_CLUB_MEDIA";
export const SPEAKING_CLUB_CONSENT_VERSION = "2026-12-07";
export const SPEAKING_CLUB_TERMS_HREF = "/legal/speaking-club-katilim-kosullari";
export const SPEAKING_CLUB_CONSENT_TEXT =
  "Speaking Club Katılım Koşulları'nı okudum. Oturumlarda görüntümün, sesimin ve adımın (18 yaşından küçük katılımcı için velisi olarak çocuğumun) kaydedilmesine ve bu kayıtların Netfener'in resmi sosyal medya hesaplarında ve web sitesinde yayımlanmasına açık rıza veriyorum.";
