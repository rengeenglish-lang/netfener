-- AP courses: a teacher's class for one AP subject, with its students.
CREATE TABLE "ap_courses" (
    "id" TEXT NOT NULL,
    "teacherId" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ap_courses_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "ap_courses_teacherId_idx" ON "ap_courses"("teacherId");
ALTER TABLE "ap_courses" ADD CONSTRAINT "ap_courses_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ap_courses" ADD CONSTRAINT "ap_courses_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "ap_subjects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "ap_course_students" (
    "courseId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "addedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ap_course_students_pkey" PRIMARY KEY ("courseId","studentId")
);
CREATE INDEX "ap_course_students_studentId_idx" ON "ap_course_students"("studentId");
ALTER TABLE "ap_course_students" ADD CONSTRAINT "ap_course_students_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "ap_courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ap_course_students" ADD CONSTRAINT "ap_course_students_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Each teacher's AP subjects become their first courses (named after the subject) ...
INSERT INTO "ap_courses" ("id", "teacherId", "subjectId", "name")
SELECT 'apc_' || md5(e."userId" || ':' || e."subjectId"), e."userId", e."subjectId", s."name"
FROM "user_ap_exams" e
JOIN "users" u ON u."id" = e."userId"
JOIN "ap_subjects" s ON s."id" = e."subjectId"
WHERE u."role" IN ('TEACHER', 'AP_ADMIN') OR u."alsoTeaches" = true;

-- ... with the students that teacher created who take that subject.
INSERT INTO "ap_course_students" ("courseId", "studentId")
SELECT c."id", st."id"
FROM "ap_courses" c
JOIN "users" st ON st."createdByTeacherId" = c."teacherId" AND st."role" = 'STUDENT'
JOIN "user_ap_exams" se ON se."userId" = st."id" AND se."subjectId" = c."subjectId"
ON CONFLICT DO NOTHING;
