# Student tour and chat — 1 December 2026

## Tour
Signed-in students receive a seven-step first-visit tour on safe landing pages
(`/dashboard`, exam landing/section pages). Actual study, tests and checkout are
not interrupted automatically. An exam selected in the URL takes precedence over
the active goal. A subsequently selected unseen exam gets four contextual steps.
Available exams: IELTS, TOEFL, YDS, PTE, YÖKDİL and its three fields.

Native modal dialog supports keyboard focus, Escape/Skip, Back, Next and Finish.
Visible real navigation targets are highlighted; otherwise a direct destination
link is provided. Site turu in the header restarts the guide. Dismissal is per
account and exam in this browser, with an in-memory fallback if storage is blocked.

Desktop ActiveExamBar is hidden at the sidebar's lg breakpoint; mobile keeps it.

## Conversations
Student: `/dashboard/sohbet`; admin: `/admin/sohbet`.
Extends TeacherMessage with recipient, unique conversation key, read timestamps
and ChatEntry replies. Existing questions/replies are preserved. Legacy message
pages exclude new keyed conversations and all peer threads. Their reply endpoint
rejects peer messages. Support widget remains available independently.

Students initiate support conversations; ADMIN/SUPER_ADMIN reply from the shared
support inbox. Student-to-student messaging requires both active students to opt
in. Discovery returns names/IDs only, never email or phone. Disabling opt-in stops
peer messages in both directions while leaving history and support accessible.

Server checks membership on every thread read/write, validates message length,
checks blocks in either direction, and caps send attempts at 20 messages/minute.
New pair creation locks users in a stable order and has a unique pair key.
Messages use plain text. GETs are paginated; polling runs every 10 seconds while
visible. Older messages can be loaded explicitly. Read markers use the last
message timestamp actually fetched. In-app notifications reuse the existing
notification service without including private message text.

Participants can block/unblock or report. Ordinary admins cannot read peer
threads through the chat endpoint. Report moderation exposes the first and latest
20 messages of reported conversations only. Admins can mark a report reviewed.

Validation: TypeScript, targeted ESLint and Prisma schema validation; pure access,
pair uniqueness, tour context and study-time tests; isolated PostgreSQL/PGlite
migration (legacy preservation, default opt-out, unique pair constraint, block
constraint, privacy filter and cascading deletion). Isolated DOM tour test covers
auto-open, exam step, skip persistence and replay. Real browser and local native
PostgreSQL execution remain blocked by this host; authenticated production
end-to-end messaging is not claimed as verified.
