# Source of prisma/migrations/20261213100000_ap_csp_mock_1/migration.sql (AP CSP practice mock 1).
# Run from the repo root: python3 scripts/ap-mocks/csp-mock-1.py
import json, os
def code(*lines):
    """A pseudocode block (shown with its line breaks and indentation)."""
    return "```\n" + "\n".join(lines) + "\n```"

MOCK_ID = "apmock-csp-1"
sections = [
  {"title": "Multiple choice", "minutes": 30, "directions": "20 questions. Choose the best answer for each question. No calculator is allowed.\nPseudocode in this section uses the notation on the Reference sheet (open Reference in the top bar). List indexes start at 1."},
  {"title": "Written response", "minutes": 25, "directions": "2 questions. Answer in full sentences; for the algorithm question you may use the pseudocode on the Reference sheet or clear numbered steps. Your teacher marks this section using a rubric."},
]
reference = """Netfener pseudocode reference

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
  ASCII: 'A' = 65, 'B' = 66, ... 'Z' = 90; 'a' = 97"""

Q = []
def mcq(prompt, choices, key, stimulus=None):
    Q.append(dict(section=0, type="MCQ", prompt=prompt, choices=choices, answerKey=key, marks=1, stimulus=stimulus))

# ---- Big Idea 4: Computing Systems and Networks (weeks 1-2)
mcq("When a large file is sent over the Internet, it is broken into packets. Which statement about these packets is true?",
    ["Every packet must travel along the same route, in order.", "Packets may take different routes and arrive out of order; they are put back together when they arrive.", "A packet that is lost cannot be sent again, so the whole file must be resent.", "Packets are only used for email; web pages are sent as one piece."], "B")
mcq("In the network described in the passage, which single connection, if it stopped working, would make it impossible for computer A to reach computer E?",
    ["A–B", "B–D", "C–D", "D–E"], "D",
    stimulus="A small office network has five computers, A, B, C, D and E. These pairs are connected directly:\n\nA–B,  A–C,  B–D,  C–D,  D–E\n\nData can travel along any chain of connections. A network is called fault tolerant when it keeps working even if one connection fails.")
mcq("What does the Domain Name System (DNS) do?",
    ["It encrypts web pages so they cannot be read by others.", "It translates names such as netfener.com into the IP addresses that computers use.", "It decides which route each packet takes between routers.", "It stores copies of every website in case the original goes offline."], "B")
mcq("A video-call app sends a steady stream of small packets. Speed matters more than guaranteeing that every single packet arrives. Which protocol is the best fit for sending these packets?",
    ["HTTP", "TCP", "UDP", "DNS"], "C")
mcq("Deniz receives an email that looks like it is from her school. It says her account will be closed unless she clicks a link and types her password. This is an example of:",
    ["a computer virus", "phishing", "multifactor authentication", "a denial-of-service attack"], "B")
mcq("Ana wants Ben to send her a secret message that only she can read, using public key encryption. Which key should Ben use to encrypt the message?",
    ["Ben's public key", "Ben's private key", "Ana's public key", "Ana's private key"], "C")

# ---- Big Idea 2: Data (week 3)
mcq("What is the decimal (base 10) value of the binary number `1011 0010`?",
    ["176", "178", "180", "182"], "B")
mcq("How many different values can be represented using 6 bits?",
    ["6", "12", "36", "64"], "D")
mcq("In ASCII, the letter A has the value 65, which is `0100 0001` in binary. What is the ASCII value of the letter D in binary?",
    ["`0100 0011`", "`0100 0100`", "`0100 0101`", "`0100 1000`"], "B")
mcq("A program stores whole numbers using 4 bits, so it can only hold the values 0 to 15. What happens when the program adds 9 and 8?",
    ["It stores 17 correctly.", "It stores 1, because only 4 bits fit, and the result is wrong: an overflow error.", "It rounds the answer to 15 and reports no error.", "It converts the answer to a decimal number with more digits."], "B")
mcq("A bank needs to compress its records so they take less space, but every digit must be exactly the same after the file is opened again. Which kind of compression should it use?",
    ["Lossy compression, because it makes smaller files", "Lossless compression, because the original data can be rebuilt exactly", "Either kind; both always rebuild the exact data", "No compression is possible for numbers"], "B")
mcq("A program calculates `0.1 + 0.2` and displays `0.30000000000000004`. What is the most likely reason?",
    ["The programmer typed the numbers incorrectly.", "Real numbers are stored with a limited number of bits, so some values can only be approximated: a rounding error.", "The computer added the numbers in binary and forgot to convert them back.", "An overflow error occurred because the numbers are too large."], "B")

# ---- Big Idea 3: Algorithms and Programming (week 4)
mcq("What is displayed when this code segment runs?\n" + code("x ← 5", "y ← 3", "x ← x + y", "y ← x − y", "DISPLAY(x)", "DISPLAY(y)"),
    ["`5` then `3`", "`8` then `3`", "`8` then `5`", "`3` then `5`"], "C")
mcq("What is displayed when this code segment runs?\n" + code("total ← 0", "REPEAT 4 TIMES", "{", "    total ← total + 3", "}", "DISPLAY(total)"),
    ["`3`", "`4`", "`7`", "`12`"], "D")
mcq("What is displayed when this code segment runs?\n" + code("score ← 72", "IF (score ≥ 90)", "{", "    DISPLAY(\"A\")", "}", "ELSE", "{", "    IF (score ≥ 70)", "    {", "        DISPLAY(\"B\")", "    }", "    ELSE", "    {", "        DISPLAY(\"C\")", "    }", "}"),
    ["`A`", "`B`", "`C`", "`B` and then `C`"], "B")
mcq("An algorithm looks at every number in a list one by one and adds a number to a running total only if it is even. Which building blocks does this algorithm use?",
    ["Sequencing only", "Sequencing and selection only", "Sequencing and iteration only", "Sequencing, selection and iteration"], "D")
mcq("This procedure is meant to return the largest number in a list.\n" + code("PROCEDURE findMax(nums)", "{", "    max ← 0", "    FOR EACH n IN nums", "    {", "        IF (n > max)", "        {", "            max ← n", "        }", "    }", "    RETURN(max)", "}") + "\nFor which list does the procedure NOT return the correct answer?",
    ["`[3, 9, 2]`", "`[0, 5, 5]`", "`[-4, -7, -1]`", "`[10]`"], "C")
mcq("What is displayed when this code segment runs?\n" + code("nums ← [4, 7, 2, 9]", "DISPLAY(nums[2])"),
    ["`4`", "`7`", "`2`", "An error, because lists start at index 0"], "B")
mcq("What is displayed when this code segment runs?\n" + code("PROCEDURE double(n)", "{", "    RETURN(2 * n)", "}", "DISPLAY(double(double(3)))"),
    ["`6`", "`9`", "`12`", "`36`"], "C")
mcq("What is displayed when this code segment runs?\n" + code("n ← 1", "REPEAT UNTIL (n > 20)", "{", "    n ← n * 2", "}", "DISPLAY(n)"),
    ["`16`", "`20`", "`32`", "`64`"], "C")

# ---- Section II: written response
Q.append(dict(section=1, type="FRQ", marks=4, wordLimit=180,
  stimulus="A school sends every student's exam scores from its office to a website over the Internet. The data passes through several routers on the way.",
  prompt="(a) Explain how sending the scores as packets allows the data to arrive even if one router along the way stops working.\n\n(b) Describe one way the school can stop someone who intercepts the packets from reading the scores, and explain why it works.",
  rubric="4 marks.\n(a) 1: packets can travel independently / by different routes.\n(a) 1: if a router fails, packets are re-routed through other routers (redundancy) and reassembled at the destination.\n(b) 1: names encryption (e.g. HTTPS / TLS, or public key encryption).\n(b) 1: explains that intercepted data cannot be read without the key (only the receiver can decrypt).\nAccept equivalent wording; do not award (b) for a password on the website alone."))
Q.append(dict(section=1, type="FRQ", marks=4, wordLimit=220,
  prompt="A teacher has a list of test scores called `scores`.\n\n(a) Write an algorithm, in pseudocode or clear numbered steps, that displays how many scores are 70 or more.\n\n(b) Explain where your algorithm uses iteration and where it uses selection.",
  rubric="4 marks.\n1: a counter starts at 0 before the loop.\n1: iterates over every item in the list (FOR EACH / REPEAT over LENGTH(scores)).\n1: selection with the correct condition (score ≥ 70) increases the counter; the count is displayed after the loop.\n1: (b) correctly identifies the loop as iteration and the IF as selection.\nMinor syntax slips are fine if the logic is clear. Example:\ncount ← 0\nFOR EACH s IN scores { IF (s ≥ 70) { count ← count + 1 } }\nDISPLAY(count)"))

# Spread the correct answers evenly (5 each of A-D): move the key to a chosen position in
# questions whose choices have no natural order; ordered choices (numbers, outputs) stay put.
TARGET = {0: "A", 2: "A", 4: "A", 9: "A", 10: "A", 11: "B", 16: "D"}
L = "ABCD"
for i, letter in TARGET.items():
    q = Q[i]
    a, b = L.index(q["answerKey"]), L.index(letter)
    q["choices"][a], q["choices"][b] = q["choices"][b], q["choices"][a]
    q["answerKey"] = letter
from collections import Counter
print(Counter(q["answerKey"] for q in Q if q["type"] == "MCQ"))

def lit(s):
    if s is None: return "NULL"
    tag = "$nf$"
    assert tag not in s
    return f"{tag}{s}{tag}"

total = sum(s["minutes"] for s in sections)
desc = "Practice mock for course weeks 1–4: Computing Systems and Networks (hardware, the Internet, security), Data (binary, ASCII, data representation) and Algorithms and Programming (pseudocode). 20 multiple-choice questions and 2 written responses."
out = []
out.append("""-- AP Computer Science Principles practice mock 1 (course weeks 1-4), ready to take.
-- Original Netfener material. Owned by the first admin account (who can edit it, mark it and
-- see it in /admin/ap); skipped if there is no admin yet. Safe to run more than once.
INSERT INTO "ap_mocks" ("id", "subjectId", "ownerTeacherId", "title", "description", "status", "sections", "timeLimitMinutes", "calculator", "scratchNotes", "reference", "breakMinutes", "approvedById", "publishedAt", "updatedAt")
SELECT %s, 'ap-computer-science-principles', u."id", %s, %s, 'PUBLISHED', %s::jsonb, %d, false, true, %s, 5, u."id", CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM "users" u
WHERE u."role" IN ('SUPER_ADMIN', 'ADMIN') AND EXISTS (SELECT 1 FROM "ap_subjects" WHERE "id" = 'ap-computer-science-principles')
ORDER BY CASE u."role" WHEN 'SUPER_ADMIN' THEN 0 ELSE 1 END, u."createdAt"
LIMIT 1
ON CONFLICT ("id") DO NOTHING;
""" % (lit(MOCK_ID), lit("AP CSP Practice Mock 1: Weeks 1–4"), lit(desc), lit(json.dumps(sections, ensure_ascii=False)), total, lit(reference)))
order = {0: 0, 1: 0}
rows = []
ENUM = '"ApQuestionType"'
for i, q in enumerate(Q):
    qid = f"{MOCK_ID}-q{i+1:02d}"
    o = order[q["section"]]; order[q["section"]] += 1
    choices = lit(json.dumps(q["choices"], ensure_ascii=False)) + "::jsonb" if q["type"] == "MCQ" else "NULL"
    rows.append(f"  ({lit(qid)}, {lit(MOCK_ID)}, {q['section']}, '{q['type']}'::{ENUM}, {lit(q['prompt'])}, {choices}, {lit(q.get('answerKey'))}, {lit(q.get('rubric'))}, {q['marks']}, {q.get('wordLimit') or 'NULL'}, {o}, {lit(q.get('stimulus'))})")
out.append("""INSERT INTO "ap_mock_questions" ("id", "mockId", "section", "type", "prompt", "choices", "answerKey", "rubric", "marks", "wordLimit", "order", "stimulus")
SELECT v.* FROM (VALUES
""" + ",\n".join(rows) + """
) AS v("id", "mockId", "section", "type", "prompt", "choices", "answerKey", "rubric", "marks", "wordLimit", "order", "stimulus")
WHERE EXISTS (SELECT 1 FROM "ap_mocks" WHERE "id" = 'apmock-csp-1')
ON CONFLICT ("id") DO NOTHING;
""")
d = "prisma/migrations/20261213100000_ap_csp_mock_1"
os.makedirs(d, exist_ok=True)
open(d + "/migration.sql", "w").write("\n".join(out))
print(len(Q), "questions,", total, "minutes")
