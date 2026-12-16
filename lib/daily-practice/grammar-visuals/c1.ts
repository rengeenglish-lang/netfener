import { builder, cards, links, scale, timeline } from "./helpers";
import type { Visual } from "./types";

export const c1Visuals: Record<string, Visual> = {
  inversion: builder([
    "Normal :: s:I | a:have | n:never | v:seen | o:such chaos.",
    "Inverted :: n:Never | m:have | s:I | v:seen | o:such chaos.",
    "Normal (no helper) :: s:She | n:rarely | v:complains.",
    "Inverted (add does) :: n:Rarely | m:does | s:she | v:complain.",
  ], "A negative word at the front → helper verb before the subject."),
  hedging: scale([
    [5, "may suggest", "very cautious"], [40, "appears to", "cautious"], [70, "is likely to", "fairly sure"], [98, "proves", "certain (only with full evidence)"],
  ], "Match how strongly you claim something to your evidence."),
  "participle-clauses": cards([
    ["🚶👀", "Walking home, I saw an accident.", "same time, active", "-ing"],
    ["✅🚪", "Having finished, she left.", "earlier action", "having done"],
    ["🌉🕰️", "Built in 1890, the bridge…", "passive", "past participle"],
  ], "Short clauses that share the subject of the main clause."),
  "c1-aspect-framing": cards([
    ["🏛️", "The firm trains all staff in-house.", "established practice", "simple"],
    ["🔄", "We're holding more meetings online.", "temporary trend", "continuous"],
  ], "The same activity can be framed as permanent or temporary."),
  "c1-perfect-perspective": timeline(55, [
    { kind: "point", at: 20, label: "had become outdated (before 2010)" },
    { kind: "span", from: 35, to: 55, label: "have shown (up to now)" },
    { kind: "point", at: 85, label: "will have halved (by 2030)", tone: "spark" },
  ], "Perfect forms look back from a reference point: past, now or future.", "Three perfect forms: had become before a past point, have shown up to now, will have halved by a future point."),
  "c1-future-in-past": timeline(80, [
    { kind: "point", at: 25, label: "then: I was going to call", hollow: true },
    { kind: "arrow", from: 25, to: 55, label: "planned future" },
    { kind: "point", at: 55, label: "didn't happen", tone: "spark" },
  ], "Looking at the future from a point in the past.", "From a past point, an arrow to a planned future event that did not happen."),
  "c1-reporting-complements": cards([
    ["🙅⬅️", "He denied taking it.", "+ -ing", "deny / admit"],
    ["👉🧑", "They urged us to act.", "+ person + to", "urge / persuade"],
    ["🗣️📄", "She argued that costs were high.", "+ that", "argue / claim"],
    ["💳", "He insisted on paying.", "+ preposition + -ing", "insist on"],
  ], "Reporting verbs carry meaning and a pattern."),
  "c1-distancing-passives": cards([
    ["📰", "It is reported that the firm will merge.", "It + passive + that"],
    ["🌍🧳", "He is believed to live abroad.", "Subject + passive + to"],
    ["🚪⏮️", "She is thought to have left.", "earlier: to have done"],
  ], "Report a claim without saying it is your own view."),
  "c1-nominalisation-process": cards([
    ["📈", "Prices increased sharply.", "verb", "increase"],
    ["📈📦", "a sharp increase in prices", "noun", "increase"],
    ["🧑‍⚖️", "They decided → their decision", "keep who did it", "decision"],
  ], "Turn a process into a noun — but keep the agent visible."),
  "c1-dense-noun-phrases": builder([
    "Before the head :: o:a recent | o:government | v:report",
    "After the head :: v:report | o:on youth unemployment",
    "Whole phrase :: o:a recent government | v:report | o:on youth unemployment",
  ], "Find the head noun (purple), then what comes before and after it."),
  "c1-ellipsis-dialogue": builder([
    "Question :: a:Have | s:you | v:finished?",
    "Full answer :: o:Yes, | s:I | a:have | v:finished.",
    "With ellipsis :: o:Yes, | s:I | a:have.",
  ], "Leave out what the listener already knows."),
  "c1-substitution": cards([
    ["👕🔴", "I prefer the red one.", "replaces a noun", "one"],
    ["👟👟", "the bigger ones", "plural", "ones"],
    ["💭", "I think so.", "replaces a clause", "so"],
    ["✅", "They promised to act and have done so.", "replaces an action", "do so"],
  ], "Replace words instead of repeating them."),
  "c1-reference-chains": links([
    ["Costs rose by 40%.", "This increase", "forced firms to close.", "result"],
    ["Two methods were tested.", "The latter", "proved cheaper.", "addition"],
  ], "This + summary noun and the latter point back clearly."),
  "c1-scope-negation": cards([
    ["🧑‍🎓🧑‍🎓🧑‍🎓❌", "Not all students passed.", "some failed"],
    ["❌❌❌", "None of the students passed.", "zero passed"],
    ["❓", "All the students didn't pass.", "unclear — avoid"],
  ], "Where you put not changes the meaning."),
  "c1-modal-commitment": cards([
    ["🤝", "I'll help you.", "willingness", "will"],
    ["🚪🔒", "The door won't open.", "refusal", "won't"],
    ["🧦😤", "He will leave his socks everywhere!", "annoying habit", "will"],
    ["👴🎣", "We would go fishing.", "past habit", "would"],
  ], "Will and would show attitude, not only future."),
  "c1-obligation-register": scale([
    [5, "need not", "not necessary"], [40, "are encouraged to", "recommended"], [70, "should", "expected"], [98, "are required to", "binding"],
  ], "From optional to binding — choose the strength you mean."),
  "c1-mandative-subjunctive": builder([
    "Normal :: s:He | v:applies | o:now.",
    "After recommend :: o:We recommend that | s:he | m:apply | o:now.",
    "After essential :: o:It is essential that | s:she | m:be | o:informed.",
  ], "After recommend / insist / essential that…, use the base form for every subject."),
  "c1-complement-meaning": cards([
    ["🗣️➡️", "He went on talking.", "continued the same thing", "go on + -ing"],
    ["🗣️⏭️", "She went on to discuss costs.", "moved to a new topic", "go on + to"],
    ["😔⏮️", "I regret saying it.", "sorry about the past", "regret + -ing"],
    ["📢", "I regret to inform you…", "formal bad news", "regret + to"],
  ], "-ing or to? The meaning changes."),
  "c1-relative-prepositions": builder([
    "Informal :: o:the extent | s:it | v:worked | o:to",
    "Formal :: o:the extent | m:to which | s:it | v:worked",
  ], "Formal: preposition + which / whom at the start of the clause."),
  "c1-apposition": cards([
    ["👩‍🔬", "Dr Lee, the lead author, spoke first.", "extra information", ", … ,"],
    ["📚", "The novelist Orhan Pamuk spoke.", "identifies which one", "no commas"],
    ["📊", "GDP, or gross domestic product, …", "defines a term", ", or … ,"],
  ], "A noun phrase beside a noun to rename or explain it."),
  "c1-conditional-qualification": links([
    ["We'll sign", "provided that", "the price is fixed.", "condition"],
    ["It will fail", "unless", "it gets funding.", "condition"],
    ["Save your work;", "otherwise", "you'll lose it.", "condition"],
  ], "Conditions without if."),
  "c1-cohesive-relations": links([
    ["Sales fell;", "consequently,", "stores closed.", "result"],
    ["Cities grew;", "by contrast,", "villages shrank.", "contrast"],
    ["Prices rose in Spain.", "Similarly,", "they rose in Italy.", "addition"],
  ], "Choose the connector for its meaning."),
  "c1-polite-distance": scale([
    [5, "I want you to send it.", "direct"], [50, "Could you send it?", "polite"], [95, "I was wondering if you might send it.", "very diplomatic"],
  ], "Past forms and might create polite distance."),
  "c1-question-design": builder([
    "Direct :: w:How | a:was | s:the figure | v:calculated?",
    "Embedded :: o:Could you explain | w:how | s:the figure | a:was | v:calculated?",
  ], "Embedded questions keep statement order."),
  "c1-inverted-conditionals": builder([
    "Past, with if :: w:If | s:I | a:had | v:known, | o:I'd have come.",
    "Past, inverted :: m:Had | s:I | v:known, | o:I'd have come.",
    "Future, with if :: w:If | s:you | a:should | v:need | o:help, | o:call me.",
    "Future, inverted :: m:Should | s:you | v:need | o:help, | o:call me.",
  ], "Drop if and put had / should / were first."),
  "c1-two-object-passives": builder([
    "Active :: s:They | v:gave | o:me | o:a refund.",
    "Passive 1 :: s:I | a:was | v:given | o:a refund.",
    "Passive 2 :: s:A refund | a:was | v:given | o:to me.",
  ], "Verbs like give and offer have two passives."),
  "c1-ever-words": cards([
    ["🎁", "Take whatever you like.", "any thing", "whatever"],
    ["☎️", "Whoever calls, I'm out.", "any person", "whoever"],
    ["🗺️", "Sit wherever you want.", "any place", "wherever"],
    ["🏋️", "However hard I try…", "no matter how", "however"],
  ], "-ever words mean any / no matter which."),
  "c1-sentential-relatives": cards([
    ["⏰😤", "He was late, which annoyed us.", "comments on the whole clause", ", which"],
    ["👥", "ten people, most of whom agreed", "people", "of whom"],
    ["📄📄", "20 reports, half of which were useless", "things", "of which"],
  ], "Which can refer back to a whole idea."),
  "c1-noun-clause-subjects": builder([
    "What-clause :: s:What surprised me | v:was | o:the price.",
    "Whether-clause :: s:Whether it works | v:is | o:unclear.",
    "With it :: s:It | v:is | o:unclear | o:whether it works.",
  ], "A whole clause can be the subject (blue). It takes a singular verb."),
  "c1-compound-adjectives": cards([
    ["✈️🕙", "a ten-hour flight", "number + singular noun"],
    ["⭐📚", "a well-known writer", "adverb + participle"],
    ["❤️🧑", "a kind-hearted man", "adjective + noun-ed"],
  ], "Hyphenate before the noun."),
};

