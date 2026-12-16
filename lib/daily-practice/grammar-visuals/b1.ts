import { bars, branches, builder, cards, links, scale, signs, timeline } from "./helpers";
import type { Visual } from "./types";

export const b1Visuals: Record<string, Visual> = {
  "present-perfect": timeline(80, [
    { kind: "span", from: 8, to: 80, label: "have lived here (since 2015 → now)" },
    { kind: "point", at: 40, label: "visited Rome (time not said)", hollow: true },
  ], "The present perfect connects the past to now.", "A bar that reaches now for a continuing situation, and an open point for an experience at an unstated time."),
  "first-conditional": branches([
    ["real", "If it rains tomorrow", "we'll stay at home."],
    ["real", "If you don't hurry", "you'll miss the bus."],
  ], "A real possibility in the future: if + present, will + verb."),
  "relative-clauses": cards([
    ["👩‍⚕️", "the woman who lives here", "people", "who"],
    ["🚲", "the bike which I bought", "things", "which"],
    ["👩‍⚕️🚲", "the person / thing that…", "both", "that"],
  ], "Who for people, which for things, that for both."),
  "b1-perfect-progress": cards([
    ["✉️✉️✉️", "I've written three emails.", "result / how many", "have done"],
    ["⌨️⏳", "I've been writing all day.", "activity / how long", "have been doing"],
  ], "Simple for the result. Progressive for the activity and how long it lasted."),
  "b1-past-background": timeline(88, [
    { kind: "span", from: 10, to: 70, label: "the sun was shining (background)" },
    { kind: "point", at: 45, label: "a car stopped", tone: "spark" },
  ], "Past continuous paints the scene. Past simple tells the events.", "A long background bar with a short event in the middle."),
  "b1-earlier-past": timeline(90, [
    { kind: "point", at: 25, label: "film had started (1st)", tone: "spark" },
    { kind: "point", at: 55, label: "we arrived (2nd)" },
  ], "Past perfect = the earlier of two past events.", "Two past points: the film had started first, then we arrived."),
  "b1-used-to": timeline(80, [
    { kind: "repeat", from: 8, to: 50, label: "used to play football (not now)" },
    { kind: "point", at: 80, label: "now: I don't", hollow: true },
  ], "Used to = a past habit or state that is finished.", "Repeated dots in the past for a habit, stopping before now."),
  "b1-obligation-choice": signs([
    ["must", "have to / must", "necessary"],
    ["mustnt", "mustn't", "forbidden"],
    ["optional", "don't have to", "you can choose"],
  ], "Three very different meanings."),
  "b1-practical-advice": scale([
    [10, "you could", "an idea"], [50, "you should / ought to", "good advice"], [95, "you'd better", "a warning"],
  ], "From a soft idea to strong advice."),
  "b1-second-conditional": branches([
    ["unreal", "If I had more money", "I'd travel the world."],
    ["unreal", "If I were you", "I'd take the job."],
  ], "Imagined now or future: if + past, would + verb."),
  "b1-reported-statements": builder([
    "She says :: o:\" | s:I | a:am | v:tired | o:\"",
    "She said :: s:she | a:was | v:tired.",
    "He says :: o:\" | s:I | a:will | v:help | o:\"",
    "He said :: s:he | a:would | v:help.",
  ], "When we report, the verb often moves one step back: am → was, will → would."),
  "b1-gerunds-infinitives": cards([
    ["😊🍳", "I enjoy cooking.", "enjoy / avoid / finish", "+ -ing"],
    ["🧭✈️", "We decided to travel.", "decide / hope / plan", "+ to"],
    ["🌧️", "It started raining / to rain.", "both are fine", "-ing / to"],
  ], "Some verbs take -ing, others take to + verb."),
  "b1-reason-result": links([
    ["We left", "because", "it was late.", "reason"],
    ["We left", "because of", "the rain.", "reason"],
    ["It was late,", "so", "we left.", "result"],
  ], "Because + clause, because of + noun, so + result."),
  "b1-contrast": links([
    ["Although it was cold,", "although", "we swam.", "contrast"],
    ["Despite the cold,", "despite", "we swam.", "contrast"],
    ["It was cold.", "However,", "we swam.", "contrast"],
  ], "Although + clause, despite + noun, however between sentences."),
  "b1-indirect-questions": builder([
    "Direct :: w:Where | m:is | s:the station?",
    "Indirect :: o:Could you tell me | w:where | s:the station | a:is?",
  ], "Inside a polite question, use normal statement order."),
  "b1-question-tags": cards([
    ["➕➖", "You're Ali, aren't you?", "positive → negative tag"],
    ["➖➕", "It isn't far, is it?", "negative → positive tag"],
    ["🔁", "She works here, doesn't she?", "no helper → do/does"],
  ], "Flip the sign in the tag."),
  "b1-future-continuous": timeline(20, [
    { kind: "span", from: 55, to: 85, label: "will be flying" },
    { kind: "point", at: 70, label: "9 am tomorrow", tone: "spark" },
  ], "Will be + -ing: in progress at a future moment.", "A bar in the future around 9 am tomorrow, labelled will be flying."),
  "b1-time-clauses": links([
    ["I'll text you", "as soon as", "I land.", "time"],
    ["Wait here", "until", "I come back.", "time"],
  ], "No will after when, until, as soon as — use the present."),
  "b1-too-enough": { type: "gauge", caption: "Not big enough → big enough → too big.", alt: "A gauge from not enough, through enough, to too much." },
  "b1-quantity": cards([
    ["🙂👥", "a few friends", "some — enough", "a few"],
    ["😟👤", "few friends", "almost none", "few"],
    ["🙂🧂", "a little salt", "some — enough", "a little"],
    ["😟⏳", "little time", "almost none", "little"],
  ], "With a = positive. Without a = not enough."),
  "b1-subject-questions": builder([
    "Subject question :: w:Who | v:broke | o:the window?",
    "Object question :: w:Who | a:did | s:you | v:call?",
  ], "If the question word is the subject, don't use did."),
  "b1-polite-requests": scale([
    [5, "Can you…?", "direct"], [50, "Could you…?", "polite"], [95, "Would you mind + -ing?", "very polite"],
  ], "Softer requests are easier to accept."),
  "b1-purpose": links([
    ["I'm saving", "to / in order to", "buy a car.", "purpose"],
    ["Speak up", "so that", "everyone can hear.", "purpose"],
  ], "To + verb, or so that + a new subject."),
  "b1-reflexives": cards([
    ["🤕", "I hurt myself.", "same person", "myself"],
    ["🧍", "She lives by herself.", "alone", "by herself"],
    ["🤝", "They help each other.", "A ↔ B", "each other"],
  ], "Reflexive = the same person. Each other = two people to one another."),
  "b1-still-anymore": cards([
    ["🏠➡️", "She still lives here.", "continues", "still"],
    ["🏠🚫", "She doesn't live here anymore.", "stopped", "anymore"],
    ["✅⏩", "I've already finished.", "earlier than expected", "already"],
  ], "Still = continues. Anymore = stopped."),
  "b1-passive-basics": builder([
    "Active :: s:They | v:grow | o:coffee | o:in Brazil.",
    "Passive :: s:Coffee | a:is | v:grown | o:in Brazil.",
  ], "Passive: be + past participle. The thing becomes the subject."),
  "b1-passive-progressive": cards([
    ["🚧", "The road is being repaired.", "in progress now", "is being + done"],
    ["🎟️✅", "The tickets have been sold.", "finished, result now", "have been + done"],
  ], "Being = happening now. Been = completed."),
  "b1-ed-ing-adjectives": cards([
    ["😴", "I'm bored.", "how I feel", "-ed"],
    ["📺", "The film is boring.", "what causes it", "-ing"],
    ["😃", "She's excited.", "feeling", "-ed"],
    ["🎢", "It's exciting.", "cause", "-ing"],
  ], "-ed for the person's feeling, -ing for the thing that causes it."),
  "b1-get-adjective": cards([
    ["🌆→🌃", "It's getting dark.", "change", "get + adjective"],
    ["😐→😠", "He got angry.", "change", "got angry"],
    ["💍", "They got married.", "change of state", "got married"],
  ], "Get + adjective = become."),
  "b1-be-used-to": cards([
    ["🚬⏮️", "I used to smoke.", "past habit, finished", "used to + verb"],
    ["🌅🙂", "I'm used to getting up early.", "familiar now", "be used to + -ing"],
    ["🌧️➡️🙂", "You'll get used to the rain.", "becoming familiar", "get used to"],
  ], "Used to (past) is different from be used to (familiar)."),
  "b1-supposed-to": cards([
    ["🪖📋", "You're supposed to wear a helmet.", "a rule / expectation"],
    ["⏰❌", "The train was supposed to leave at 6.", "expected, but didn't"],
  ], "Be supposed to = what is expected."),
  "b1-whose-clauses": cards([
    ["👨🚗💨", "the man whose car was stolen", "his car → whose car", "whose"],
    ["🏢📦", "a company whose products sell well", "its products → whose", "whose"],
  ], "Whose + noun replaces his / her / its / their."),
  "b1-object-relatives": builder([
    "With that :: o:the book | o:that | s:I | v:read",
    "Without :: o:the book | s:I | v:read",
    "Must stay :: o:the man | s:who | v:called",
  ], "Leave out who / which / that when another subject follows."),
  "b1-preposition-gerund": cards([
    ["🍳⭐", "good at cooking", "adjective + preposition", "+ -ing"],
    ["📖❤️", "interested in learning", "adjective + preposition", "+ -ing"],
    ["👋😊", "looking forward to seeing you", "to is a preposition here", "+ -ing"],
  ], "After a preposition, use verb-ing."),
  "b1-gerund-subject": builder([
    "Gerund :: s:Swimming | v:is | o:good for you.",
    "It + to :: s:It | v:is | o:good for you | o:to swim.",
  ], "A verb-ing can be the subject. It takes a singular verb."),
  "b1-must-conclusion": scale([
    [5, "can't be", "I'm sure it's not true"], [50, "might be", "possible"], [95, "must be", "I'm sure it's true"],
  ], "How sure are you? can't → might → must."),
  "b1-that-clauses": builder([
    "Verb + that :: s:I | v:think | o:(that) | s:he | v:is right.",
    "Adjective + that :: s:I'm | o:glad | o:(that) | s:you | v:came.",
  ], "A that-clause is a full sentence after think, know, sure, glad…"),
  "b1-if-whether": builder([
    "Question :: m:Is | s:she | o:home?",
    "Embedded :: s:I | v:don't know | w:if | s:she | a:is | o:home.",
  ], "Yes/no questions inside a sentence use if / whether + statement order."),
  "b1-say-tell-ask": cards([
    ["🗣️", "She said (that)…", "no listener needed", "say"],
    ["🗣️👂", "She told me (that)…", "+ listener", "tell"],
    ["🗣️❓", "He asked me where…", "a question / request", "ask"],
  ], "Tell needs a listener. Ask is for questions and requests."),
  "b1-quoted-speech": cards([
    ["💬", "\"I'm ready,\" she said.", "comma inside the quote"],
    ["💬❓", "\"Where are you?\" he asked.", "? inside the quote"],
    ["💬❗", "\"Stop!\" she shouted.", "! inside the quote"],
  ], "Punctuation goes inside the quotation marks."),
  "b1-changing-comparatives": bars([
    ["Jan", 30], ["Mar", 50], ["May", 70], ["Jul", 92, true],
  ], "It's getting hotter and hotter."),
  "b1-superlative-ever": cards([
    ["🎬🏆", "the best film I've ever seen", "superlative + ever"],
    ["🎬🚫", "I've never seen a better film.", "never + comparative"],
  ], "Two ways to say the same thing."),
  "b1-comparative-modifiers": bars([
    ["shop A €30", 30], ["B: slightly", 26], ["C: much", 10, true],
  ], "Much / far for a big difference; slightly / a bit for a small one."),
  "b1-phrasal-separable": builder([
    "Noun object :: v:Turn | o:off | o:the TV.",
    "Or split :: v:Turn | o:the TV | o:off.",
    "Pronoun :: v:Turn | m:it | o:off.",
  ], "With a pronoun, it goes in the middle: turn it off."),
  "b1-phrasal-intransitive": cards([
    ["🚗💥", "The car broke down.", "stopped working"],
    ["✈️", "The plane took off.", "left the ground"],
    ["🥛🚫", "We ran out of milk.", "have none left"],
    ["⏰🛏️", "I got up at 7.", "left bed"],
  ], "Phrasal verbs with special meanings."),
  "b1-adjective-prepositions": cards([
    ["😨🕷️", "afraid of spiders", "", "of"],
    ["📐⭐", "good at maths", "", "at"],
    ["📸", "interested in photos", "", "in"],
    ["😟📝", "worried about the exam", "", "about"],
  ], "Each adjective has its own preposition."),
  "b1-verb-prepositions": cards([
    ["🌦️", "It depends on the weather.", "", "on"],
    ["🚌", "I'm waiting for the bus.", "", "for"],
    ["🎧", "Listen to this!", "", "to"],
    ["🗣️", "We discussed the plan.", "no preposition", "Ø"],
  ], "Learn the verb and its preposition together."),
  "b1-general-articles": cards([
    ["🐶🐶", "Dogs are loyal.", "all dogs in general", "Ø"],
    ["🎵", "Music relaxes me.", "music in general", "Ø"],
    ["🐶🏡", "The dogs next door bark.", "specific dogs", "the"],
  ], "No article for things in general. The for specific ones."),
  "b1-who-whom-agreement": builder([
    "Subject :: o:the man | s:who | v:called | o:me",
    "Object (formal) :: o:the man | o:whom | s:I | v:met",
    "Agreement :: o:students | s:who | v:arrive | o:late",
  ], "Who = subject, whom = object. The verb matches the noun before who."),
  "b1-noun-clauses-be": builder([
    "Question :: w:Who | m:is | s:that man?",
    "Inside a sentence :: o:Do you know | w:who | s:that man | a:is?",
  ], "In a noun clause, the subject comes before be."),
};
