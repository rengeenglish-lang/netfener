"use client";

import Link from "next/link";
import { BookOpen, Check, Compass, MessageCircle, Mic, PenLine, Users } from "lucide-react";
import type { PracticeLevel } from "@/lib/daily-practice/content";
import { cefrProfiles, cefrSources } from "@/lib/daily-practice/cefr";
import { levelNames, practiceLevels } from "@/lib/daily-practice/levels";
import { usePracticeLibrary } from "./PracticeLibraryProvider";
import { useSavedPractice } from "./useSavedPractice";
import styles from "./daily-practice.module.css";

type Reflection = Record<string, "not-yet" | "supported" | "independent">;
const skills = ["Listening", "Reading", "Speaking", "Writing", "Interaction", "Mediation"];
const isReflection = (value: unknown): value is Reflection => Boolean(value) && typeof value === "object" && !Array.isArray(value) && Object.entries(value!).every(([key, item]) => skills.includes(key) && ["not-yet", "supported", "independent"].includes(String(item)));
const icons = [BookOpen, Mic, PenLine, MessageCircle, Users];
const trSkills: Record<string, string> = { Listening: "Dinleme", Reading: "Okuma", Speaking: "Konuşma", Writing: "Yazma", Interaction: "Etkileşim", Mediation: "Anlamı paylaşma" };

export default function CefrLearningPath({ level, locale, userId }: { level: PracticeLevel; locale: string; userId: string }) {
  const tr = locale === "tr";
  const profile = cefrProfiles[level];
  const checkpoints = profile.checkpoints.filter(item => item.skill !== "Listening");
  const { counts: count } = usePracticeLibrary();
  const { value, save, ready, storageError } = useSavedPractice(`netfener:practice:v1:${userId}:cefr-reflection:${level}`, {} as Reflection, isReflection);
  const href = (activity: string) => `/ingilizce-pratik/${activity}?level=${level}`;
  return <div className={styles.stack}>
    <section className={styles.cefrIntro} aria-labelledby="cefr-level-title">
      <span className={styles.cefrLevel}>{level}</span><div><p className={styles.eyebrow}>{tr ? "İletişim hedeflerin" : "Your communication goals"}</p><h2 id="cefr-level-title">{levelNames[level]}</h2><p lang="en">{profile.purpose}</p></div>
    </section>
    <div className={styles.tip}><strong>{tr ? "Bu seviyede sana ne yardımcı olur?" : "What helps at this level?"}</strong><p lang="en">{profile.support}</p></div>
    <section aria-labelledby="cefr-targets-title">
      <div className={styles.sectionTitle}><div><p className={styles.eyebrow}>{tr ? "Kendi gelişimini fark et" : "Notice what you can do"}</p><h2 id="cefr-targets-title">{tr ? "Bir sonraki adımını seç" : "Choose your next step"}</h2></div><span className={styles.libraryCount}>{checkpoints.filter(item => value[item.skill]).length} / {checkpoints.length} {tr ? "beceri gözden geçirildi" : "skills reviewed"}</span></div>
      <p className={styles.rule}>{tr ? "Her hedefi düşün ve şu anda ne kadar desteğe ihtiyaç duyduğunu seç. İhtiyaçlarına göre farklı becerilerde farklı seviyelerde çalışabilirsin." : "Think about each goal and choose how much support you currently need. You can practise different skills at different levels as your needs change."}</p>
      <div className={styles.checkpointGrid}>{checkpoints.map((checkpoint, index) => {
        const Icon = icons[index];
        return <article className={styles.checkpoint} key={checkpoint.skill}>
          <div className={styles.sectionHeading}><Icon size={22} /><h3>{tr ? trSkills[checkpoint.skill] : checkpoint.skill}</h3>{value[checkpoint.skill] === "independent" && <Check size={19} />}</div>
          <p lang="en" id={`goal-${checkpoint.skill}`}>{checkpoint.canDo}</p>
          <label><span>{tr ? `${trSkills[checkpoint.skill]} deneyimin` : `Your ${checkpoint.skill.toLowerCase()} experience`}</span><select aria-describedby={`goal-${checkpoint.skill}`} disabled={!ready} value={value[checkpoint.skill] || ""} onChange={event => { const selected = event.target.value as Reflection[string]; if (selected) save(previous => ({ ...previous, [checkpoint.skill]: selected })); }}>
            <option value="" disabled>{tr ? "Bir seçenek seç" : "Choose an option"}</option><option value="not-yet">{tr ? "Henüz yapamıyorum" : "Not yet"}</option><option value="supported">{tr ? "Destekle yapabiliyorum" : "With support"}</option><option value="independent">{tr ? "Bağımsız yapabiliyorum" : "Independently"}</option>
          </select></label>
        </article>;
      })}</div>
      <p className={styles.smallNote}>{storageError ? (tr ? "Öz değerlendirme bu oturumda tutuluyor." : "This self-review is kept in the current session.") : (tr ? "Öz değerlendirmen bu tarayıcıda hesabına göre saklanır. Bir sonraki dersinde öğretmeninle hedeflerini gözden geçir." : "Your self-review is saved for your account in this browser. Discuss these goals with your teacher in your next lesson.")}</p>
    </section>
    <section className={styles.panel} aria-labelledby="cefr-route-title">
      <p className={styles.kicker}><Compass size={18} />{tr ? "Bir öğrenme yolu" : "A route through the level"}</p><h2 id="cefr-route-title" className={styles.subheading}>{tr ? "Dili öğren, kullan ve paylaş" : "Learn it, use it, share it"}</h2>
      <ol className={styles.pathSteps}>
        <li><h3>{tr ? "İfadelerini geliştir" : "Build your language"}</h3><p>{tr ? `${count.grammar} dil bilgisi dersi ve ${count.vocabulary} kelime konusunda örnekleri incele, sonra kendi yanıtını oluştur.` : `Explore ${count.grammar} grammar lessons and ${count.vocabulary} vocabulary topics, then use the patterns in a response of your own.`}</p><div><Link href={href("grammar")}>{tr ? "Dil bilgisi" : "Grammar"}</Link><Link href={href("vocabulary")}>{tr ? "Kelime bilgisi" : "Vocabulary"}</Link></div></li>
        <li><h3>{tr ? "Farklı metinleri anla" : "Understand different texts"}</h3><p>{tr ? `${count.reading} okuma dersinde amaca, ana fikre ve ayrıntıları destekleyen kanıtlara odaklan.` : `Use ${count.reading} reading lessons to work on purpose, main ideas and the evidence behind your answers.`}</p><div><Link href={href("reading")}>{tr ? "Okuma" : "Reading"}</Link></div></li>
        <li><h3>{tr ? "İletişimde yer al" : "Take part in communication"}</h3><p>{tr ? `${count.speaking} konuşma ve ${count.writing} yazma görevinde bir amaca ve dinleyiciye göre yanıt ver.` : `Respond to a real purpose and audience in ${count.speaking} speaking and ${count.writing} writing tasks.`}</p><div><Link href={href("speaking")}>{tr ? "Konuşma" : "Speaking"}</Link><Link href={href("writing")}>{tr ? "Yazma" : "Writing"}</Link></div></li>
        <li><h3>{tr ? "Başkalarının anlamasına yardımcı ol" : "Help someone else understand"}</h3><p>{tr ? "Derslerdeki paylaşma görevlerini kullan: bir bilgiyi aktar, seçenekleri açıkla veya farklı görüşleri adil biçimde özetle." : "Use the mediation tasks in your lessons: pass on useful information, explain options or represent different views fairly."}</p><div><Link href={href("reading")}>{tr ? "Paylaşma görevi seç" : "Choose a text to explain"}</Link></div></li>
      </ol>
    </section>
    <details className={`${styles.panel} ${styles.levelGuide}`}><summary>{tr ? "A1’den C2’ye hedefler nasıl değişir?" : "How do goals change from A1 to C2?"}</summary><div className={styles.levelComparison}><table><thead><tr><th>{tr ? "Seviye" : "Level"}</th><th>{tr ? "İletişim odağı" : "Communication focus"}</th><th>{tr ? "Keşfet" : "Explore"}</th></tr></thead><tbody>{practiceLevels.map(item => <tr key={item}><th scope="row">{item}</th><td lang="en">{cefrProfiles[item].purpose}</td><td><Link href={`/ingilizce-pratik/cefr?level=${item}`}>{item} {tr ? "hedefleri" : "goals"}</Link></td></tr>)}</tbody></table></div></details>
    <section className={styles.cefrSources}>
      <h2>{tr ? "CEFR bu öğrenme alanını nasıl yönlendiriyor?" : "How CEFR guides this learning space"}</h2>
      <p>{tr ? "CEFR, iletişimde neler yapabildiğini açıklar. Buradaki dil bilgisi, kelimeler ve görevler bu hedefleri destekleyen öğretim seçimleridir. Görev uzunlukları ve konu sıraları bir ders planıdır; alıştırma sonuçları üzerinden otomatik seviye veya sertifika verilmez." : "CEFR describes what you can do in communication. The grammar, vocabulary and tasks here are teaching choices that support those goals. Task lengths and topic order form a learning plan; practice results do not automatically award a level or qualification."}</p>
      <div>{cefrSources.map(source => <a key={source.href} href={source.href} target="_blank" rel="noreferrer">{source.title}</a>)}</div>
      <Link className={styles.secondary} href={`/seviye-tespit`}>{tr ? "Seviye testlerini aç" : "Explore placement tests"}</Link>
    </section>
  </div>;
}
