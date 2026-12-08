# Source of prisma/migrations/20261215100000_ap_csp_mock_weeks_1_3/migration.sql.
# AP CSP practice mock for course weeks 1-3 only (Computing Systems and Networks; Data).
# Run from the repo root: python3 scripts/ap-mocks/csp-weeks-1-3.py
import json, os
from collections import Counter

MOCK_ID = "apmock-csp-w1-3"
OLD_ID = "apmock-csp-1"
sections = [
  {"title": "Multiple choice", "minutes": 30, "directions": "20 questions on course weeks 1–3: computing systems, the Internet and security, and data representation. Choose the best answer for each question. No calculator is allowed; the Reference sheet (top bar) has binary place values and ASCII codes."},
  {"title": "Written response", "minutes": 20, "directions": "2 questions. Answer in full sentences and show any working. Your teacher marks this section using a rubric."},
]
reference = """Netfener data reference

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
  An RGB pixel stores red, green and blue values"""

Q = []
def mcq(prompt, choices, key, stimulus=None):
    Q.append(dict(section=0, type="MCQ", prompt=prompt, choices=choices, answerKey=key, marks=1, stimulus=stimulus))

# ---- Week 1: hardware and course introduction
mcq("Which part of a computer carries out the instructions of a program?",
    ["RAM", "The CPU (processor)", "The solid-state drive", "The network card"], "B")
mcq("Ece is writing an essay when the power suddenly goes off. When the computer restarts, everything she typed since her last save is gone. Why?",
    ["Unsaved work was held in RAM, which loses its contents without power.", "The solid-state drive was full.", "The CPU deleted the file to protect it.", "The essay was stored on the Internet and the connection dropped."], "A")
mcq("A computing innovation is an innovation that includes a computer program as an essential part of how it works. Which of these is a computing innovation?",
    ["A printed city map", "A ride-sharing app that matches drivers with riders", "A mechanical bicycle", "A paper wall calendar"], "B")
mcq("A task takes 60 seconds on one processor. It is split into three equal parts that run at the same time on three processors, and the parts do not depend on each other. About how long does the task take now?",
    ["20 seconds", "30 seconds", "60 seconds", "180 seconds"], "A")

# ---- Week 2: the Internet and security
mcq("When a large file is sent over the Internet, it is broken into packets. Which statement about these packets is true?",
    ["Every packet must travel along the same route, in order.", "Packets may take different routes and arrive out of order; they are put back together when they arrive.", "A packet that is lost can never be sent again.", "Packets are only used for email, not for web pages."], "B")
mcq("In the network described in the passage, which single connection, if it stopped working, would make it impossible for computer A to reach computer E?",
    ["A–B", "B–D", "C–D", "D–E"], "D",
    stimulus="A small office network has five computers, A, B, C, D and E. These pairs are connected directly:\n\nA–B,  A–C,  B–D,  C–D,  D–E\n\nData can travel along any chain of connections. A network is fault tolerant when it keeps working even if one connection fails.")
mcq("What does the Domain Name System (DNS) do?",
    ["It encrypts web pages.", "It translates names such as netfener.com into IP addresses.", "It chooses the route each packet takes.", "It stores a copy of every website."], "B")
mcq("A video-call app sends a steady stream of small packets. Speed matters more than making sure every packet arrives. Which protocol fits best?",
    ["HTTP", "TCP", "UDP", "DNS"], "C")
mcq("Deniz gets an email that looks like it is from her school. It says her account will be closed unless she clicks a link and types her password. This is an example of:",
    ["a computer virus", "phishing", "multifactor authentication", "a denial-of-service attack"], "B")
mcq("Which of these passwords is the strongest?",
    ["`password123`", "`Ankara1990`", "`T!g3r-Lamp-Orbit-92`", "`qwerty`"], "C")
mcq("Ana wants Ben to send her a message that only she can read, using public key encryption. Which key should Ben use to encrypt it?",
    ["Ben's public key", "Ben's private key", "Ana's public key", "Ana's private key"], "C")

# ---- Week 3: binary, ASCII and data representation
mcq("What is the decimal (base 10) value of the binary number `1011 0010`?",
    ["176", "178", "180", "182"], "B")
mcq("What is the decimal number 45 written in 8-bit binary?",
    ["`0010 1011`", "`0010 1101`", "`0011 0101`", "`0101 1010`"], "B")
mcq("How many different values can be represented using 6 bits?",
    ["6", "12", "36", "64"], "D")
mcq("Student ID numbers are stored in binary and go up by 1 for each new student. The last ID given out was `1001 0011`. What is the next ID?",
    ["`1001 0100`", "`1001 0111`", "`1101 0100`", "`1101 0111`"], "A")
mcq("Using ASCII, which list of decimal codes stores the word `CAB`?",
    ["65 66 67", "67 65 66", "67 66 65", "99 97 98"], "B")
mcq("An image stores each pixel as three values (red, green and blue), and each value uses 8 bits. How many bits does one pixel use?",
    ["3", "8", "11", "24"], "D")
mcq("A program stores whole numbers using 4 bits, so it can hold only 0 to 15. What happens when it adds 9 and 8?",
    ["It stores 17 correctly.", "The result needs more than 4 bits, so an overflow error occurs.", "It rounds the answer to 15 and reports no error.", "It changes the answer into a decimal with more digits."], "B")
mcq("A bank compresses its records to save space, but every digit must be exactly the same when the file is opened again. Which kind of compression should it use?",
    ["Lossy, because it always makes smaller files", "Lossless, because the original data can be rebuilt exactly", "Either; both always rebuild the exact data", "None; numbers cannot be compressed"], "B")
mcq("A program calculates `0.1 + 0.2` and shows `0.30000000000000004`. What is the most likely reason?",
    ["The numbers were typed incorrectly.", "Real numbers are stored with a limited number of bits, so some can only be approximated: a rounding error.", "An overflow error happened because the numbers are too large.", "The program used ASCII instead of binary."], "B")

# ---- Written response
Q.append(dict(section=1, type="FRQ", marks=4, wordLimit=180,
  stimulus="A school sends every student's exam scores from its office to a website over the Internet. The data passes through several routers on the way.",
  prompt="(a) Explain how sending the scores as packets lets the data arrive even if one router along the way stops working.\n\n(b) Describe one way the school can stop someone who intercepts the packets from reading the scores, and explain why it works.",
  rubric="4 marks.\n(a) 1: packets travel independently / can take different routes.\n(a) 1: if a router fails, packets are re-routed through other routers (redundancy) and reassembled at the destination.\n(b) 1: names encryption (e.g. HTTPS / TLS, or public key encryption).\n(b) 1: explains that intercepted data cannot be read without the key.\nDo not award (b) for a password on the website alone."))
Q.append(dict(section=1, type="FRQ", marks=4, wordLimit=180,
  prompt="A school's app stores students' photos and their exam records.\n\n(a) The app compresses files to save space. Explain why the exam records should use lossless compression while the photos may use lossy compression.\n\n(b) The app stores each exam score in 7 bits. What is the largest score it can store? Explain what happens if it tries to store a score of 130.",
  rubric="4 marks.\n(a) 1: lossless lets the records be rebuilt exactly, which matters because every digit must stay correct.\n(a) 1: lossy loses some detail but makes smaller files; a small loss of photo quality is acceptable or hard to notice.\n(b) 1: 127 (2^7 − 1).\n(b) 1: 130 needs more than 7 bits, so an overflow error occurs (the stored value is wrong)."))

# Spread the keys evenly (5 each of A-D): move the key in questions whose choices have no natural order.
TARGET = {0: "A", 1: "C", 2: "A", 4: "C", 6: "A", 8: "D", 9: "C", 10: "D", 17: "C", 18: "B", 19: "B"}
L = "ABCD"
for i, letter in TARGET.items():
    q = Q[i]
    a, b = L.index(q["answerKey"]), L.index(letter)
    q["choices"][a], q["choices"][b] = q["choices"][b], q["choices"][a]
    q["answerKey"] = letter
counts = Counter(q["answerKey"] for q in Q if q["type"] == "MCQ")
print(counts)

def lit(s):
    if s is None: return "NULL"
    tag = "$nf$"
    assert tag not in s
    return f"{tag}{s}{tag}"

total = sum(s["minutes"] for s in sections)
desc = "Practice mock for course weeks 1–3: Computing Systems and Networks (hardware, computing innovations, the Internet, security) and Data (binary, ASCII, data representation). 20 multiple-choice questions and 2 written responses."
out = ["""-- AP CSP practice mock for course weeks 1-3 (replaces the weeks 1-4 mock, which is archived so any
-- results on it are kept). Original Netfener material. Owned by the first admin account; skipped if
-- there is no admin yet. Safe to run more than once.
UPDATE "ap_mocks" SET "status" = 'ARCHIVED', "updatedAt" = CURRENT_TIMESTAMP WHERE "id" = 'apmock-csp-1' AND "status" <> 'ARCHIVED';

INSERT INTO "ap_mocks" ("id", "subjectId", "ownerTeacherId", "title", "description", "status", "sections", "timeLimitMinutes", "calculator", "scratchNotes", "reference", "breakMinutes", "approvedById", "publishedAt", "updatedAt")
SELECT %s, 'ap-computer-science-principles', u."id", %s, %s, 'PUBLISHED', %s::jsonb, %d, false, true, %s, 5, u."id", CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM "users" u
WHERE u."role" IN ('SUPER_ADMIN', 'ADMIN') AND EXISTS (SELECT 1 FROM "ap_subjects" WHERE "id" = 'ap-computer-science-principles')
ORDER BY CASE u."role" WHEN 'SUPER_ADMIN' THEN 0 ELSE 1 END, u."createdAt"
LIMIT 1
ON CONFLICT ("id") DO NOTHING;
""" % (lit(MOCK_ID), lit("AP CSP Practice Mock 1: Weeks 1–3"), lit(desc), lit(json.dumps(sections, ensure_ascii=False)), total, lit(reference))]
order = {0: 0, 1: 0}
ENUM = '"ApQuestionType"'
rows = []
for i, q in enumerate(Q):
    qid = f"{MOCK_ID}-q{i+1:02d}"
    o = order[q["section"]]; order[q["section"]] += 1
    choices = lit(json.dumps(q["choices"], ensure_ascii=False)) + "::jsonb" if q["type"] == "MCQ" else "NULL"
    rows.append(f"  ({lit(qid)}, {lit(MOCK_ID)}, {q['section']}, '{q['type']}'::{ENUM}, {lit(q['prompt'])}, {choices}, {lit(q.get('answerKey'))}, {lit(q.get('rubric'))}, {q['marks']}, {q.get('wordLimit') or 'NULL'}, {o}, {lit(q.get('stimulus'))})")
out.append("""INSERT INTO "ap_mock_questions" ("id", "mockId", "section", "type", "prompt", "choices", "answerKey", "rubric", "marks", "wordLimit", "order", "stimulus")
SELECT v.* FROM (VALUES
""" + ",\n".join(rows) + """
) AS v("id", "mockId", "section", "type", "prompt", "choices", "answerKey", "rubric", "marks", "wordLimit", "order", "stimulus")
WHERE EXISTS (SELECT 1 FROM "ap_mocks" WHERE "id" = '%s')
ON CONFLICT ("id") DO NOTHING;
""" % MOCK_ID)
d = "prisma/migrations/20261215100000_ap_csp_mock_weeks_1_3"
os.makedirs(d, exist_ok=True)
open(d + "/migration.sql", "w").write("\n".join(out))
print(len(Q), "questions,", total, "minutes")
