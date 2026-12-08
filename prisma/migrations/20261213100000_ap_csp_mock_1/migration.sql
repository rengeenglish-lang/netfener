-- AP Computer Science Principles practice mock 1 (course weeks 1-4), ready to take.
-- Original Netfener material. Owned by the first admin account (who can edit it, mark it and
-- see it in /admin/ap); skipped if there is no admin yet. Safe to run more than once.
INSERT INTO "ap_mocks" ("id", "subjectId", "ownerTeacherId", "title", "description", "status", "sections", "timeLimitMinutes", "calculator", "scratchNotes", "reference", "breakMinutes", "approvedById", "publishedAt", "updatedAt")
SELECT $nf$apmock-csp-1$nf$, 'ap-computer-science-principles', u."id", $nf$AP CSP Practice Mock 1: Weeks 1–4$nf$, $nf$Practice mock for course weeks 1–4: Computing Systems and Networks (hardware, the Internet, security), Data (binary, ASCII, data representation) and Algorithms and Programming (pseudocode). 20 multiple-choice questions and 2 written responses.$nf$, 'PUBLISHED', $nf$[{"title": "Multiple choice", "minutes": 30, "directions": "20 questions. Choose the best answer for each question. No calculator is allowed.\nPseudocode in this section uses the notation on the Reference sheet (open Reference in the top bar). List indexes start at 1."}, {"title": "Written response", "minutes": 25, "directions": "2 questions. Answer in full sentences; for the algorithm question you may use the pseudocode on the Reference sheet or clear numbered steps. Your teacher marks this section using a rubric."}]$nf$::jsonb, 55, false, true, $nf$Netfener pseudocode reference

Assignment and output
  a ← expression          store the value in a
  DISPLAY(expression)     show the value

Arithmetic
  a + b   a − b   a * b   a / b
  a MOD b                 remainder (17 MOD 5 = 2)

Comparison and logic
  =  ≠  <  ≤  >  ≥        NOT   AND   OR

Selection
  IF (condition) { ... }
  IF (condition) { ... } ELSE { ... }

Iteration
  REPEAT n TIMES { ... }
  REPEAT UNTIL (condition) { ... }
  FOR EACH item IN list { ... }

Lists (the first item is at index 1)
  list ← [value1, value2, value3]
  list[i]                 the item at index i
  APPEND(list, value)     add value to the end
  LENGTH(list)            number of items

Procedures
  PROCEDURE name(p) { ... RETURN(value) }

Data
  n bits can represent 2^n different values
  ASCII: 'A' = 65, 'B' = 66, ... 'Z' = 90; 'a' = 97$nf$, 5, u."id", CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM "users" u
WHERE u."role" IN ('SUPER_ADMIN', 'ADMIN') AND EXISTS (SELECT 1 FROM "ap_subjects" WHERE "id" = 'ap-computer-science-principles')
ORDER BY CASE u."role" WHEN 'SUPER_ADMIN' THEN 0 ELSE 1 END, u."createdAt"
LIMIT 1
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "ap_mock_questions" ("id", "mockId", "section", "type", "prompt", "choices", "answerKey", "rubric", "marks", "wordLimit", "order", "stimulus")
SELECT v.* FROM (VALUES
  ($nf$apmock-csp-1-q01$nf$, $nf$apmock-csp-1$nf$, 0, 'MCQ'::"ApQuestionType", $nf$When a large file is sent over the Internet, it is broken into packets. Which statement about these packets is true?$nf$, $nf$["Packets may take different routes and arrive out of order; they are put back together when they arrive.", "Every packet must travel along the same route, in order.", "A packet that is lost cannot be sent again, so the whole file must be resent.", "Packets are only used for email; web pages are sent as one piece."]$nf$::jsonb, $nf$A$nf$, NULL, 1, NULL, 0, NULL),
  ($nf$apmock-csp-1-q02$nf$, $nf$apmock-csp-1$nf$, 0, 'MCQ'::"ApQuestionType", $nf$In the network described in the passage, which single connection, if it stopped working, would make it impossible for computer A to reach computer E?$nf$, $nf$["A–B", "B–D", "C–D", "D–E"]$nf$::jsonb, $nf$D$nf$, NULL, 1, NULL, 1, $nf$A small office network has five computers, A, B, C, D and E. These pairs are connected directly:

A–B,  A–C,  B–D,  C–D,  D–E

Data can travel along any chain of connections. A network is called fault tolerant when it keeps working even if one connection fails.$nf$),
  ($nf$apmock-csp-1-q03$nf$, $nf$apmock-csp-1$nf$, 0, 'MCQ'::"ApQuestionType", $nf$What does the Domain Name System (DNS) do?$nf$, $nf$["It translates names such as netfener.com into the IP addresses that computers use.", "It encrypts web pages so they cannot be read by others.", "It decides which route each packet takes between routers.", "It stores copies of every website in case the original goes offline."]$nf$::jsonb, $nf$A$nf$, NULL, 1, NULL, 2, NULL),
  ($nf$apmock-csp-1-q04$nf$, $nf$apmock-csp-1$nf$, 0, 'MCQ'::"ApQuestionType", $nf$A video-call app sends a steady stream of small packets. Speed matters more than guaranteeing that every single packet arrives. Which protocol is the best fit for sending these packets?$nf$, $nf$["HTTP", "TCP", "UDP", "DNS"]$nf$::jsonb, $nf$C$nf$, NULL, 1, NULL, 3, NULL),
  ($nf$apmock-csp-1-q05$nf$, $nf$apmock-csp-1$nf$, 0, 'MCQ'::"ApQuestionType", $nf$Deniz receives an email that looks like it is from her school. It says her account will be closed unless she clicks a link and types her password. This is an example of:$nf$, $nf$["phishing", "a computer virus", "multifactor authentication", "a denial-of-service attack"]$nf$::jsonb, $nf$A$nf$, NULL, 1, NULL, 4, NULL),
  ($nf$apmock-csp-1-q06$nf$, $nf$apmock-csp-1$nf$, 0, 'MCQ'::"ApQuestionType", $nf$Ana wants Ben to send her a secret message that only she can read, using public key encryption. Which key should Ben use to encrypt the message?$nf$, $nf$["Ben's public key", "Ben's private key", "Ana's public key", "Ana's private key"]$nf$::jsonb, $nf$C$nf$, NULL, 1, NULL, 5, NULL),
  ($nf$apmock-csp-1-q07$nf$, $nf$apmock-csp-1$nf$, 0, 'MCQ'::"ApQuestionType", $nf$What is the decimal (base 10) value of the binary number `1011 0010`?$nf$, $nf$["176", "178", "180", "182"]$nf$::jsonb, $nf$B$nf$, NULL, 1, NULL, 6, NULL),
  ($nf$apmock-csp-1-q08$nf$, $nf$apmock-csp-1$nf$, 0, 'MCQ'::"ApQuestionType", $nf$How many different values can be represented using 6 bits?$nf$, $nf$["6", "12", "36", "64"]$nf$::jsonb, $nf$D$nf$, NULL, 1, NULL, 7, NULL),
  ($nf$apmock-csp-1-q09$nf$, $nf$apmock-csp-1$nf$, 0, 'MCQ'::"ApQuestionType", $nf$In ASCII, the letter A has the value 65, which is `0100 0001` in binary. What is the ASCII value of the letter D in binary?$nf$, $nf$["`0100 0011`", "`0100 0100`", "`0100 0101`", "`0100 1000`"]$nf$::jsonb, $nf$B$nf$, NULL, 1, NULL, 8, NULL),
  ($nf$apmock-csp-1-q10$nf$, $nf$apmock-csp-1$nf$, 0, 'MCQ'::"ApQuestionType", $nf$A program stores whole numbers using 4 bits, so it can only hold the values 0 to 15. What happens when the program adds 9 and 8?$nf$, $nf$["It stores 1, because only 4 bits fit, and the result is wrong: an overflow error.", "It stores 17 correctly.", "It rounds the answer to 15 and reports no error.", "It converts the answer to a decimal number with more digits."]$nf$::jsonb, $nf$A$nf$, NULL, 1, NULL, 9, NULL),
  ($nf$apmock-csp-1-q11$nf$, $nf$apmock-csp-1$nf$, 0, 'MCQ'::"ApQuestionType", $nf$A bank needs to compress its records so they take less space, but every digit must be exactly the same after the file is opened again. Which kind of compression should it use?$nf$, $nf$["Lossless compression, because the original data can be rebuilt exactly", "Lossy compression, because it makes smaller files", "Either kind; both always rebuild the exact data", "No compression is possible for numbers"]$nf$::jsonb, $nf$A$nf$, NULL, 1, NULL, 10, NULL),
  ($nf$apmock-csp-1-q12$nf$, $nf$apmock-csp-1$nf$, 0, 'MCQ'::"ApQuestionType", $nf$A program calculates `0.1 + 0.2` and displays `0.30000000000000004`. What is the most likely reason?$nf$, $nf$["The programmer typed the numbers incorrectly.", "Real numbers are stored with a limited number of bits, so some values can only be approximated: a rounding error.", "The computer added the numbers in binary and forgot to convert them back.", "An overflow error occurred because the numbers are too large."]$nf$::jsonb, $nf$B$nf$, NULL, 1, NULL, 11, NULL),
  ($nf$apmock-csp-1-q13$nf$, $nf$apmock-csp-1$nf$, 0, 'MCQ'::"ApQuestionType", $nf$What is displayed when this code segment runs?
```
x ← 5
y ← 3
x ← x + y
y ← x − y
DISPLAY(x)
DISPLAY(y)
```$nf$, $nf$["`5` then `3`", "`8` then `3`", "`8` then `5`", "`3` then `5`"]$nf$::jsonb, $nf$C$nf$, NULL, 1, NULL, 12, NULL),
  ($nf$apmock-csp-1-q14$nf$, $nf$apmock-csp-1$nf$, 0, 'MCQ'::"ApQuestionType", $nf$What is displayed when this code segment runs?
```
total ← 0
REPEAT 4 TIMES
{
    total ← total + 3
}
DISPLAY(total)
```$nf$, $nf$["`3`", "`4`", "`7`", "`12`"]$nf$::jsonb, $nf$D$nf$, NULL, 1, NULL, 13, NULL),
  ($nf$apmock-csp-1-q15$nf$, $nf$apmock-csp-1$nf$, 0, 'MCQ'::"ApQuestionType", $nf$What is displayed when this code segment runs?
```
score ← 72
IF (score ≥ 90)
{
    DISPLAY("A")
}
ELSE
{
    IF (score ≥ 70)
    {
        DISPLAY("B")
    }
    ELSE
    {
        DISPLAY("C")
    }
}
```$nf$, $nf$["`A`", "`B`", "`C`", "`B` and then `C`"]$nf$::jsonb, $nf$B$nf$, NULL, 1, NULL, 14, NULL),
  ($nf$apmock-csp-1-q16$nf$, $nf$apmock-csp-1$nf$, 0, 'MCQ'::"ApQuestionType", $nf$An algorithm looks at every number in a list one by one and adds a number to a running total only if it is even. Which building blocks does this algorithm use?$nf$, $nf$["Sequencing only", "Sequencing and selection only", "Sequencing and iteration only", "Sequencing, selection and iteration"]$nf$::jsonb, $nf$D$nf$, NULL, 1, NULL, 15, NULL),
  ($nf$apmock-csp-1-q17$nf$, $nf$apmock-csp-1$nf$, 0, 'MCQ'::"ApQuestionType", $nf$This procedure is meant to return the largest number in a list.
```
PROCEDURE findMax(nums)
{
    max ← 0
    FOR EACH n IN nums
    {
        IF (n > max)
        {
            max ← n
        }
    }
    RETURN(max)
}
```
For which list does the procedure NOT return the correct answer?$nf$, $nf$["`[3, 9, 2]`", "`[0, 5, 5]`", "`[10]`", "`[-4, -7, -1]`"]$nf$::jsonb, $nf$D$nf$, NULL, 1, NULL, 16, NULL),
  ($nf$apmock-csp-1-q18$nf$, $nf$apmock-csp-1$nf$, 0, 'MCQ'::"ApQuestionType", $nf$What is displayed when this code segment runs?
```
nums ← [4, 7, 2, 9]
DISPLAY(nums[2])
```$nf$, $nf$["`4`", "`7`", "`2`", "An error, because lists start at index 0"]$nf$::jsonb, $nf$B$nf$, NULL, 1, NULL, 17, NULL),
  ($nf$apmock-csp-1-q19$nf$, $nf$apmock-csp-1$nf$, 0, 'MCQ'::"ApQuestionType", $nf$What is displayed when this code segment runs?
```
PROCEDURE double(n)
{
    RETURN(2 * n)
}
DISPLAY(double(double(3)))
```$nf$, $nf$["`6`", "`9`", "`12`", "`36`"]$nf$::jsonb, $nf$C$nf$, NULL, 1, NULL, 18, NULL),
  ($nf$apmock-csp-1-q20$nf$, $nf$apmock-csp-1$nf$, 0, 'MCQ'::"ApQuestionType", $nf$What is displayed when this code segment runs?
```
n ← 1
REPEAT UNTIL (n > 20)
{
    n ← n * 2
}
DISPLAY(n)
```$nf$, $nf$["`16`", "`20`", "`32`", "`64`"]$nf$::jsonb, $nf$C$nf$, NULL, 1, NULL, 19, NULL),
  ($nf$apmock-csp-1-q21$nf$, $nf$apmock-csp-1$nf$, 1, 'FRQ'::"ApQuestionType", $nf$(a) Explain how sending the scores as packets allows the data to arrive even if one router along the way stops working.

(b) Describe one way the school can stop someone who intercepts the packets from reading the scores, and explain why it works.$nf$, NULL, NULL, $nf$4 marks.
(a) 1: packets can travel independently / by different routes.
(a) 1: if a router fails, packets are re-routed through other routers (redundancy) and reassembled at the destination.
(b) 1: names encryption (e.g. HTTPS / TLS, or public key encryption).
(b) 1: explains that intercepted data cannot be read without the key (only the receiver can decrypt).
Accept equivalent wording; do not award (b) for a password on the website alone.$nf$, 4, 180, 0, $nf$A school sends every student's exam scores from its office to a website over the Internet. The data passes through several routers on the way.$nf$),
  ($nf$apmock-csp-1-q22$nf$, $nf$apmock-csp-1$nf$, 1, 'FRQ'::"ApQuestionType", $nf$A teacher has a list of test scores called `scores`.

(a) Write an algorithm, in pseudocode or clear numbered steps, that displays how many scores are 70 or more.

(b) Explain where your algorithm uses iteration and where it uses selection.$nf$, NULL, NULL, $nf$4 marks.
1: a counter starts at 0 before the loop.
1: iterates over every item in the list (FOR EACH / REPEAT over LENGTH(scores)).
1: selection with the correct condition (score ≥ 70) increases the counter; the count is displayed after the loop.
1: (b) correctly identifies the loop as iteration and the IF as selection.
Minor syntax slips are fine if the logic is clear. Example:
count ← 0
FOR EACH s IN scores { IF (s ≥ 70) { count ← count + 1 } }
DISPLAY(count)$nf$, 4, 220, 1, NULL)
) AS v("id", "mockId", "section", "type", "prompt", "choices", "answerKey", "rubric", "marks", "wordLimit", "order", "stimulus")
WHERE EXISTS (SELECT 1 FROM "ap_mocks" WHERE "id" = 'apmock-csp-1')
ON CONFLICT ("id") DO NOTHING;
