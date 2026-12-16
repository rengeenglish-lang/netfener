import { branches, builder, cards, links, scale, timeline } from "./helpers";
import type { Visual } from "./types";

export const c2Visuals: Record<string, Visual> = {
  focus: builder([
    "Plain :: s:The manager | v:approved | o:the budget.",
    "It-cleft :: o:It was | m:the manager | s:who | v:approved | o:it.",
    "Wh-cleft :: s:What I need | v:is | m:a holiday.",
  ], "Clefts spotlight one part of the sentence (dashed)."),
  concession: links([
    ["Risky as it was,", "as", "the plan worked.", "contrast"],
    ["Much as I admire her,", "much as", "I disagree.", "contrast"],
    ["Admittedly, the data are limited;", "still,", "the trend is clear.", "contrast"],
  ], "Admit the obstacle, then keep your main point."),
  counterfactual: branches([
    ["unreal", "If she hadn't moved abroad (past)", "she'd be here now (present)."],
    ["unreal", "But for the delay", "we'd have arrived on time."],
    ["unreal", "Had they listened", "it would have been avoided."],
  ], "Imagined alternatives across different times."),
  "c2-narrative-present": timeline(90, [
    { kind: "point", at: 30, label: "So I walk in… (told in the present)", tone: "spark" },
    { kind: "point", at: 75, label: "Years later, I understood. (past)" },
  ], "The historical present brings a past scene close; the past steps back.", "A past scene told in the present, and a later reflection told in the past."),
  "c2-epistemic-future-perfect": scale([
    [5, "might have heard", "unsure"], [50, "probably heard", "likely"], [95, "will have heard by now", "confident inference"],
  ], "Will have done can mean 'I'm sure this has already happened'."),
  "c2-retrospective-modality": cards([
    ["🍷✅🙃", "You needn't have brought wine.", "you did — unnecessary", "needn't have"],
    ["🚶🚫", "I didn't need to queue.", "not necessary (didn't)", "didn't need to"],
    ["😠☎️", "You could have told me!", "criticism", "could have"],
  ], "Looking back at what was necessary or possible."),
  "c2-irrealis-comparison": cards([
    ["🌧️", "It looks as if it's going to rain.", "probably true", "normal tense"],
    ["👑🙄", "He talks as if he were the boss.", "not true", "past / were"],
    ["👻", "She looked as if she had seen a ghost.", "unreal past", "had done"],
  ], "A tense step back after as if = not real."),
  "c2-scalar-scope": cards([
    ["🎯", "I only saw Tom.", "nobody else", "only"],
    ["😲", "Even Ali passed!", "the least expected", "even"],
    ["🤏", "It was merely a suggestion.", "nothing more", "merely"],
  ], "Put the focus word next to what it limits."),
  "c2-determiner-stance": cards([
    ["❔👩", "Some woman called.", "unknown person", "some"],
    ["🤷", "Any fool could do it.", "no matter who", "any"],
    ["🚫🎓", "He's no expert.", "far from it", "no"],
  ], "Determiners can also show attitude."),
  "c2-extraposition": builder([
    "Heavy subject :: s:That the report was withheld | v:is | o:regrettable.",
    "With it :: s:It | v:is | o:regrettable | m:that the report was withheld.",
  ], "Move a long clause to the end and put it at the start."),
  "c2-spoken-dislocation": cards([
    ["🗣️🎬", "That film, I loved it.", "topic first (speech)"],
    ["🗣️☕", "It's lovely, this coffee.", "tail (speech)"],
    ["📝", "I loved that film.", "formal writing"],
  ], "Natural in speech, avoided in formal writing."),
  "c2-absolute-adjuncts": cards([
    ["🪑👔", "The chairman having arrived, the meeting began.", "own subject + -ing"],
    ["☕🤲", "Her hands wrapped round a mug, she sat.", "own subject + participle"],
    ["🌤️", "Weather permitting, we'll eat outside.", "fixed phrase"],
  ], "A short clause with its own subject sets the scene."),
  "c2-verbless-clauses": builder([
    "Full (time) :: w:When | s:you | a:are | o:in doubt, | v:ask.",
    "Verbless (time) :: w:When | o:in doubt, | v:ask.",
    "Full (contrast) :: w:Though | s:it | a:is | o:expensive, | o:it's worth it.",
    "Verbless (contrast) :: w:Though | o:expensive, | o:it's worth it.",
  ], "Leave out subject + be when they are obvious."),
  "c2-coordinated-gapping": builder([
    "Full :: s:Ali | v:ordered | o:fish, | o:and | s:Sara | v:ordered | o:chicken.",
    "Gapped :: s:Ali | v:ordered | o:fish, | o:and | s:Sara, | o:chicken.",
  ], "The repeated verb is dropped; a comma marks the gap."),
  "c2-comparison-parallelism": cards([
    ["🌡️🇪🇸 vs 🌡️🇳🇴", "Spain's climate is warmer than that of Norway.", "climate vs climate ✔"],
    ["🌡️🇪🇸 vs 🇳🇴", "Spain's climate is warmer than Norway.", "climate vs country ✘"],
  ], "Compare like with like: use that of / those of."),
  "c2-free-indirect-voice": cards([
    ["📖", "She paused.", "narrator"],
    ["💭", "Was he really going to leave?", "her thought, no 'she thought'"],
    ["🗓️", "Tomorrow was Monday. Oh no.", "her voice, past tense"],
  ], "The narrator's frame blends with a character's thoughts."),
  "c2-performative-commitment": scale([
    [5, "we will aim to", "effort only"], [50, "we will try to", "intention"], [95, "we undertake / guarantee", "binding commitment"],
  ], "Choose the verb that matches the promise you can keep."),
  "c2-presupposition-triggers": cards([
    ["🚭", "Have you stopped smoking?", "assumes you smoked"],
    ["🔁❌", "She failed again.", "assumes she failed before"],
    ["❓📉", "Why did it fail?", "assumes it failed"],
    ["⚖️", "Did it meet its targets?", "neutral"],
  ], "Some words quietly assume things are true."),
  "c2-exceptive-qualification": cards([
    ["👥 − 👤", "Everyone came except Ali.", "+ noun", "except"],
    ["✅ − 💰", "It's good, except that it lacks a budget.", "+ clause", "except that"],
    ["🧹 − 🍳", "All rooms were clean save the kitchen.", "formal", "save"],
  ], "Name the exception precisely."),
  "c2-correlative-comparatives": links([
    ["The more you read,", "the more", "you understand.", "result"],
    ["The longer the form,", "the fewer", "people finish it.", "result"],
  ], "As one thing changes, the other changes too."),
  "c2-content-relative-clauses": cards([
    ["📄💬", "the claim that taxes rose", "says WHAT the claim is", "content"],
    ["📄👉", "the claim that he made", "says WHICH claim", "relative"],
  ], "Test: can you use which? Only for the relative clause."),
  "c2-backshift-viewpoint": cards([
    ["⏮️", "He said he was hungry.", "true then", "backshift"],
    ["🌍", "She said the Earth is round.", "still true", "no backshift"],
  ], "Backshift is a choice of viewpoint, not an automatic rule."),
  "c2-speech-act-conditionals": links([
    ["If I may add a point,", "if I may", "the risk is high.", "condition"],
    ["There are biscuits,", "if", "you're hungry.", "condition"],
  ], "The if-clause is about saying, not about the facts."),
  "c2-rhetorical-questions": cards([
    ["🏖️❓", "Who doesn't love a holiday?", "means: everyone does"],
    ["🙄", "Isn't it obvious?", "means: it is"],
    ["🌟", "What a result!", "exclamation"],
    ["🙏", "How kind you are!", "exclamation"],
  ], "Questions and exclamations that make a point."),
  "c2-formulaic-subjunctive": cards([
    ["🤷", "Be that as it may", "even so"],
    ["🌪️", "Come what may", "whatever happens"],
    ["⚙️", "If need be", "if necessary"],
    ["👑", "God save the King", "a wish"],
  ], "Fixed phrases with the base form of the verb."),
  "c2-modal-perfect-progressive": cards([
    ["🚿", "She might have been showering.", "ongoing past activity", "might have been + -ing"],
    ["📢🙉", "You should have been told.", "passive", "should have been + done"],
  ], "Modal + have been + -ing or + past participle."),
  "c2-so-such-inversion": builder([
    "Normal :: s:The music | v:was | o:so loud | o:that we left.",
    "Fronted :: m:So loud | v:was | s:the music | o:that we left.",
  ], "Move so + adjective to the front and invert for strong emphasis."),
  "c2-perfect-participle-clauses": timeline(90, [
    { kind: "point", at: 30, label: "having read the instructions (1st)" },
    { kind: "point", at: 60, label: "he started (2nd)", tone: "spark" },
  ], "Having done = finished before the main action.", "Two points: having read the instructions first, then he started."),
  "c2-concessive-fronting": builder([
    "Adjective :: m:Strange | o:as | s:it | a:may | v:seem, | o:it's true.",
    "Verb :: m:Try | o:as | s:I | a:might, | o:I couldn't.",
  ], "Front the key word, then as + subject + verb (no inversion)."),
  "c2-nominal-relatives": cards([
    ["👀", "What you see is what you get.", "the thing that", "what"],
    ["🏆", "Whoever wins gets a prize.", "the person who", "whoever"],
    ["🎁", "Take whatever you need.", "anything that", "whatever"],
  ], "These words contain their own noun."),
};
