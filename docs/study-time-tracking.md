# Active study time — 1 December 2026

Students: `/dashboard/calisma-suresi` (Gelişimim → Çalışma Sürem and exam menu).
Admins: `/admin/students/[id]`, administrator role enforced on the page.

A visible timer tracks signed-in student activity on topic readers, in-app ebooks,
course lessons, vocabulary sets and supported practice/test routes. Opening a material
creates a session; authenticated requests credit activity every 30 seconds and flush
on hiding/navigating away. A new topic or page opens a new session. Login alone, catalogue
pages and downloaded/offline documents do not accrue study time.

The timer pauses when the page is hidden/unfocused or after two minutes without
interaction. Playing HTML audio/video counts while the page is visible and focused.
Third-party embedded players still use the interaction timeout. Background suspension
is not credited. Network failures can lose a short interval; the timer reports this.
This measures engagement, not verified attendance or academic completion.

Existing TopicStudyTime lifetime statistics remain intact. New DailyStudyTime rows
store category/day totals; StudySession stores per-opening start/last activity and
active seconds. StudyClock prevents double credit across tabs/devices. An existing
user row is locked in the transaction even on the first report. Windows are capped
server-side; duplicates/overlaps do not add twice. No client-supplied user ID is accepted.
Same-origin POST and authenticated STUDENT role are required.

Daily keys use Europe/Istanbul. Midnight intervals are split. Daily history and
sessions are retained for two calendar years, excluded from queries beyond that date,
and removed daily by `/api/cron/study-time` (CRON_SECRET protected). Old topic lifetime
totals are not fabricated into historical daily records. Records start at deployment.

Verification:
- TypeScript and targeted ESLint pass.
- 365 Cambridge checks plus 5 study-time tests pass.
- Actual tracker rendered in an isolated DOM with a mocked API: visible timer,
  30-second reporting, hidden-page pause and two-minute idle pause pass.
- Migration applied to isolated PGlite PostgreSQL: daily increments, user isolation,
  negative-duration rejection, retention cutoff and deletion cascade pass.
- Existing exam-subsite database integration suite requires a local test database and could not run on this host.
- Real Chromium startup and local PostgreSQL are blocked by the host sandbox.
  Authenticated production student/admin interaction is not claimed as browser-tested.
