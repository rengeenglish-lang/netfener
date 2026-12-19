import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Clock3 } from "lucide-react";
import { requireStaff } from "@/server/auth/context";
import { listSubjects, myApSubjectIds } from "@/server/services/ap.service";
import { myCreatedStudents } from "@/server/services/ap-roster.service";
import { RosterForm } from "@/components/ap/RosterForm";
import { ResendStudentButton } from "@/components/ap/ResendStudentButton";

export const metadata: Metadata = { title: "AP students" };

/** Teachers create their students' accounts in bulk and follow who has verified their email. */
export default async function ApStudentsPage() {
  const user = await requireStaff();
  const admin = user.role !== "TEACHER";
  const [all, mine, students] = await Promise.all([listSubjects(), myApSubjectIds(user.id), myCreatedStudents(user)]);
  const subjects = [...all.filter((s) => mine.includes(s.id)), ...all.filter((s) => !mine.includes(s.id))].map((s) => ({ id: s.id, name: s.name, mine: mine.includes(s.id) }));
  const waiting = students.filter((s) => !s.verified).length;
  return (
    <main lang="en" className="space-y-6">
      <Link href="/admin/ap" className="text-sm font-bold underline">← AP mocks</Link>
      <section className="dashboard-panel space-y-4">
        <div>
          <h1 className="page-title">Add students</h1>
          <p className="page-copy mt-1">Create accounts for your whole class at once. You set the passwords; each student verifies their own email before they can start.</p>
        </div>
        <RosterForm subjects={subjects} />
      </section>

      <section className="dashboard-panel overflow-x-auto">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-black">{admin ? "Students created by teachers" : "Students you added"} ({students.length})</h2>
          {waiting ? <p className="text-sm font-semibold text-amber-800">{waiting} not verified yet: remind them to open the email.</p> : null}
        </div>
        {students.length ? (
          <table className="mt-3 w-full min-w-[720px] text-left text-sm">
            <thead className="text-xs text-[color:var(--muted)]"><tr><th className="py-2">Student</th><th>Email</th><th>Email verified</th><th>AP subjects</th><th>Attempts</th>{admin ? <th>Teacher</th> : null}<th>Added</th></tr></thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id} className="border-t border-[color:var(--border)] align-top">
                  <td className="py-2.5 font-bold">{s.name}{s.isActive ? "" : " (inactive)"}</td>
                  <td>{s.email}</td>
                  <td>{s.verified ? <span className="inline-flex items-center gap-1 font-semibold text-emerald-700"><CheckCircle2 size={14} aria-hidden="true" /> Verified</span> : <span className="flex flex-col gap-1"><span className="inline-flex items-center gap-1 font-semibold text-amber-800"><Clock3 size={14} aria-hidden="true" /> Waiting</span><ResendStudentButton studentId={s.id} /></span>}</td>
                  <td>{s.subjects.join(", ") || "—"}</td>
                  <td>{s.attempts}</td>
                  {admin ? <td>{s.teacherName}</td> : null}
                  <td>{s.createdAt.toLocaleDateString("en-GB", { timeZone: "Europe/Istanbul" })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="mt-2 text-sm text-[color:var(--muted)]">No students yet. Add your class above.</p>
        )}
      </section>
    </main>
  );
}
