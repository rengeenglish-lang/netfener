import { branches, builder, cards, links, scale, timeline } from "./helpers";
import type { Visual } from "./types";

export const b2Visuals: Record<string, Visual> = {
  "past-modals": scale([
    [5, "can't have gone", "impossible"], [50, "might have gone", "possible"], [95, "must have gone", "almost certain"],
  ], "Guessing about the past: modal + have + past participle."),
  passive: builder([
    "Active :: s:Someone | v:stole | o:my bike.",
    "Passive :: s:My bike | a:was | v:stolen.",
    "Perfect :: s:My bike | a:has been | v:found.",
    "Future :: s:It | a:will be | v:returned.",
  ], "Passive = be (in any tense) + past participle."),
  "third-conditional": branches([
    ["unreal", "If I had known", "I would have helped."],
    ["unreal", "If she hadn't called", "I wouldn't have known."],
  ], "Imagining a different past: if + had done, would have done."),
  "b2-future-perfect": timeline(20, [
    { kind: "point", at: 55, label: "finish (done before June)" },
    { kind: "point", at: 80, label: "June: deadline", tone: "spark" },
  ], "Will have done = complete before a future deadline.", "A finishing point before a future deadline in June."),
  "b2-future-perfect-duration": timeline(30, [
    { kind: "span", from: 5, to: 80, label: "will have been working for 10 years" },
    { kind: "point", at: 80, label: "May", tone: "spark" },
  ], "Will have been + -ing measures time up to a future point.", "A bar from the past to a future point in May, labelled will have been working for 10 years."),
  "b2-mixed-conditions": branches([
    ["unreal", "If I had studied medicine (past)", "I would be a doctor now (present)."],
    ["unreal", "If I were braver (present)", "I would have spoken up (past)."],
  ], "Mixed conditionals join different times."),
  "b2-regret-wishes": cards([
    ["😔💸", "I wish I had more money.", "now (past form)", "wish + past"],
    ["😣🗣️", "I wish I hadn't said that.", "regret about the past", "wish + had done"],
    ["😤🔊", "I wish you would stop.", "annoyance", "wish + would"],
  ], "Wish moves the verb back to show it isn't real."),
  "b2-causative": cards([
    ["💇", "I had my hair cut.", "someone else did it", "have + object + done"],
    ["🚗🔧", "We got the car repaired.", "informal", "get + object + done"],
    ["✂️🙋", "I cut my hair.", "I did it myself"],
  ], "Have / get something done = you arrange a service."),
  "b2-reporting-patterns": cards([
    ["🙅", "She refused to sign.", "verb + to", "refuse / agree / promise"],
    ["👉🧑", "He advised me to wait.", "verb + person + to", "advise / warn / remind"],
    ["💡", "She suggested taking a break.", "verb + -ing", "suggest / deny / admit"],
  ], "Each reporting verb has its own pattern."),
  "b2-reported-questions": builder([
    "Direct :: w:Where | a:do | s:you | v:live?",
    "Reported :: s:She | v:asked | w:where | s:I | v:lived.",
    "Yes/no :: s:She | v:asked | w:if | s:I | a:was | o:ready.",
  ], "Reported questions use statement order — no do, no question mark."),
  "b2-nondefining-relatives": cards([
    ["🎯", "The man who called is here.", "which man? (defining)", "no commas"],
    ["➕ℹ️", "My father, who is 70, still works.", "extra information", ", who ,"],
  ], "Commas = extra information. No commas = which one."),
  "b2-relative-prepositions": builder([
    "Informal :: o:the colleague | s:I | v:work | o:with",
    "Formal :: o:the colleague | m:with whom | s:I | v:work",
  ], "Formal English moves the preposition before whom / which."),
  "b2-quantifier-scope": cards([
    ["👥", "Most people like music.", "in general", "most"],
    ["🎓", "Most of the students passed.", "a specific group", "most of the"],
    ["✌️✅", "Both are good.", "two together", "both"],
    ["✌️🚫", "Neither works.", "not one of two", "neither"],
  ], "Most (general) vs most of the (specific)."),
  "b2-comparison-degree": scale([
    [10, "slightly better", "small difference"], [50, "much better", "big difference"], [95, "by far the best", "the very top"],
  ], "Make comparisons more precise."),
  "b2-concession-patterns": links([
    ["Even though he's rich,", "even though", "he lives simply.", "contrast"],
    ["Even if it rains,", "even if", "we'll go.", "condition"],
    ["Despite having little time,", "despite", "she finished.", "contrast"],
  ], "Even though = real fact. Even if = maybe."),
  "b2-conditional-alternatives": links([
    ["I won't go", "unless", "you come.", "condition"],
    ["You can go", "as long as", "you're back by ten.", "condition"],
    ["Take a coat", "in case", "it gets cold.", "purpose"],
  ], "Unless = if not. In case = just to be safe."),
  "b2-past-habits": timeline(85, [
    { kind: "repeat", from: 8, to: 60, label: "every summer we would go / used to go to the coast" },
  ], "Would and used to for repeated past actions. Only used to for states.", "Repeated dots in the past for a habit."),
  "b2-gerund-meaning": cards([
    ["🧠⏮️", "I remember locking it.", "a memory", "remember + -ing"],
    ["📝⏭️", "Remember to lock it.", "a task to do", "remember + to"],
    ["🚭", "He stopped smoking.", "quit", "stop + -ing"],
    ["🚶🚬", "He stopped to smoke.", "paused in order to", "stop + to"],
  ], "-ing usually looks back. To usually looks forward."),
  "b2-present-deduction": scale([
    [5, "can't be", "impossible"], [50, "might / could be", "possible"], [95, "must be", "almost certain"],
  ], "Guessing about now from the evidence."),
  "b2-future-arrangements": cards([
    ["📅", "I'm meeting him at 3.", "fixed arrangement", "present continuous"],
    ["🎯", "I'm going to apply.", "intention", "going to"],
    ["⚡", "I'll get it!", "decided now", "will"],
    ["🚆", "It starts at 9.", "timetable", "present simple"],
  ], "Choose the future form by how fixed the plan is."),
  "b2-emphatic-do": builder([
    "Normal :: s:I | v:like | o:it.",
    "Emphatic :: s:I | m:DO | v:like | o:it!",
    "Past :: s:I | m:DID | v:call | o:you!",
  ], "Stressed do / does / did adds emphasis or corrects someone."),
  "b2-narrative-duration": timeline(90, [
    { kind: "span", from: 15, to: 55, label: "had been crying" },
    { kind: "point", at: 60, label: "red eyes", tone: "spark" },
  ], "Had been + -ing explains what was happening before a past moment.", "A bar labelled had been crying before a past point labelled red eyes."),
  "b2-modal-passives": builder([
    "Rule :: s:It | a:must be | v:signed.",
    "Possible :: s:It | a:can be | v:done | o:online.",
    "Past :: s:It | a:should have been | v:sent.",
  ], "Modal + be + past participle."),
  "b2-articles-reference": cards([
    ["🆕📄", "A study found…", "first mention", "a"],
    ["🔁📄", "The study showed…", "already mentioned", "the"],
    ["☕🌍", "Coffee may protect the heart.", "in general", "Ø"],
  ], "A to introduce, the to refer back, nothing for general ideas."),
  "b2-conditionals-overview": branches([
    ["fact", "If you heat ice,", "it melts.", "zero: always true"],
    ["real", "If it rains,", "we'll stay in.", "first: real future"],
    ["unreal", "If I had money,", "I'd travel.", "second: imagined now"],
    ["unreal", "If I'd known,", "I'd have come.", "third: imagined past"],
  ], "Real or imagined? Present, future or past?"),
  "b2-gerund-infinitive-forms": cards([
    ["🙉", "I hate being interrupted.", "passive -ing", "being done"],
    ["⏮️", "He denied having taken it.", "earlier action", "having done"],
    ["✔️", "It needs to be checked.", "passive to", "to be done"],
    ["🚪", "She seems to have left.", "earlier action", "to have done"],
  ], "Passive and perfect forms of -ing and to."),
  "b2-reduced-relatives": builder([
    "Full (active) :: o:the man | s:who | a:is | v:sitting | o:there",
    "Shorter (active) :: o:the man | v:sitting | o:there",
    "Full (passive) :: o:books | s:which | a:were | v:published | o:in 2020",
    "Shorter (passive) :: o:books | v:published | o:in 2020",
  ], "Drop who / which + be to make a shorter clause."),
  "b2-so-such-that": links([
    ["It was so cold", "that", "we went home.", "result"],
    ["It was such a cold day", "that", "we went home.", "result"],
  ], "So + adjective, such + noun → that + result."),
  "b2-transitions": links([
    ["It's cheap.", "Moreover,", "it's fast.", "addition"],
    ["It's cheap.", "However,", "it's slow.", "contrast"],
    ["Sales fell.", "As a result,", "jobs were cut.", "result"],
  ], "Transitions link two separate sentences."),
  "b2-rather-time-past": cards([
    ["🏠", "I'd rather stay home.", "same person", "+ verb"],
    ["🚭👉", "I'd rather you didn't smoke.", "another person", "+ past"],
    ["⏰", "It's time we left.", "it's time", "+ past"],
  ], "After would rather (someone) and it's time, a past form means now."),
};

