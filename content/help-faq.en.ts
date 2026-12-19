import { HELP_FAQ, type FaqCategory } from "./help-faq";

/**
 * Help Desk FAQ in English, for visitors who switch the site to EN. Same sections in the same order
 * as content/help-faq.ts, with the same questions in the same order (tests/help-faq-en.test.ts
 * checks the shape): change both files together. Button names quote the screens as they are.
 */
const EN: Record<string, { title: string; items: { q: string; a: string }[] }> = {
  hesap: {
    title: "Account and Membership",
    items: [
      { q: "How do I sign up?", a: "Click the “Üye Ol” (Sign up) button at the top right, enter your name, email address and a password, and your account is ready in seconds. Membership is free." },
      { q: "How do I change my account details and password?", a: "After signing in, go to Çalışma Alanım → Hesap bilgilerim (My account details), where you can update your name, phone and education details and change your password." },
      { q: "I forgot my password. What should I do?", a: "Click the “Şifremi unuttum” (Forgot my password) link on the sign-in page and enter your registered email address. We send you a password reset link that is valid for 1 hour. If the email does not arrive, check your spam folder or write to us through live support." },
      { q: "Why was I signed out?", a: "For your security, sessions end automatically after 8 hours. When you sign in again you can carry on where you left off; unfinished exams are not lost." },
      { q: "Can I delete my account?", a: "Yes. Just send your account deletion request to the Help Desk. Your personal data is deleted under KVKK (the Turkish data protection law), except what we must keep by law." },
    ],
  },
  planlar: {
    title: "Plans",
    items: [
      { q: "Which plans are there, and how do they differ?", a: "Free plan (for life): the first lesson of the exam you choose, the first mock of every exam, 1 live lesson and 1 Speaking Club session, the Dictionary, Thesaurus and Vocabulary Engine. Pro (monthly): all lessons, practice questions and mocks; 2 live lessons, 2 Speaking Club sessions, 2 writing checks and 2 speaking checks a month. Premium (monthly): 4 live lessons and 4 Speaking Club sessions a month, unlimited writing and speaking checks, and 2 e-books online a month. Gold (monthly, per person): everything in Premium, for each person in the family." },
      { q: "When does my plan start and end?", a: "Your plan starts as soon as your payment is approved. Its length is counted in calendar months (for example, a 1-month plan that starts on 15 March ends on 15 April). You can see your end date on the Deneme Sınavı (Mock Exam) and İlerleme Raporu (Progress Report) pages." },
      { q: "Does my plan renew automatically?", a: "No. Plans are one-off payments; nothing is charged to your card automatically. If you buy the same plan again before it ends, the new period is added to the end of your current one." },
      { q: "Can I upgrade my plan?", a: "Yes. As soon as you buy a higher plan from the plan cards on the Deneme Sınavı (Mock Exam) page, all its features open. The remaining time is not partly refunded or credited; the higher plan starts with its own period." },
      { q: "How are the 10 mocks in the Starter plan counted?", a: "Each time you start a new mock you use one; solving the same mock again also counts as a new start. Continuing a mock you left half-way does not use one. You can see how many you have left on the Deneme Sınavı (Mock Exam) page." },
      { q: "How do I use the free live lessons in the Premium plan?", a: "Choose a lesson time from the group lessons timetable; on the lesson page you will see the “Premium planınla ücretsiz katıl” (Join free with your Premium plan) button. The speaking club, systematic live lesson and live lesson of your choice can each be used once, for a one-month period. If you want to stay in the group after the free month, you can continue with monthly payments." },
      { q: "Do lessons cost money?", a: "You can view the first lesson of every exam as a free preview. Access to all lessons is included in every Pro and Premium plan." },
    ],
  },
  odemeler: {
    title: "Payments",
    items: [
      { q: "Which payment methods can I use?", a: "You can pay by credit/debit card or bank transfer. Card payments are processed through our secure payment provider; your card details are not stored on our systems. Prices are shown in Turkish lira, VAT included. For card payments, the amount is charged in US dollars at the current exchange rate for the TL price shown; your bank may also add an exchange difference or a transaction fee." },
      { q: "How does paying by bank transfer work?", a: "When you choose “Banka Havalesi” (Bank transfer) at checkout, your order is created as “awaiting payment” and our team contacts you with the transfer details. When your payment reaches our account and is approved, your access opens and you are notified." },
      { q: "How do I pay for live group lessons?", a: "Group lessons are paid monthly. Your first payment is made with the “Gruba Katıl” (Join the group) button. Each payment covers one calendar month (30 or 31 days, depending on the month). When the month is up you are notified; if you do not pay within 1 day of the notice, the button to join the live lesson is turned off and a “Devam etmek için öde” (Pay to continue) button appears instead. Your access opens again as soon as you pay." },
      { q: "Where do I enter my coupon code?", a: "Enter the code in the “Kupon Kodu” (Coupon code) field on the checkout page and complete your order; the discount is taken off the total. You can see current offers on the İndirimlerim (My discounts) page." },
      { q: "Where do I get my invoice or receipt?", a: "On the Siparişlerim (My orders) page you can view and print the receipt for each order. If you need a company invoice, write to the Help Desk." },
      { q: "Do I need an account to buy a plan or a group lesson?", a: "Yes. Plans and live group lessons are linked to your account, so you need to sign in before paying. Products such as books can be bought without an account." },
    ],
  },
  iadeler: {
    title: "Refunds",
    items: [
      { q: "Can I get a refund?", a: "You can ask for a refund within 7 days for the Starter plan and lessons bought separately, and within 14 days for the Pro and Premium plans. The period is counted from the date your payment was approved. For all content you use through a plan, only the plan’s refund terms apply. Resources and books bought separately have no optional refund; your legal rights are reserved. The details are in our Refund Policy." },
      { q: "How do I ask for a refund?", a: "Send your order number and the reason for the refund through live support on the Help Desk or by email. You can find your order number on the Siparişlerim (My orders) page." },
      { q: "When and how is my money refunded?", a: "For every request that meets the refund terms, refunds are made within 7 calendar days at the latest from the date we receive the request, by the method you paid with: card payments go back to the card you paid with, bank transfers to the IBAN you give us. Reviewing and approving does not restart this period. With a full refund your access to that plan, lesson or product is closed; with a partial refund only for live lessons that did not take place, your access to the remaining lessons continues." },
      { q: "Can I get a refund for a live group lesson?", a: "For live group lessons bought separately, the first 7 calendar days from the first scheduled lesson are a trial period to get to know the teacher; in this period you can get a full refund even if you joined lessons. Later monthly payments do not restart the trial. After this period there is no general full refund; lessons the teacher could not hold, for any reason, are refunded. A student’s absence does not give a right to a refund; students who miss more than one lesson can ask the Help Desk for an extra lesson. For lessons included in a plan, only the plan’s refund terms apply. Statutory rights are reserved." },
    ],
  },
  "canli-dersler": {
    title: "Live Lessons",
    items: [
      { q: "How do I join a group?", a: "Choose a lesson time that suits you in the Grup Dersleri (Group Lessons) timetable and click “Gruba Katıl” (Join the group). When your payment is approved, the lesson you chose and the group’s next weekly lessons are added to your Canlı Derslerim (My live lessons) page automatically." },
      { q: "How do I connect to a lesson?", a: "On the Canlı Derslerim (My live lessons) page there is a “Derse Katıl” (Join lesson) button next to each lesson. It becomes active 30 minutes before the lesson starts and takes you to the online classroom the teacher shared." },
      { q: "How do I reach my teacher?", a: "With the “Öğretmenine mesaj gönder” (Message your teacher) button on the Canlı Derslerim (My live lessons) page you can send your question straight to your group’s teacher. You are notified when they reply; all your messages are on the Mesajlarım (My messages) page." },
      { q: "What happens if a group is full?", a: "Every group has a limited number of places. A full group takes no more enrolments; the lesson page suggests the nearest available times. If the group fills up between your payment and its approval, your payment stays valid and you are told so that you can choose another time." },
      { q: "Can I watch the recording of a lesson I missed?", a: "Whether lesson recordings are shared depends on the group and is stated on the group page. Lessons whose recordings are shared appear on your group page." },
    ],
  },
  "seviye-tespit": {
    title: "Level Tests",
    items: [
      { q: "Is the level test free?", a: "Yes, level tests are free for all our members." },
      { q: "Which level tests are there?", a: "Under Seviye Tespit → Yeni Test (Level test → New test) there are two options: the IELTS / TOEFL / PTE level test (the result is shown as a CEFR level, from A1 to C2) and the YDS & YÖKDİL level test (it shows your gaps in vocabulary, grammar, translation and reading)." },
      { q: "Is my result an official exam score?", a: "No. The level test result is an estimate, worked out to find your gaps and suggest the right study plan for you; it does not replace an official exam result or certificate." },
      { q: "Can I take the same test again?", a: "Yes. Under Seviye Tespit → Tekrar Çöz (Level test → Take again) you can retake a test you have already taken with the same questions and compare your progress on the Sonuçlar ve Analiz (Results and Analysis) page." },
      { q: "What happens if I leave in the middle of a test?", a: "Every answer is saved straight away. When you go back to the Seviye Tespit (Level test) page you can carry on with “Kaldığın Yerden Devam Et” (Continue where you left off)." },
    ],
  },
  "ap-ogretmen": {
    title: "AP Teachers",
    items: [
      { q: "How do I become an AP teacher on Netfener?", a: "Teacher accounts are opened with admin approval, because teachers see student information.\n1. Click the “Üye Ol” (Sign up) button at the top right and choose “Öğretmen” (Teacher) as the account type (“Hesap türü”).\n2. Enter your school or institution and choose the AP subjects you teach from the “Öğrettiğin dersler veya sınavlar” (Subjects or exams you teach) list (for example AP Computer Science Principles). For a subject that is not on the list, use the “Diğer” (Other) field.\n3. Click “Öğretmen olarak kaydol” (Sign up as a teacher).\n4. While your application is reviewed you can use your account as a student account. When it is approved you are notified, the AP subjects you chose are added to your account, and when you sign in you go straight to the AP teacher panel (“AP mocks”)." },
      { q: "I already have an account. How do I turn it into a teacher account?", a: "1. Sign in and open the teacher application page at netfener.com/dashboard/ogretmen-basvurusu.\n2. Enter your institution and choose at least one subject or exam you teach.\n3. Click “Başvur” (Apply).\nYou are notified when it is approved. If your application is not approved, you can update your details and apply again." },
      { q: "How do I add the AP subjects I teach to my panel?", a: "1. In the AP teacher panel (“AP mocks”), click the “Add AP exams” link in the “My AP exams” section; the College Board AP Exams page opens.\n2. Click the “Add” button on the card of the subject you teach.\nFor each subject you add you get a report row in the panel: published mocks, number of students, attempts waiting to be marked, marked attempts and the average score. These subjects also come first when you create a new mock." },
      { q: "How do I add my students’ accounts in bulk?", a: "1. On the “AP mocks” page click “Add students” (also “AP students” in the menu).\n2. Paste your class list, one student per line as name, email, password, or drop a CSV file (Excel: save as CSV). A header row is optional; commas, semicolons and tabs all work. Leave the password empty on a row to use the “Password for rows without one”. Up to 200 students at a time.\n3. Tick the AP subjects to add them to, then click “Create accounts”.\nUse each student’s real email address: addresses whose domain cannot receive mail are refused, and addresses that already have a Netfener account are left unchanged. Every new student gets an email with a verification link and cannot open their AP mocks or dashboard until they verify it, because that is where they are told about new mocks and their results. Give students their passwords yourself; passwords are never emailed. The list on the same page shows who has verified, with “Send again” for those who haven’t." },
      { q: "How do I create a new AP mock?", a: "1. On the “AP mocks” page, click the “New mock” button.\n2. Choose the subject (Subject), type a title in the “Mock title” field and, if you like, add a short description (Description).\n3. Enter the sections: each section has a name, a time (in minutes) and directions. Click “Add section” for a new section (for example Section I: Multiple choice, Section II: Free response).\n4. Enter the break between sections in the “Break between sections” field.\n5. If needed, write a formula or reference sheet (Reference sheet) to show on screen during the mock. For maths subjects you can turn on the calculator (Calculator) and allow scratch notes (Scratch notes).\n6. Click “Create”. The mock is created as a draft (Draft); the next step is to add its questions.\nUse only original questions you wrote yourself; do not use official exam questions, names or logos." },
      { q: "Can I create a whole mock from one CSV file?", a: "Yes. On the “AP mocks” page click “New mock”, then use “Quick start: drop a CSV file” at the top:\n1. Choose the subject. The title is optional; without one the file name is used.\n2. Drag the CSV file onto the box (or click it to choose the file). The mock is created as soon as the file is dropped, as a draft (Draft), with all its questions.\nThe file has one row per question, with the same columns as the question upload (section, type, prompt, choiceA–choiceE, answer, marks, wordLimit, rubric, stimulus) plus two optional ones: sectionTitle and sectionMinutes, to name and time each section. Each section number in the file (1, 2, 3… without gaps) becomes a section. Without sectionMinutes a section is timed at 1.5 minutes per multiple-choice question and 15 per written one; you can change this under “Mock details and sections”. “Download a sample file” on the same page gives a ready-made example. In Excel, save the file as “CSV UTF-8”. If any line has a problem, nothing is created and each problem is shown with its line number." },
      { q: "How do I add questions to a mock?", a: "There are two ways on the mock’s page:\n• One by one: in the “Add a question” section, choose the section and the type: “Multiple choice” or “Free response”. Write the question and its marks (Marks). For multiple choice, enter the choices and pick the correct answer (or choose “Enter later” and add it later). For free response, add a word limit and a marking rubric (Rubric) that only you can see. A reading passage or source text goes in the “Passage or source” field and is shown to the student beside the question, in a split screen. Then click “Add question”.\n• In bulk: drop a CSV file onto the box under “Upload questions from CSV”; the questions are added at once. The first row must be the header: section, type, prompt, choiceA, choiceB, choiceC, choiceD, choiceE, answer, marks, wordLimit, rubric, stimulus. Sections start at 1, type is MCQ or FRQ, answer is A–E (it can be left empty to enter later). If any row has a problem, no questions are added.\nFor graphs, tables or diagrams, upload an image in the “Images” section (PNG, JPG, GIF or WebP, up to 3.5 MB) and choose it on the question." },
      { q: "How do I open a mock to students?", a: "1. First try the whole mock in the exam screen students will see, with “Try in the exam tool”.\n2. When it is ready, click the “Send for approval” button. An admin reviews the mock and publishes it with “Approve and publish”.\n3. A published mock appears on the AP page of students who have added that AP subject to their account. Ask your students to click the “Add” button on the subject’s card on the College Board AP Exams page; no Netfener plan is needed for this.\nOnce students have started a mock, questions cannot be added or deleted and the section times do not change; the question text, correct answer and rubric can still be corrected." },
      { q: "How do I mark multiple-choice answers?", a: "1. On the mock’s page, make sure every multiple-choice question has its correct answer entered. If any is missing, marking does not start and you are told how many are missing.\n2. Click the “Mark” button on the page. The multiple-choice answers of every submitted attempt are marked against the answer key in one go.\n3. For attempts submitted later, just click “Mark” again." },
      { q: "How do I mark written (free response) answers?", a: "1. On the “AP mocks” page, click “Marking queue”. Here you see the submitted attempts, the number of questions to mark and how many times the student switched tabs during the mock; you can filter by mock and date.\n2. Open the “Mark” link on a student’s row. Each answer appears next to its question, the answer key and your rubric (Rubric).\n3. Give each written answer a score from 0 to that question’s marks (half marks are allowed), add a comment if you like, and click “Save”.\nOnce every question in an attempt has a mark, the attempt becomes “Marked” and is locked. The student gets a notification and an email with a link to their result; the score is not in the email, they see it on the site." },
      { q: "Where do I see my students’ results?", a: "On the “AP mocks” page click “Results” (also in the menu as “AP results”): every fully marked attempt on your mocks, with the student, mock, subject, submission date and score (marks and %), newest first. Filter by subject, mock and date; the summary shows the number of attempts and the average, highest and lowest score, with a row per mock. “View answers” opens a student’s marked answers, and “Download CSV” gives the same list as a spreadsheet. In the “My AP exams” table on the “AP mocks” page you see, for each of your subjects, the number of published mocks, the number of students, the attempts waiting to be marked and those marked, and the average score. For individual attempts and answers, use the “Marking queue”. For students who need exam arrangements such as extra time or read-aloud, write to a Netfener admin; admins set these up." },
    ],
  },
  teknik: {
    title: "Technical Problems",
    items: [
      { q: "Which browsers can I use?", a: "We recommend current versions of Chrome, Edge, Safari and Firefox. For speaking practice, allowing microphone access and using Chrome or Edge gives the best results." },
      { q: "My internet dropped during a mock. What happens?", a: "Your answers are saved at every question. When you are back online you can carry on where you left off. In mocks the timer keeps running as in the real exam; when time is up, the mock is completed automatically with the answers you gave so far." },
      { q: "A video does not open or the page does not load properly.", a: "Refresh the page, clear your browser cache or try another browser. Ad-blocking extensions can block some content. If the problem continues, write to us with the device and browser you use." },
      { q: "I paid but my access has not opened.", a: "For card payments access opens immediately; for bank transfers the payment must be approved first. Check your order’s status on the Siparişlerim (My orders) page; if it shows “Ödendi” (Paid) but you still have no access, write to us with your order number." },
      { q: "Where can I see my notifications?", a: "All notifications, such as payment approvals, group lesson payment reminders and teacher replies, are listed in the notifications section of your account." },
    ],
  },
};

/** The Help Desk FAQ in the site language; a section with no English version stays in Turkish. */
export function helpFaq(locale: "tr" | "en"): FaqCategory[] {
  if (locale !== "en") return HELP_FAQ;
  return HELP_FAQ.map((category) => {
    const en = EN[category.key];
    if (!en || en.items.length !== category.items.length) return category;
    return { key: category.key, title: en.title, items: en.items };
  });
}

export const HELP_FAQ_EN = EN;
