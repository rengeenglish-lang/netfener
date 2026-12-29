import { test } from "node:test";
import assert from "node:assert/strict";
import { needsEmailVerification, parseRoster, ROSTER_TEMPLATE } from "@/lib/ap-roster";
import { renderApNewMockEmail, renderTeacherCreatedAccountEmail } from "@/lib/email/templates";

test("roster: header, no header, semicolons, tabs and a shared password", () => {
  const a = parseRoster("name,email,password\nAyşe Yılmaz,AYSE@Gmail.com,Secret-123\n");
  assert.deepEqual(a.errors, []);
  assert.deepEqual(a.rows, [{ line: 2, name: "Ayşe Yılmaz", email: "ayse@gmail.com", password: "Secret-123" }]);
  const b = parseRoster("Ali Can;ali@okul.edu.tr\nVeli Ak;veli@okul.edu.tr;Own-pass-1\n", "Shared-pass");
  assert.deepEqual(b.rows.map((r) => [r.line, r.email, r.password]), [[1, "ali@okul.edu.tr", "Shared-pass"], [2, "veli@okul.edu.tr", "Own-pass-1"]]);
  const c = parseRoster("Ad Soyad\tE-posta\nZeynep Kara\tzeynep@x.com\n", "Shared-pass");
  assert.equal(c.rows[0].name, "Zeynep Kara");
  assert.deepEqual(parseRoster(ROSTER_TEMPLATE, "Shared-pass").errors, []);
});

test("roster: every problem is listed with its line, and nothing is kept", () => {
  const { rows, errors } = parseRoster("name,email,password\nA,not-an-email,Secret-123\nB,b@x.com,short\nC,c@x.com,\nD,b@x.com,Secret-123\n,e@x.com,Secret-123\n");
  assert.equal(rows.length, 0);
  assert.equal(errors.length, 5);
  assert.match(errors[0], /Line 2.*not a valid email/);
  assert.match(errors[1], /Line 3.*8–128/);
  assert.match(errors[2], /Line 4.*no password/);
  assert.match(errors[3], /Line 5.*already on line 3/);
  assert.match(errors[4], /Line 6.*name is empty/);
  assert.match(parseRoster("").errors[0], /empty/);
  const many = Array.from({ length: 201 }, (_, i) => `S${i},s${i}@x.com,Secret-123`).join("\n");
  assert.match(parseRoster(many).errors[0], /at most 200/);
});

test("only teacher-created, unverified students are locked out", () => {
  assert.equal(needsEmailVerification({ role: "STUDENT", mustVerifyEmail: true, emailVerifiedAt: null }), true);
  assert.equal(needsEmailVerification({ role: "STUDENT", mustVerifyEmail: true, emailVerifiedAt: new Date() }), false);
  assert.equal(needsEmailVerification({ role: "STUDENT", mustVerifyEmail: false, emailVerifiedAt: null }), false, "self sign-ups keep the old banner");
  assert.equal(needsEmailVerification({ role: "TEACHER", mustVerifyEmail: true, emailVerifiedAt: null }), false);
});

test("the account email explains why verifying matters and never carries a password", () => {
  const mail = renderTeacherCreatedAccountEmail({ name: "Ayşe Yılmaz", teacherName: "Ms Demir", email: "ayse@gmail.com", verifyUrl: "https://netfener.com/api/email/verify?t=abc", signInUrl: "https://netfener.com/sign-in", siteUrl: "https://netfener.com" });
  assert.match(mail.subject, /Ms Demir/);
  assert.match(mail.text, /new mock/);
  assert.match(mail.text, /results are out/);
  assert.ok(mail.html.includes("https://netfener.com/api/email/verify?t=abc"));
  assert.ok(!/password:/i.test(mail.text));
  const news = renderApNewMockEmail({ name: "Ali", mockTitle: "Unit 3", subjectName: "AP Biology", mockUrl: "https://netfener.com/dashboard/ap/deneme/1", siteUrl: "https://netfener.com" });
  assert.match(news.subject, /AP Biology/);
});
