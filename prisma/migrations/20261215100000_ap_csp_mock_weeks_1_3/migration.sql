-- AP CSP practice mock for course weeks 1-3 (replaces the weeks 1-4 mock, which is archived so any
-- results on it are kept). Original Netfener material. Owned by the first admin account; skipped if
-- there is no admin yet. Safe to run more than once.
UPDATE "ap_mocks" SET "status" = 'ARCHIVED', "updatedAt" = CURRENT_TIMESTAMP WHERE "id" = 'apmock-csp-1' AND "status" <> 'ARCHIVED';

INSERT INTO "ap_mocks" ("id", "subjectId", "ownerTeacherId", "title", "description", "status", "sections", "timeLimitMinutes", "calculator", "scratchNotes", "reference", "breakMinutes", "approvedById", "publishedAt", "updatedAt")
SELECT $nf$apmock-csp-w1-3$nf$, 'ap-computer-science-principles', u."id", $nf$AP CSP Practice Mock 1: Weeks 1–3$nf$, $nf$Practice mock for course weeks 1–3: Computing Systems and Networks (hardware, computing innovations, the Internet, security) and Data (binary, ASCII, data representation). 20 multiple-choice questions and 2 written responses.$nf$, 'PUBLISHED', $nf$[{"title": "Multiple choice", "minutes": 30, "directions": "20 questions on course weeks 1–3: computing systems, the Internet and security, and data representation. Choose the best answer for each question. No calculator is allowed; the Reference sheet (top bar) has binary place values and ASCII codes."}, {"title": "Written response", "minutes": 20, "directions": "2 questions. Answer in full sentences and show any working. Your teacher marks this section using a rubric."}]$nf$::jsonb, 50, false, true, $nf$Netfener data reference

Binary place values (8 bits)
  128  64  32  16   8   4   2   1

Bits and values
  n bits can represent 2^n different values
  the largest whole number in n bits is 2^n − 1
  1 byte = 8 bits

ASCII codes
  'A' = 65   'B' = 66   'C' = 67 ... 'Z' = 90
  'a' = 97   'b' = 98 ... 'z' = 122
  '0' = 48 ... '9' = 57    space = 32

Colour
  An RGB pixel stores red, green and blue values$nf$, 5, u."id", CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM "users" u
WHERE u."role" IN ('SUPER_ADMIN', 'ADMIN') AND EXISTS (SELECT 1 FROM "ap_subjects" WHERE "id" = 'ap-computer-science-principles')
ORDER BY CASE u."role" WHEN 'SUPER_ADMIN' THEN 0 ELSE 1 END, u."createdAt"
LIMIT 1
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "ap_mock_questions" ("id", "mockId", "section", "type", "prompt", "choices", "answerKey", "rubric", "marks", "wordLimit", "order", "stimulus")
SELECT v.* FROM (VALUES
  ($nf$apmock-csp-w1-3-q01$nf$, $nf$apmock-csp-w1-3$nf$, 0, 'MCQ'::"ApQuestionType", $nf$Which part of a computer carries out the instructions of a program?$nf$, $nf$["The CPU (processor)", "RAM", "The solid-state drive", "The network card"]$nf$::jsonb, $nf$A$nf$, NULL, 1, NULL, 0, NULL),
  ($nf$apmock-csp-w1-3-q02$nf$, $nf$apmock-csp-w1-3$nf$, 0, 'MCQ'::"ApQuestionType", $nf$Ece is writing an essay when the power suddenly goes off. When the computer restarts, everything she typed since her last save is gone. Why?$nf$, $nf$["The CPU deleted the file to protect it.", "The solid-state drive was full.", "Unsaved work was held in RAM, which loses its contents without power.", "The essay was stored on the Internet and the connection dropped."]$nf$::jsonb, $nf$C$nf$, NULL, 1, NULL, 1, NULL),
  ($nf$apmock-csp-w1-3-q03$nf$, $nf$apmock-csp-w1-3$nf$, 0, 'MCQ'::"ApQuestionType", $nf$A computing innovation is an innovation that includes a computer program as an essential part of how it works. Which of these is a computing innovation?$nf$, $nf$["A ride-sharing app that matches drivers with riders", "A printed city map", "A mechanical bicycle", "A paper wall calendar"]$nf$::jsonb, $nf$A$nf$, NULL, 1, NULL, 2, NULL),
  ($nf$apmock-csp-w1-3-q04$nf$, $nf$apmock-csp-w1-3$nf$, 0, 'MCQ'::"ApQuestionType", $nf$A task takes 60 seconds on one processor. It is split into three equal parts that run at the same time on three processors, and the parts do not depend on each other. About how long does the task take now?$nf$, $nf$["20 seconds", "30 seconds", "60 seconds", "180 seconds"]$nf$::jsonb, $nf$A$nf$, NULL, 1, NULL, 3, NULL),
  ($nf$apmock-csp-w1-3-q05$nf$, $nf$apmock-csp-w1-3$nf$, 0, 'MCQ'::"ApQuestionType", $nf$When a large file is sent over the Internet, it is broken into packets. Which statement about these packets is true?$nf$, $nf$["Every packet must travel along the same route, in order.", "A packet that is lost can never be sent again.", "Packets may take different routes and arrive out of order; they are put back together when they arrive.", "Packets are only used for email, not for web pages."]$nf$::jsonb, $nf$C$nf$, NULL, 1, NULL, 4, NULL),
  ($nf$apmock-csp-w1-3-q06$nf$, $nf$apmock-csp-w1-3$nf$, 0, 'MCQ'::"ApQuestionType", $nf$In the network described in the passage, which single connection, if it stopped working, would make it impossible for computer A to reach computer E?$nf$, $nf$["A–B", "B–D", "C–D", "D–E"]$nf$::jsonb, $nf$D$nf$, NULL, 1, NULL, 5, $nf$A small office network has five computers, A, B, C, D and E. These pairs are connected directly:

A–B,  A–C,  B–D,  C–D,  D–E

Data can travel along any chain of connections. A network is fault tolerant when it keeps working even if one connection fails.$nf$),
  ($nf$apmock-csp-w1-3-q07$nf$, $nf$apmock-csp-w1-3$nf$, 0, 'MCQ'::"ApQuestionType", $nf$What does the Domain Name System (DNS) do?$nf$, $nf$["It translates names such as netfener.com into IP addresses.", "It encrypts web pages.", "It chooses the route each packet takes.", "It stores a copy of every website."]$nf$::jsonb, $nf$A$nf$, NULL, 1, NULL, 6, NULL),
  ($nf$apmock-csp-w1-3-q08$nf$, $nf$apmock-csp-w1-3$nf$, 0, 'MCQ'::"ApQuestionType", $nf$A video-call app sends a steady stream of small packets. Speed matters more than making sure every packet arrives. Which protocol fits best?$nf$, $nf$["HTTP", "TCP", "UDP", "DNS"]$nf$::jsonb, $nf$C$nf$, NULL, 1, NULL, 7, NULL),
  ($nf$apmock-csp-w1-3-q09$nf$, $nf$apmock-csp-w1-3$nf$, 0, 'MCQ'::"ApQuestionType", $nf$Deniz gets an email that looks like it is from her school. It says her account will be closed unless she clicks a link and types her password. This is an example of:$nf$, $nf$["a computer virus", "a denial-of-service attack", "multifactor authentication", "phishing"]$nf$::jsonb, $nf$D$nf$, NULL, 1, NULL, 8, NULL),
  ($nf$apmock-csp-w1-3-q10$nf$, $nf$apmock-csp-w1-3$nf$, 0, 'MCQ'::"ApQuestionType", $nf$Which of these passwords is the strongest?$nf$, $nf$["`password123`", "`Ankara1990`", "`T!g3r-Lamp-Orbit-92`", "`qwerty`"]$nf$::jsonb, $nf$C$nf$, NULL, 1, NULL, 9, NULL),
  ($nf$apmock-csp-w1-3-q11$nf$, $nf$apmock-csp-w1-3$nf$, 0, 'MCQ'::"ApQuestionType", $nf$Ana wants Ben to send her a message that only she can read, using public key encryption. Which key should Ben use to encrypt it?$nf$, $nf$["Ben's public key", "Ben's private key", "Ana's private key", "Ana's public key"]$nf$::jsonb, $nf$D$nf$, NULL, 1, NULL, 10, NULL),
  ($nf$apmock-csp-w1-3-q12$nf$, $nf$apmock-csp-w1-3$nf$, 0, 'MCQ'::"ApQuestionType", $nf$What is the decimal (base 10) value of the binary number `1011 0010`?$nf$, $nf$["176", "178", "180", "182"]$nf$::jsonb, $nf$B$nf$, NULL, 1, NULL, 11, NULL),
  ($nf$apmock-csp-w1-3-q13$nf$, $nf$apmock-csp-w1-3$nf$, 0, 'MCQ'::"ApQuestionType", $nf$What is the decimal number 45 written in 8-bit binary?$nf$, $nf$["`0010 1011`", "`0010 1101`", "`0011 0101`", "`0101 1010`"]$nf$::jsonb, $nf$B$nf$, NULL, 1, NULL, 12, NULL),
  ($nf$apmock-csp-w1-3-q14$nf$, $nf$apmock-csp-w1-3$nf$, 0, 'MCQ'::"ApQuestionType", $nf$How many different values can be represented using 6 bits?$nf$, $nf$["6", "12", "36", "64"]$nf$::jsonb, $nf$D$nf$, NULL, 1, NULL, 13, NULL),
  ($nf$apmock-csp-w1-3-q15$nf$, $nf$apmock-csp-w1-3$nf$, 0, 'MCQ'::"ApQuestionType", $nf$Student ID numbers are stored in binary and go up by 1 for each new student. The last ID given out was `1001 0011`. What is the next ID?$nf$, $nf$["`1001 0100`", "`1001 0111`", "`1101 0100`", "`1101 0111`"]$nf$::jsonb, $nf$A$nf$, NULL, 1, NULL, 14, NULL),
  ($nf$apmock-csp-w1-3-q16$nf$, $nf$apmock-csp-w1-3$nf$, 0, 'MCQ'::"ApQuestionType", $nf$Using ASCII, which list of decimal codes stores the word `CAB`?$nf$, $nf$["65 66 67", "67 65 66", "67 66 65", "99 97 98"]$nf$::jsonb, $nf$B$nf$, NULL, 1, NULL, 15, NULL),
  ($nf$apmock-csp-w1-3-q17$nf$, $nf$apmock-csp-w1-3$nf$, 0, 'MCQ'::"ApQuestionType", $nf$An image stores each pixel as three values (red, green and blue), and each value uses 8 bits. How many bits does one pixel use?$nf$, $nf$["3", "8", "11", "24"]$nf$::jsonb, $nf$D$nf$, NULL, 1, NULL, 16, NULL),
  ($nf$apmock-csp-w1-3-q18$nf$, $nf$apmock-csp-w1-3$nf$, 0, 'MCQ'::"ApQuestionType", $nf$A program stores whole numbers using 4 bits, so it can hold only 0 to 15. What happens when it adds 9 and 8?$nf$, $nf$["It stores 17 correctly.", "It rounds the answer to 15 and reports no error.", "The result needs more than 4 bits, so an overflow error occurs.", "It changes the answer into a decimal with more digits."]$nf$::jsonb, $nf$C$nf$, NULL, 1, NULL, 17, NULL),
  ($nf$apmock-csp-w1-3-q19$nf$, $nf$apmock-csp-w1-3$nf$, 0, 'MCQ'::"ApQuestionType", $nf$A bank compresses its records to save space, but every digit must be exactly the same when the file is opened again. Which kind of compression should it use?$nf$, $nf$["Lossy, because it always makes smaller files", "Lossless, because the original data can be rebuilt exactly", "Either; both always rebuild the exact data", "None; numbers cannot be compressed"]$nf$::jsonb, $nf$B$nf$, NULL, 1, NULL, 18, NULL),
  ($nf$apmock-csp-w1-3-q20$nf$, $nf$apmock-csp-w1-3$nf$, 0, 'MCQ'::"ApQuestionType", $nf$A program calculates `0.1 + 0.2` and shows `0.30000000000000004`. What is the most likely reason?$nf$, $nf$["The numbers were typed incorrectly.", "Real numbers are stored with a limited number of bits, so some can only be approximated: a rounding error.", "An overflow error happened because the numbers are too large.", "The program used ASCII instead of binary."]$nf$::jsonb, $nf$B$nf$, NULL, 1, NULL, 19, NULL),
  ($nf$apmock-csp-w1-3-q21$nf$, $nf$apmock-csp-w1-3$nf$, 1, 'FRQ'::"ApQuestionType", $nf$(a) Explain how sending the scores as packets lets the data arrive even if one router along the way stops working.

(b) Describe one way the school can stop someone who intercepts the packets from reading the scores, and explain why it works.$nf$, NULL, NULL, $nf$4 marks.
(a) 1: packets travel independently / can take different routes.
(a) 1: if a router fails, packets are re-routed through other routers (redundancy) and reassembled at the destination.
(b) 1: names encryption (e.g. HTTPS / TLS, or public key encryption).
(b) 1: explains that intercepted data cannot be read without the key.
Do not award (b) for a password on the website alone.$nf$, 4, 180, 0, $nf$A school sends every student's exam scores from its office to a website over the Internet. The data passes through several routers on the way.$nf$),
  ($nf$apmock-csp-w1-3-q22$nf$, $nf$apmock-csp-w1-3$nf$, 1, 'FRQ'::"ApQuestionType", $nf$A school's app stores students' photos and their exam records.

(a) The app compresses files to save space. Explain why the exam records should use lossless compression while the photos may use lossy compression.

(b) The app stores each exam score in 7 bits. What is the largest score it can store? Explain what happens if it tries to store a score of 130.$nf$, NULL, NULL, $nf$4 marks.
(a) 1: lossless lets the records be rebuilt exactly, which matters because every digit must stay correct.
(a) 1: lossy loses some detail but makes smaller files; a small loss of photo quality is acceptable or hard to notice.
(b) 1: 127 (2^7 − 1).
(b) 1: 130 needs more than 7 bits, so an overflow error occurs (the stored value is wrong).$nf$, 4, 180, 1, NULL)
) AS v("id", "mockId", "section", "type", "prompt", "choices", "answerKey", "rubric", "marks", "wordLimit", "order", "stimulus")
WHERE EXISTS (SELECT 1 FROM "ap_mocks" WHERE "id" = 'apmock-csp-w1-3')
ON CONFLICT ("id") DO NOTHING;
