import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/server/auth/context";
import { listSubjects, myApSubjectIds } from "@/server/services/ap.service";
import { createMockAction, createMockFromCsvAction } from "@/app/actions/ap";
import { CSV_HEADER, CSV_SECTION_COLUMNS, CSV_TEMPLATE } from "@/lib/ap";
import { CsvDropzone } from "@/components/ap/CsvDropzone";
import { MockForm } from "@/components/ap/MockForm";
import { FlashMessage } from "@/components/ap/ApNotice";

export const metadata: Metadata = { title: "New AP mock" };

export default async function NewApMockPage({ searchParams }: { searchParams: Promise<{ hata?: string }> }) {
  const user = await requireStaff();
  const [{ hata }, all, mine] = await Promise.all([searchParams, listSubjects(), myApSubjectIds(user.id)]);
  // The teacher's own AP exams come first.
  const subjects = [...all.filter((s) => mine.includes(s.id)), ...all.filter((s) => !mine.includes(s.id))];
  return (
    <main lang="en" className="space-y-6">
      <Link href="/admin/ap" className="text-sm font-bold underline">← AP mocks</Link>
      <section className="dashboard-panel space-y-4">
        <h1 className="page-title">New AP mock</h1>
        <p className="text-sm text-[color:var(--muted)]">Original questions you wrote yourself only. Do not use official exam questions, names or logos.</p>
        <FlashMessage error={hata} />
      </section>
      <section className="dashboard-panel space-y-4">
        <div>
          <h2 className="text-lg font-black">Quick start: drop a CSV file</h2>
          <p className="mt-1 text-sm text-[color:var(--muted)]">The whole mock is made from the file: one section for each section number, with every question in it. It is saved as a draft, so you can change the times, add images and try it before sending it for approval.</p>
        </div>
        <form action={createMockFromCsvAction} className="space-y-3">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-bold">
              Subject
              <select name="subjectId" defaultValue={subjects[0]?.id} className="mt-1 w-full rounded-lg border px-3 py-2 font-normal">
                {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </label>
            <label className="block text-sm font-bold">
              Mock title <span className="font-normal text-[color:var(--muted)]">(optional, otherwise the file name)</span>
              <input name="title" maxLength={200} className="mt-1 w-full rounded-lg border px-3 py-2 font-normal" />
            </label>
          </div>
          <CsvDropzone autoSubmit hint="The mock is created as soon as you drop the file. Up to 1 MB." />
        </form>
        <details className="text-sm">
          <summary className="cursor-pointer font-bold">How to lay out the file</summary>
          <div className="mt-2 space-y-2 text-[color:var(--muted)]">
            <p>The first row is the header: <code className="text-xs">{[...CSV_HEADER, ...CSV_SECTION_COLUMNS].join(",")}</code>. Only <strong>section</strong>, <strong>type</strong> and <strong>prompt</strong> are required.</p>
            <ul className="list-disc space-y-1 pl-5">
              <li><strong>section</strong>: 1, 2, 3… without gaps (up to 10). <strong>type</strong>: MCQ or FRQ.</li>
              <li>Multiple choice needs at least choiceA and choiceB; <strong>answer</strong> is a letter (leave it empty to enter it later). <strong>marks</strong> is 1 if empty.</li>
              <li><strong>sectionTitle</strong> and <strong>sectionMinutes</strong> name and time a section; fill them on any one row of that section. Without them the section is named from its question types and timed at 1.5 minutes per multiple-choice question and 15 per written one.</li>
              <li>Excel: save as “CSV UTF-8”. Text with commas goes in double quotes.</li>
              <li>If any line has a problem, nothing is created and every problem is listed with its line number.</li>
            </ul>
            <a href={`data:text/csv;charset=utf-8,${encodeURIComponent(CSV_TEMPLATE)}`} download="ap-mock-template.csv" className="inline-block font-bold text-[color:var(--brand)] underline">Download a sample file</a>
          </div>
        </details>
      </section>
      <section className="dashboard-panel space-y-4">
        <h2 className="text-lg font-black">Or fill in the form</h2>
        <MockForm action={createMockAction} subjects={subjects} submitLabel="Create" />
      </section>
    </main>
  );
}
