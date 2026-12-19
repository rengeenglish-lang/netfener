import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { CambridgeRunner } from "@/components/cambridge/CambridgeRunner";
import { isKidsLevel, levelArt } from "@/lib/kids";
import "@/components/kids/kids.css";
import { cambridgeTestHref, findCambridgeTest, levelMeta } from "@/content/cambridge-tests/registry";
import { getAuthContext } from "@/server/auth/context";
import { hasAddedEsolLevel } from "@/server/services/esol.service";

type Props = { params: Promise<{ testId: string }>; searchParams: Promise<{ paper?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const test = findCambridgeTest((await params).testId);
  return test ? { title: test.title, robots: { index: false } } : { title: "Test bulunamadı" };
}

export default async function CambridgeTestPage({ params, searchParams }: Props) {
  const [{ testId }, { paper: paperId }] = await Promise.all([params, searchParams]);
  const test = findCambridgeTest(testId);
  if (!test) notFound();
  const user = await getAuthContext();
  if (!user || !(await hasAddedEsolLevel(user.id, test.level))) redirect(`/esol/${test.level}`);
  const paper = test.papers.find((p) => p.id === paperId) ?? test.papers[0];
  const others = test.papers.filter((p) => p.id !== paper.id).map((p) => ({ href: cambridgeTestHref(test.id, p.id), name: p.name }));
  const meta = levelMeta(test.level);
  return (
    <CambridgeRunner
      key={paper.id}
      testId={test.id}
      testTitle={test.title}
      art={isKidsLevel(test.level) ? levelArt(test.level) : undefined}
      level={test.level}
      levelName={meta.name}
      colour={meta.colour}
      paper={paper}
      libraryHref={`/esol/${test.level}`}
      otherPapers={others}
    />
  );
}
