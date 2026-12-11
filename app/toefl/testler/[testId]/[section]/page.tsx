import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { practiceTestAccess } from "@/server/services/practice-test-access.service";
import { LockedPracticeTest } from "@/components/practice/LockedPracticeTest";
import { ToeflRunner } from "@/components/toefl/ToeflRunner";
import { IeltsSpeakingRunner } from "@/components/ielts/IeltsSpeakingRunner";
import { ExamScreen } from "@/components/exam/ExamScreen";
import { SECTION_META, findToeflTest, toeflSpeakingModule, toeflTestHref } from "@/content/toefl-tests/registry";
import type { ToeflSectionId } from "@/content/toefl-tests/types";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

type Props = { params: Promise<{ testId: string; section: string }> };

const isSection = (s: string): s is ToeflSectionId => s in SECTION_META;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { testId, section } = await params;
  const test = findToeflTest(testId);
  return test && isSection(section) ? { title: `${test.title} — ${SECTION_META[section].name}`, robots: { index: false } } : { title: L("Test bulunamadı", "Test not found") };
}

export default async function ToeflTestPage({ params }: Props) {
  const { testId, section } = await params;
  const test = findToeflTest(testId);
  if (!test || !isSection(section) || (section === "listening" && !test.listening)) notFound();
  const library = "/toefl/testler";
  const { user, gate } = await practiceTestAccess();
  const lock = gate(test.no);
  if (lock !== "open") {
    return <LockedPracticeTest gate={lock} exam="TOEFL" testTitle={test.title} returnTo={toeflTestHref(test.id, section)} libraryHref={library} freeHref={toeflTestHref("toefl-1", section)} />;
  }

  if (section === "speaking") {
    return (
      <ExamScreen lang="tr">
        <IeltsSpeakingRunner
        brand="toefl"
        testId={test.id}
        testTitle={test.title}
        module={toeflSpeakingModule(test)}
        candidate={user?.name?.trim() || "Misafir"}
        libraryHref={library}
        signedIn={Boolean(user)}
        signInHref={`/sign-in?next=${encodeURIComponent(`/toefl/testler/${test.id}/speaking`)}`}
        teacherReview={false}
        />
      </ExamScreen>
    );
  }
  const data =
    section === "reading" ? { id: "reading" as const, data: test.reading } : section === "listening" ? { id: "listening" as const, data: test.listening! } : { id: "writing" as const, data: test.writing };
  return (
    <ExamScreen lang="tr">
      <ToeflRunner testTitle={test.title} section={data} libraryHref={library} />
    </ExamScreen>
  );
}
