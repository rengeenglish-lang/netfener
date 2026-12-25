import { test } from "node:test";
import assert from "node:assert/strict";
import { expandLogin, loginBase, parseCsv, studentsInGroup, titleName, STUDENT_LOGIN_DOMAIN } from "../lib/school-roster";

// Same layout as a school export; made-up people. Extra columns (ID, address) must be ignored.
const CSV = [
  "No,Adı Soyadı,Kurum Adı,Grup,T.C. Kimlik No,Öğrenci Adres,Veli 1 Ad Soyad,Veli 1 E-Posta Adresi,Veli 2 Ad Soyad,Veli 2 E-Posta Adresi",
  ',ÇAĞLA  İLKIN ŞAHİN,OKUL,"AP Calculus AB, AP CSP",11111111110,"Adres, No:1",ANNE,anne@example.test,BABA,',
  ',GÖKHAN ÖZ,OKUL,"AP Biology, AP Physics 1",22222222220,Adres,ANNE,x@example.test,,',
  ',IŞIL ÜNAL,OKUL,"AP CSP, AP Statistics",33333333330,Adres,ANNE,not-an-email,BABA,baba@example.test',
  "",
].join("\r\n");

test("reads only the chosen group's students, with names and parents' emails, nothing else", () => {
  const { students, error } = studentsInGroup(CSV, "ap csp");
  assert.equal(error, undefined);
  assert.deepEqual(students, [
    { line: 2, name: "Çağla İlkın Şahin", parentEmails: ["anne@example.test"] },
    { line: 4, name: "Işıl Ünal", parentEmails: ["baba@example.test"] },
  ]);
  assert.ok(!JSON.stringify(students).includes("1111"), "no ID numbers");
  assert.ok(!JSON.stringify(students).includes("Adres"), "no addresses");
});

test("login IDs are ASCII first name + surname; short IDs expand to the never-mailed domain", () => {
  assert.equal(loginBase("Çağla İlkın Şahin"), "cagla.sahin");
  assert.equal(loginBase("Işıl Ünal"), "isil.unal");
  assert.equal(titleName("ALİ  KUZEY ÇATALSAKAL"), "Ali Kuzey Çatalsakal");
  assert.equal(expandLogin(" Cagla.Sahin "), `cagla.sahin@${STUDENT_LOGIN_DOMAIN}`);
  assert.equal(expandLogin("Someone@Example.com"), "someone@example.com");
  assert.ok(STUDENT_LOGIN_DOMAIN.endsWith(".invalid"));
});

test("CSV parsing: quotes, semicolons, BOM, missing columns", () => {
  assert.deepEqual(parseCsv('\uFEFFa;b\n"x;y";"say ""hi"""'), [["a", "b"], ["x;y", 'say "hi"']]);
  assert.match(studentsInGroup("Name,Class\nA,B", "AP CSP").error ?? "", /Grup/);
  assert.match(studentsInGroup("Grup,X\nA,B", "AP CSP").error ?? "", /Adı Soyadı/);
});
