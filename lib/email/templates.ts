/**
 * Account and order emails (password reset, verification, welcome, orders, reminders). Pure — no
 * DB, no network — so the wording and links are unit-tested; delivery lives in
 * server/email/transactional.ts. Coaching emails keep their own templates in lib/coaching/email.ts.
 */
import { BANK_IBAN } from "@/lib/bank-transfer";

export type EmailContent = { subject: string; html: string; text: string };

const GREEN = "#0b6b3a";
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

type Frame = {
  heading: string;
  intro: string[];
  rows?: { label: string; value: string }[];
  cta?: { label: string; href: string };
  outro?: string[];
  siteUrl: string;
  /** Why the person got this email; shown small at the bottom. */
  footer: string;
  unsubscribe?: { label: string; href: string };
  lang?: "tr" | "en";
};

function frame(f: Frame): { html: string; text: string } {
  const p = (s: string) => `<p style="margin:0 0 14px;font-size:16px;line-height:24px;color:#10291c">${esc(s)}</p>`;
  const rows = f.rows?.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 18px;border:1px solid #d8e8dd;border-radius:12px">${f.rows
        .map((r, i) => `<tr><td style="padding:10px 14px;font-size:14px;color:#55665c;${i ? "border-top:1px solid #d8e8dd;" : ""}">${esc(r.label)}</td><td style="padding:10px 14px;font-size:14px;font-weight:700;color:#10291c;text-align:right;${i ? "border-top:1px solid #d8e8dd;" : ""}">${esc(r.value)}</td></tr>`)
        .join("")}</table>`
    : "";
  const cta = f.cta
    ? `<p style="margin:22px 0 18px"><a href="${esc(f.cta.href)}" style="display:inline-block;background:${GREEN};color:#ffffff;font-weight:700;font-size:15px;padding:12px 22px;border-radius:10px;text-decoration:none">${esc(f.cta.label)}</a></p>`
    : "";
  const unsubscribe = f.unsubscribe ? `<br><a href="${esc(f.unsubscribe.href)}" style="color:#55665c">${esc(f.unsubscribe.label)}</a>` : "";
  const html = `<!doctype html><html lang="${f.lang ?? "tr"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(f.heading)}</title></head>
<body style="margin:0;padding:0;background:#f6faf7;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6faf7"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #d8e8dd;border-radius:16px">
<tr><td style="padding:22px 28px;border-bottom:1px solid #d8e8dd"><a href="${esc(f.siteUrl)}" style="font-size:20px;font-weight:700;color:${GREEN};text-decoration:none">Netfener</a></td></tr>
<tr><td style="padding:26px 28px 8px">
<h1 style="margin:0 0 16px;font-size:22px;line-height:28px;color:#10291c">${esc(f.heading)}</h1>
${f.intro.map(p).join("")}${rows}${cta}${(f.outro ?? []).map(p).join("")}
</td></tr>
<tr><td style="padding:18px 28px 24px;font-size:12px;line-height:18px;color:#55665c">${esc(f.footer)}${unsubscribe}</td></tr>
</table></td></tr></table></body></html>`;
  const text = [
    f.heading,
    "",
    ...f.intro,
    ...(f.rows?.length ? ["", ...f.rows.map((r) => `${r.label}: ${r.value}`)] : []),
    ...(f.cta ? ["", `${f.cta.label}: ${f.cta.href}`] : []),
    ...(f.outro?.length ? ["", ...f.outro] : []),
    "",
    "--",
    f.footer,
    ...(f.unsubscribe ? [`${f.unsubscribe.label}: ${f.unsubscribe.href}`] : []),
  ].join("\n");
  return { html, text };
}

const ACCOUNT_FOOTER = "Bu e-postayı Netfener hesabınla ilgili bir işlem yapıldığı için aldın.";
const ORDER_FOOTER = "Bu e-postayı Netfener'de verdiğin sipariş için aldın.";
const firstName = (name: string) => name.trim().split(/\s+/)[0] || name;

function renderBookWelcomeEmailTr(input: { name: string; title: string; verifyUrl: string; siteUrl: string }): EmailContent {
  return { subject: `${input.title} — kitabın Netfener'de hazır`, ...frame({
    heading: `Kitabın hazır, ${firstName(input.name)}!`,
    intro: [`${input.title} hesabındaki Kitaplarım alanına kaydedildi.`, "Aşağıdaki bağlantı e-posta adresini doğrular, güvenli girişini tamamlar ve seni kitabının bulunduğu panele götürür."],
    cta: { label: "E-postamı doğrula ve kitabımı aç", href: input.verifyUrl },
    outro: ["Panelinden online okuyabilir, PDF indirebilir veya ücretli basılı kitap seçeneklerini inceleyebilirsin.", "Bu bağlantı 30 dakika geçerlidir ve bir kez kullanılabilir. Bağlantıyı kimseyle paylaşma. Bu işlemi sen yapmadıysan e-postayı yok say."],
    siteUrl: input.siteUrl, footer: ACCOUNT_FOOTER,
  }) };
}

const tl = (amount: number) =>
  new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", minimumFractionDigits: 2 }).format(amount);

const when = (date: Date) =>
  new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).format(date);

/** Sent right after registration: welcome plus the verification link, in one email. */
function renderWelcomeVerifyEmailTr(input: { name: string; verifyUrl: string; siteUrl: string }): EmailContent {
  const subject = "Netfener'e hoş geldin — e-posta adresini doğrula";
  return {
    subject,
    ...frame({
      heading: `Hoş geldin, ${firstName(input.name)}!`,
      intro: [
        "Netfener hesabın oluşturuldu. Son bir adım kaldı: aşağıdaki düğmeye tıklayarak bu e-posta adresinin sana ait olduğunu doğrula.",
        "Doğrulama, şifreni unutursan hesabına geri dönebilmen için gerekli.",
      ],
      cta: { label: "E-posta adresimi doğrula", href: input.verifyUrl },
      outro: [
        "Başlamak için önerimiz: Seviye Tespit Sınavı'nı çöz, sonra Ücretsiz Koçluk planını oluştur.",
        "Bu bağlantı 7 gün geçerlidir. Hesabı sen oluşturmadıysan bu e-postayı yok sayabilirsin.",
      ],
      siteUrl: input.siteUrl,
      footer: ACCOUNT_FOOTER,
    }),
  };
}

/** Sent when a student asks for a new verification link. */
function renderVerifyEmailTr(input: { name: string; verifyUrl: string; siteUrl: string }): EmailContent {
  const subject = "E-posta adresini doğrula";
  return {
    subject,
    ...frame({
      heading: subject,
      intro: [`Merhaba ${firstName(input.name)}, Netfener hesabının e-posta adresini doğrulamak için aşağıdaki düğmeye tıkla.`],
      cta: { label: "E-posta adresimi doğrula", href: input.verifyUrl },
      outro: ["Bu bağlantı 7 gün geçerlidir. Bu isteği sen yapmadıysan bu e-postayı yok sayabilirsin."],
      siteUrl: input.siteUrl,
      footer: ACCOUNT_FOOTER,
    }),
  };
}

/** Sent after a first Google sign-in: the address is already verified by Google. */
function renderWelcomeEmailTr(input: { name: string; siteUrl: string }): EmailContent {
  const subject = "Netfener'e hoş geldin";
  return {
    subject,
    ...frame({
      heading: `Hoş geldin, ${firstName(input.name)}!`,
      intro: [
        "Netfener hesabın hazır. Sınavına göre çalışma planını oluşturmak için Seviye Tespit Sınavı'nı çözebilir, ardından Ücretsiz Koçluk ile haftalık planını alabilirsin.",
      ],
      cta: { label: "Çalışma alanıma git", href: `${input.siteUrl}/dashboard` },
      outro: ["Sorun olursa bu e-postayı yanıtlaman yeterli; destek ekibimize ulaşır."],
      siteUrl: input.siteUrl,
      footer: ACCOUNT_FOOTER,
    }),
  };
}

function renderPasswordResetEmailTr(input: { name: string; resetUrl: string; siteUrl: string }): EmailContent {
  const subject = "Netfener şifre sıfırlama";
  return {
    subject,
    ...frame({
      heading: "Şifreni sıfırla",
      intro: [`Merhaba ${firstName(input.name)}, hesabın için şifre sıfırlama isteği aldık. Yeni şifreni belirlemek için aşağıdaki düğmeye tıkla.`],
      cta: { label: "Yeni şifre belirle", href: input.resetUrl },
      outro: [
        "Bu bağlantı 1 saat geçerlidir ve yalnızca bir kez kullanılabilir.",
        "Bu isteği sen yapmadıysan bu e-postayı yok sayabilirsin; şifren değişmez.",
      ],
      siteUrl: input.siteUrl,
      footer: ACCOUNT_FOOTER,
    }),
  };
}

export type OrderSummary = {
  id: string;
  name: string;
  items: { title: string; quantity: number; lineTotal: number }[];
  total: number;
};

const orderNo = (id: string) => id.slice(-8).toUpperCase();
const itemRows = (o: OrderSummary) => [
  ...o.items.map((i) => ({ label: i.quantity > 1 ? `${i.title} × ${i.quantity}` : i.title, value: tl(i.lineTotal) })),
  { label: "Toplam", value: tl(o.total) },
];

/** Havale/EFT order placed: how to pay. */
function renderOrderAwaitingTransferEmailTr(input: { order: OrderSummary; paymentUrl: string; siteUrl: string }): EmailContent {
  const o = input.order;
  const subject = `Siparişin alındı (#${orderNo(o.id)}) — havale bilgileri`;
  return {
    subject,
    ...frame({
      heading: "Siparişin alındı",
      intro: [
        `Merhaba ${firstName(o.name)}, siparişin bize ulaştı. Ödemeyi havale veya EFT ile yaptığında erişimin açılacak.`,
        `IBAN: ${BANK_IBAN}`,
        `Açıklama kısmına sipariş numaranı yaz: ${orderNo(o.id)}`,
      ],
      rows: itemRows(o),
      cta: { label: "Ödeme bilgilerini gör", href: input.paymentUrl },
      outro: ["Alıcı adı ödeme sayfasında yer alır. Ödemen doğrulandığında sana ayrıca e-posta göndereceğiz."],
      siteUrl: input.siteUrl,
      footer: ORDER_FOOTER,
    }),
  };
}

/** Payment confirmed (card capture or havale approved by staff). */
function renderOrderPaidEmailTr(input: { order: OrderSummary; viaTransfer: boolean; accessUrl: string; siteUrl: string }): EmailContent {
  const o = input.order;
  const subject = input.viaTransfer ? `Havalen onaylandı — siparişin hazır (#${orderNo(o.id)})` : `Ödemen alındı — siparişin hazır (#${orderNo(o.id)})`;
  return {
    subject,
    ...frame({
      heading: input.viaTransfer ? "Havalen onaylandı" : "Ödemen alındı",
      intro: [`Merhaba ${firstName(o.name)}, ${input.viaTransfer ? "havale/EFT ödemen doğrulandı" : "ödemen başarıyla alındı"}. Satın aldıkların hesabında hazır.`],
      rows: itemRows(o),
      cta: { label: "Satın aldıklarıma git", href: input.accessUrl },
      // Customers get no receipt; their purchases are listed in Siparişlerim. Receipts stay with the admin team.
      outro: ["Satın aldıklarını hesabındaki Siparişlerim bölümünde (satın alma geçmişi) görebilirsin.", "Basılı kitap siparişlerinde kargo bilgisi ayrıca iletilir."],
      siteUrl: input.siteUrl,
      footer: ORDER_FOOTER,
    }),
  };
}

function renderSessionReminderEmailTr(input: {
  name: string;
  title: string;
  startsAt: Date;
  soon: boolean;
  meetingUrl: string | null;
  siteUrl: string;
}): EmailContent {
  const subject = input.soon ? `Dersin birazdan başlıyor: ${input.title}` : `Yarın dersin var: ${input.title}`;
  return {
    subject,
    ...frame({
      heading: input.soon ? "Dersin birazdan başlıyor" : "Yaklaşan dersin",
      intro: [`Merhaba ${firstName(input.name)}, ${input.title} dersin ${when(input.startsAt)} (Türkiye saati) başlıyor.`],
      cta: input.meetingUrl ? { label: "Derse katıl", href: input.meetingUrl } : { label: "Canlı derslerimi aç", href: `${input.siteUrl}/dashboard/live-sessions` },
      outro: input.meetingUrl ? ["Bağlantı ders saatinden birkaç dakika önce açılır. Ders bağlantısını Canlı Derslerim sayfasında da bulabilirsin."] : [],
      siteUrl: input.siteUrl,
      footer: "Bu e-postayı kayıtlı olduğun canlı ders için aldın.",
    }),
  };
}

function renderCartReminderEmailTr(input: { name: string; items: { title: string; price: number }[]; siteUrl: string; unsubscribeUrl: string }): EmailContent {
  const subject = "Sepetinde seni bekleyenler var";
  return {
    subject,
    ...frame({
      heading: "Sepetini unutma",
      intro: [`Merhaba ${firstName(input.name)}, sepetine eklediğin ürünler hâlâ seni bekliyor.`],
      rows: input.items.slice(0, 6).map((i) => ({ label: i.title, value: tl(i.price) })),
      cta: { label: "Sepetime git", href: `${input.siteUrl}/cart` },
      outro: ["Sorun mu yaşadın? Bu e-postayı yanıtla, yardımcı olalım."],
      siteUrl: input.siteUrl,
      footer: "Bu e-postayı Netfener sepetinde ürün bıraktığın için aldın.",
      unsubscribe: { label: "Sepet hatırlatmalarını kapat", href: input.unsubscribeUrl },
    }),
  };
}

/** The discount wheel's prize, sent as soon as it is confirmed, with the link that applies it. */
export function renderWheelPrizeEmail(input: { prizeTitle: string; code: string; claimUrl: string; expiresAt: Date; freePass: boolean; siteUrl: string }, locale: EmailLocale = "tr"): EmailContent {
  const date = input.expiresAt.toLocaleDateString(locale === "en" ? "en-GB" : "tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "long", year: "numeric" });
  if (locale === "en") {
    const { html, text } = frame({
      heading: `You won: ${input.prizeTitle}`,
      intro: ["Hello,", `Your prize from the Netfener wheel is confirmed: ${input.prizeTitle}. Open the link below and it is applied for you${input.freePass ? " (sign in or create a free account first)" : ": the discount goes straight into your cart"}.`],
      rows: [{ label: "Your code", value: input.code }, { label: "Valid until", value: date }],
      cta: { label: input.freePass ? "Claim my free access" : "Apply my discount", href: input.claimUrl },
      outro: ["The code works once. You can also type it yourself in the cart or on Testlerim."],
      siteUrl: input.siteUrl,
      footer: "You received this email because you spun the Netfener discount wheel with this address.",
      lang: "en",
    });
    return { subject: `Your Netfener prize: ${input.prizeTitle}`, html, text };
  }
  const { html, text } = frame({
    heading: `Kazandın: ${input.prizeTitle}`,
    intro: ["Merhaba,", `Netfener çarkındaki ödülün onaylandı: ${input.prizeTitle}. Aşağıdaki bağlantıyı aç, ödülün senin için uygulansın${input.freePass ? " (önce giriş yap ya da ücretsiz hesap aç)" : ": indirim doğrudan sepetine eklenir"}.`],
    rows: [{ label: "Kodun", value: input.code }, { label: "Son kullanma", value: date }],
    cta: { label: input.freePass ? "Ücretsiz erişimimi al" : "İndirimimi uygula", href: input.claimUrl },
    outro: ["Kod bir kez kullanılabilir. İstersen kodu sepette ya da Testlerim sayfasında kendin de yazabilirsin."],
    siteUrl: input.siteUrl,
    footer: "Bu e-postayı Netfener indirim çarkını bu adresle çevirdiğin için aldın.",
  });
  return { subject: `Netfener ödülün: ${input.prizeTitle}`, html, text };
}

/** An AP practice mock was marked. Only a link: the score is shown after signing in. */
export function renderApMarkedEmail(input: { name: string; mockTitle: string; resultUrl: string; siteUrl: string }, locale: EmailLocale = "en"): EmailContent {
  if (locale === "tr") {
    const { html, text } = frame({
      heading: "AP denemen değerlendirildi",
      intro: [`Merhaba ${firstName(input.name)},`, `Öğretmenin "${input.mockTitle}" denemeni değerlendirdi. Sonucunu görmek için giriş yap.`],
      cta: { label: "Sonucunu gör", href: input.resultUrl },
      siteUrl: input.siteUrl,
      footer: "Bu e-postayı Netfener’de bir AP deneme sınavına girdiğin için aldın.",
    });
    return { subject: "AP denemen değerlendirildi", html, text };
  }
  const { html, text } = frame({
    heading: "Your AP mock has been marked",
    intro: [`Hello ${firstName(input.name)},`, `Your teacher has marked "${input.mockTitle}". Sign in to see your result.`],
    cta: { label: "View your result", href: input.resultUrl },
    siteUrl: input.siteUrl,
    footer: "You received this email because you took an AP practice mock on Netfener.",
  });
  return { subject: "Your AP mock has been marked", html, text };
}

/**
 * A teacher created the student's account (AP "Add students"). Carries the verification link; the
 * password is never in the email, the teacher gives it to the student.
 */
export function renderTeacherCreatedAccountEmail(input: { name: string; teacherName: string; email: string; verifyUrl: string; signInUrl: string; siteUrl: string }, locale: EmailLocale = "en"): EmailContent {
  if (locale === "tr") {
    const { html, text } = frame({
      heading: "Başlamak için e-postanı doğrula",
      intro: [
        `Merhaba ${firstName(input.name)},`,
        `Öğretmenin ${input.teacherName}, AP deneme sınavları için sana bir Netfener hesabı oluşturdu. Bu e-posta adresi ve öğretmeninin verdiği şifreyle giriş yap.`,
        "AP denemelerini veya panelini açabilmek için önce bu e-posta adresinin sana ait olduğunu onayla. Bu önemli: yeni bir deneme hazır olduğunda, sonuçların çıktığında ve hesabınla ilgili diğer konularda sana bu adresten haber veririz; şifreni unutursan hesabına dönmenin tek yolu da budur.",
      ],
      rows: [{ label: "Giriş e-postan", value: input.email }],
      cta: { label: "E-posta adresimi doğrula", href: input.verifyUrl },
      outro: [`Sonra ${input.signInUrl} adresinden giriş yap. Şifreni istediğin zaman Hesap bölümünden değiştirebilirsin.`, "Bu bağlantı 7 gün geçerlidir. Bu öğretmeni tanımıyorsan bu e-postayı yok sayabilirsin."],
      siteUrl: input.siteUrl,
      footer: "Bu e-postayı, bir Netfener öğretmeni bu adresle hesap oluşturduğu için aldın.",
    });
    return { subject: `${input.teacherName} Netfener hesabını oluşturdu: e-postanı doğrula`, html, text };
  }
  const subject = `${input.teacherName} created your Netfener account: verify your email`;
  const { html, text } = frame({
    heading: "Verify your email to start",
    intro: [
      `Hello ${firstName(input.name)},`,
      `Your teacher ${input.teacherName} created a Netfener account for you for AP practice mocks. Sign in with this email address and the password your teacher gave you.`,
      "Before you can open your AP mocks or your dashboard, confirm this email address is yours. This matters: we use it to tell you when a new mock is ready for you, when your results are out, and about anything else on your account, and it is the only way back in if you forget your password.",
    ],
    rows: [{ label: "Your sign-in email", value: input.email }],
    cta: { label: "Verify my email address", href: input.verifyUrl },
    outro: [`Then sign in at ${input.signInUrl}. You can change your password any time under Account.`, "This link is valid for 7 days. If you don't know this teacher, you can ignore this email."],
    siteUrl: input.siteUrl,
    footer: "You received this email because a Netfener teacher created an account with this address.",
    lang: "en",
  });
  return { subject, html, text };
}

/** A new AP mock was published for a subject the student added. */
export function renderApNewMockEmail(input: { name: string; mockTitle: string; subjectName: string; mockUrl: string; siteUrl: string }, locale: EmailLocale = "en"): EmailContent {
  if (locale === "tr") {
    const { html, text } = frame({
      heading: "Yeni bir AP denemesi hazır",
      intro: [`Merhaba ${firstName(input.name)},`, `"${input.mockTitle}" artık ${input.subjectName} için açık. Tek oturumda çözebileceğin bir zamanda giriş yap.`],
      cta: { label: "Denemeyi aç", href: input.mockUrl },
      siteUrl: input.siteUrl,
      footer: "Bu e-postayı Netfener’de bu AP dersini eklediğin için aldın.",
    });
    return { subject: `Yeni ${input.subjectName} denemesi: ${input.mockTitle}`, html, text };
  }
  const subject = `New ${input.subjectName} mock: ${input.mockTitle}`;
  const { html, text } = frame({
    heading: "A new AP mock is ready",
    intro: [`Hello ${firstName(input.name)},`, `"${input.mockTitle}" is now open for ${input.subjectName}. Sign in when you have time to take it in one sitting.`],
    cta: { label: "Open the mock", href: input.mockUrl },
    siteUrl: input.siteUrl,
    footer: "You received this email because you added this AP subject on Netfener.",
    lang: "en",
  });
  return { subject, html, text };
}

/* ---------- English versions, used when the recipient's account language is English ---------- */
const ACCOUNT_FOOTER_EN = "You received this email because of an action on your Netfener account.";
const ORDER_FOOTER_EN = "You received this email because of an order you placed on Netfener.";
const tlEn = (amount: number) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "TRY", minimumFractionDigits: 2 }).format(amount);
const whenEn = (date: Date) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Istanbul", weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).format(date);
const itemRowsEn = (o: OrderSummary) => [
  ...o.items.map((i) => ({ label: i.quantity > 1 ? `${i.title} × ${i.quantity}` : i.title, value: tlEn(i.lineTotal) })),
  { label: "Total", value: tlEn(o.total) },
];

function renderBookWelcomeEmailEn(input: { name: string; title: string; verifyUrl: string; siteUrl: string }): EmailContent {
  return { subject: `${input.title} — your book is ready on Netfener`, ...frame({
    heading: `Your book is ready, ${firstName(input.name)}!`,
    intro: [`${input.title} was saved to My Books in your account.`, "The link below verifies your email address, completes your secure sign-in and takes you to the panel with your book."],
    cta: { label: "Verify my email and open my book", href: input.verifyUrl },
    outro: ["From your panel you can read online, download the PDF or look at paid printed copies.", "This link is valid for 30 minutes and can be used once. Don't share it with anyone. If you didn't do this, ignore this email."],
    siteUrl: input.siteUrl, footer: ACCOUNT_FOOTER_EN, lang: "en",
  }) };
}

function renderWelcomeVerifyEmailEn(input: { name: string; verifyUrl: string; siteUrl: string }): EmailContent {
  return {
    subject: "Welcome to Netfener — verify your email address",
    ...frame({
      heading: `Welcome, ${firstName(input.name)}!`,
      intro: ["Your Netfener account was created. One last step: click the button below to confirm this email address is yours.", "Verification lets you get back into your account if you forget your password."],
      cta: { label: "Verify my email address", href: input.verifyUrl },
      outro: ["Our suggestion to start: take the Placement Test, then create your Free Coaching plan.", "This link is valid for 7 days. If you didn't create the account, you can ignore this email."],
      siteUrl: input.siteUrl, footer: ACCOUNT_FOOTER_EN, lang: "en",
    }),
  };
}

function renderVerifyEmailEn(input: { name: string; verifyUrl: string; siteUrl: string }): EmailContent {
  const subject = "Verify your email address";
  return {
    subject,
    ...frame({
      heading: subject,
      intro: [`Hello ${firstName(input.name)}, click the button below to verify the email address of your Netfener account.`],
      cta: { label: "Verify my email address", href: input.verifyUrl },
      outro: ["This link is valid for 7 days. If you didn't ask for this, you can ignore this email."],
      siteUrl: input.siteUrl, footer: ACCOUNT_FOOTER_EN, lang: "en",
    }),
  };
}

function renderWelcomeEmailEn(input: { name: string; siteUrl: string }): EmailContent {
  return {
    subject: "Welcome to Netfener",
    ...frame({
      heading: `Welcome, ${firstName(input.name)}!`,
      intro: ["Your Netfener account is ready. To build a study plan for your exam, take the Placement Test, then get your weekly plan with Free Coaching."],
      cta: { label: "Go to my study space", href: `${input.siteUrl}/dashboard` },
      outro: ["If anything goes wrong, just reply to this email; it reaches our support team."],
      siteUrl: input.siteUrl, footer: ACCOUNT_FOOTER_EN, lang: "en",
    }),
  };
}

function renderPasswordResetEmailEn(input: { name: string; resetUrl: string; siteUrl: string }): EmailContent {
  return {
    subject: "Netfener password reset",
    ...frame({
      heading: "Reset your password",
      intro: [`Hello ${firstName(input.name)}, we received a request to reset your account password. Click the button below to set a new password.`],
      cta: { label: "Set a new password", href: input.resetUrl },
      outro: ["This link is valid for 1 hour and can be used only once.", "If you didn't ask for this, you can ignore this email; your password won't change."],
      siteUrl: input.siteUrl, footer: ACCOUNT_FOOTER_EN, lang: "en",
    }),
  };
}

function renderOrderAwaitingTransferEmailEn(input: { order: OrderSummary; paymentUrl: string; siteUrl: string }): EmailContent {
  const o = input.order;
  return {
    subject: `Your order was received (#${orderNo(o.id)}) — bank transfer details`,
    ...frame({
      heading: "Your order was received",
      intro: [`Hello ${firstName(o.name)}, we received your order. Your access opens once you pay by bank transfer (havale/EFT).`, `IBAN: ${BANK_IBAN}`, `Write your order number in the description: ${orderNo(o.id)}`],
      rows: itemRowsEn(o),
      cta: { label: "See the payment details", href: input.paymentUrl },
      outro: ["The recipient name is on the payment page. We'll email you again when your payment is verified."],
      siteUrl: input.siteUrl, footer: ORDER_FOOTER_EN, lang: "en",
    }),
  };
}

function renderOrderPaidEmailEn(input: { order: OrderSummary; viaTransfer: boolean; accessUrl: string; siteUrl: string }): EmailContent {
  const o = input.order;
  return {
    subject: input.viaTransfer ? `Your transfer was confirmed — your order is ready (#${orderNo(o.id)})` : `Payment received — your order is ready (#${orderNo(o.id)})`,
    ...frame({
      heading: input.viaTransfer ? "Your transfer was confirmed" : "Payment received",
      intro: [`Hello ${firstName(o.name)}, ${input.viaTransfer ? "your bank transfer was verified" : "your payment was received"}. What you bought is ready in your account.`],
      rows: itemRowsEn(o),
      cta: { label: "Go to my purchases", href: input.accessUrl },
      outro: ["You can see what you bought under My Orders in your account (purchase history).", "For printed book orders, shipping details are sent separately."],
      siteUrl: input.siteUrl, footer: ORDER_FOOTER_EN, lang: "en",
    }),
  };
}

function renderSessionReminderEmailEn(input: { name: string; title: string; startsAt: Date; soon: boolean; meetingUrl: string | null; siteUrl: string }): EmailContent {
  return {
    subject: input.soon ? `Your lesson starts soon: ${input.title}` : `You have a lesson tomorrow: ${input.title}`,
    ...frame({
      heading: input.soon ? "Your lesson starts soon" : "Your upcoming lesson",
      intro: [`Hello ${firstName(input.name)}, your ${input.title} lesson starts ${whenEn(input.startsAt)} (Turkey time).`],
      cta: input.meetingUrl ? { label: "Join the lesson", href: input.meetingUrl } : { label: "Open my live lessons", href: `${input.siteUrl}/dashboard/live-sessions` },
      outro: input.meetingUrl ? ["The link opens a few minutes before the lesson. You can also find it on the My Live Lessons page."] : [],
      siteUrl: input.siteUrl, footer: "You received this email for a live lesson you're enrolled in.", lang: "en",
    }),
  };
}

function renderCartReminderEmailEn(input: { name: string; items: { title: string; price: number }[]; siteUrl: string; unsubscribeUrl: string }): EmailContent {
  return {
    subject: "Items are waiting in your cart",
    ...frame({
      heading: "Don't forget your cart",
      intro: [`Hello ${firstName(input.name)}, the items you added to your cart are still waiting for you.`],
      rows: input.items.slice(0, 6).map((i) => ({ label: i.title, value: tlEn(i.price) })),
      cta: { label: "Go to my cart", href: `${input.siteUrl}/cart` },
      outro: ["Having trouble? Reply to this email and we'll help."],
      siteUrl: input.siteUrl, footer: "You received this email because you left items in your Netfener cart.", lang: "en",
      unsubscribe: { label: "Turn off cart reminders", href: input.unsubscribeUrl },
    }),
  };
}

type EmailLocale = "tr" | "en";
export function renderBookWelcomeEmail(input: Parameters<typeof renderBookWelcomeEmailTr>[0], locale: EmailLocale = "tr"): EmailContent {
  return locale === "en" ? renderBookWelcomeEmailEn(input) : renderBookWelcomeEmailTr(input);
}
export function renderWelcomeVerifyEmail(input: Parameters<typeof renderWelcomeVerifyEmailTr>[0], locale: EmailLocale = "tr"): EmailContent {
  return locale === "en" ? renderWelcomeVerifyEmailEn(input) : renderWelcomeVerifyEmailTr(input);
}
export function renderVerifyEmail(input: Parameters<typeof renderVerifyEmailTr>[0], locale: EmailLocale = "tr"): EmailContent {
  return locale === "en" ? renderVerifyEmailEn(input) : renderVerifyEmailTr(input);
}
export function renderWelcomeEmail(input: Parameters<typeof renderWelcomeEmailTr>[0], locale: EmailLocale = "tr"): EmailContent {
  return locale === "en" ? renderWelcomeEmailEn(input) : renderWelcomeEmailTr(input);
}
export function renderPasswordResetEmail(input: Parameters<typeof renderPasswordResetEmailTr>[0], locale: EmailLocale = "tr"): EmailContent {
  return locale === "en" ? renderPasswordResetEmailEn(input) : renderPasswordResetEmailTr(input);
}
export function renderOrderAwaitingTransferEmail(input: Parameters<typeof renderOrderAwaitingTransferEmailTr>[0], locale: EmailLocale = "tr"): EmailContent {
  return locale === "en" ? renderOrderAwaitingTransferEmailEn(input) : renderOrderAwaitingTransferEmailTr(input);
}
export function renderOrderPaidEmail(input: Parameters<typeof renderOrderPaidEmailTr>[0], locale: EmailLocale = "tr"): EmailContent {
  return locale === "en" ? renderOrderPaidEmailEn(input) : renderOrderPaidEmailTr(input);
}
export function renderSessionReminderEmail(input: Parameters<typeof renderSessionReminderEmailTr>[0], locale: EmailLocale = "tr"): EmailContent {
  return locale === "en" ? renderSessionReminderEmailEn(input) : renderSessionReminderEmailTr(input);
}
export function renderCartReminderEmail(input: Parameters<typeof renderCartReminderEmailTr>[0], locale: EmailLocale = "tr"): EmailContent {
  return locale === "en" ? renderCartReminderEmailEn(input) : renderCartReminderEmailTr(input);
}

/** A free level test result, sent to the address the visitor typed under their result. */
export function renderLevelResultEmail(
  input: { testName: string; correct: number; total: number; cefr: string | null; topics: { name: string; correct: number; total: number }[]; retakeUrl: string; registerUrl: string; siteUrl: string },
  locale: EmailLocale = "tr",
): EmailContent {
  const en = locale === "en";
  const percent = input.total ? Math.round((input.correct / input.total) * 100) : 0;
  const rows = [
    ...(input.cefr ? [{ label: en ? "Estimated CEFR level" : "Tahmini CEFR seviyesi", value: input.cefr }] : []),
    { label: en ? "Correct answers" : "Doğru cevap", value: `${input.correct} / ${input.total} (%${percent})` },
    ...input.topics.slice(0, 12).map((t) => ({ label: t.name, value: `${t.correct} / ${t.total}` })),
  ];
  const { html, text } = frame({
    heading: en ? `Your ${input.testName} result` : `${input.testName} sonucun`,
    intro: en
      ? ["Hello,", `Here is the result of the free ${input.testName} you took on Netfener.`]
      : ["Merhaba,", `Netfener'de çözdüğün ücretsiz ${input.testName} sonucun aşağıda.`],
    rows,
    cta: { label: en ? "Create a free account and get a study plan" : "Ücretsiz hesap aç, çalışma planını al", href: input.registerUrl },
    outro: en
      ? ["This short test is an estimate, not an official certificate.", `Want to try again? ${input.retakeUrl}`]
      : ["Bu kısa test bir tahmindir; resmî bir sertifika değildir.", `Tekrar çözmek istersen: ${input.retakeUrl}`],
    siteUrl: input.siteUrl,
    footer: en ? "You received this email because you asked for your level test result to be sent to this address." : "Bu e-postayı seviye testi sonucunun bu adrese gönderilmesini istediğin için aldın.",
    lang: en ? "en" : "tr",
  });
  return { subject: en ? `Your Netfener ${input.testName} result` : `Netfener ${input.testName} sonucun`, html, text };
}
