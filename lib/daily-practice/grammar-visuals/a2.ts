import { bars, builder, cards, links, scale, signs, timeline } from "./helpers";
import type { Visual } from "./types";

export const a2Visuals: Record<string, Visual> = {
  "a2-adverbs-manner": cards([
    ["🐢", "a slow car", "adjective → describes a thing", "slow"],
    ["🐢🚗", "He drives slowly.", "adverb → describes an action", "slowly"],
    ["⭐", "a good singer", "adjective", "good"],
    ["🎤", "She sings well.", "adverb (irregular)", "well"],
  ], "Adjective + -ly = adverb. It tells you HOW someone does something."),
  "a2-degree-adverbs": scale([
    [5, "a bit cold", "a little"], [50, "quite cold", "medium"], [95, "very cold", "strong"],
  ], "A bit, quite and very make an adjective weaker or stronger."),
  "a2-could-requests": cards([
    ["🙏🪟", "Could you open the window?", "you do it", "Could you…?"],
    ["🙋🪑", "Could I sit here?", "I do it (permission)", "Could I…?"],
    ["👍", "Sure! / Of course.", "yes"],
    ["🙇", "Sorry, I can't.", "no"],
  ], "Could you…? asks someone to help. Could I…? asks for permission."),
  "a2-would-like": cards([
    ["🍝", "I'd like the pasta.", "+ noun", "'d like"],
    ["🧾", "We'd like to pay.", "+ to + verb", "'d like to"],
    ["🥤❓", "Would you like a drink?", "offer", "Would you like…?"],
    ["😋", "I'd love to!", "a warm yes"],
  ], "Order and offer politely with would like."),
  "a2-purpose-infinitive": links([
    ["I went to the shop", "to", "buy bread.", "purpose"],
    ["She's saving money", "to", "buy a car.", "purpose"],
  ], "To + verb answers the question Why?"),
  "a2-want-need-to": cards([
    ["✈️💭", "I want to travel.", "a wish", "want to"],
    ["🛏️❗", "She needs to rest.", "necessary", "needs to"],
    ["🙅", "You don't need to come.", "not necessary", "don't need to"],
  ], "Want / need + to + base verb."),
  "a2-will-offers": cards([
    ["☎️", "The phone's ringing! — I'll get it.", "decide now", "I'll"],
    ["👜", "Shall I carry that?", "offer", "Shall I…?"],
    ["🤐", "I won't tell anyone.", "promise", "won't"],
  ], "I'll for a decision you make right now, often to help."),
  "a2-because-so": links([
    ["I stayed home", "because", "I was ill.", "reason"],
    ["I was ill,", "so", "I stayed home.", "result"],
  ], "Because → the reason. So → the result."),
  "a2-indefinite-pronouns": cards([
    ["👤❔", "someone", "a person (positive)"],
    ["📦❔", "something", "a thing (positive)"],
    ["❓👤", "anyone?", "questions / negatives"],
    ["🚫👤", "no one / nothing", "zero"],
    ["👥✅", "everyone", "all people"],
    ["📍❔", "somewhere", "a place"],
  ], "Some- (positive), any- (questions and negatives), no- (zero), every- (all)."),
  "a2-non-action-verbs": cards([
    ["🧠", "I know.", "state → not -ing", "know"],
    ["❤️", "She loves it.", "state → not -ing", "love"],
    ["💭", "I'm thinking about it.", "action of thinking → -ing OK", "thinking"],
    ["🚫", "I'm knowing", "wrong"],
  ], "State verbs (know, like, want, need) usually don't use -ing."),
  "a2-ed-spelling-sound": cards([
    ["🚶", "walked", "/t/"],
    ["⚽", "played", "/d/"],
    ["🙏", "wanted", "/ɪd/ after t or d"],
    ["🛑", "stopped", "double the consonant"],
    ["📖", "studied", "y → ied"],
  ], "Spelling and three sounds of -ed."),
  "a2-irregular-past": cards([
    ["🚶", "go → went"], ["👀", "see → saw"], ["🛒", "buy → bought"], ["✍️", "write → wrote"], ["🍽️", "eat → ate"], ["📸", "take → took"],
  ], "Common irregular past forms — learn them as pairs."),
  "a2-since-for": timeline(85, [
    { kind: "span", from: 25, to: 85, label: "for 5 years" },
    { kind: "point", at: 25, label: "since 2020", tone: "spark" },
  ], "Since = the start point. For = the length of time. Both reach now.", "A bar from a start point labelled since 2020 to now, labelled for 5 years."),
  "a2-perfect-vs-past": timeline(80, [
    { kind: "point", at: 30, label: "went (in 2019) — finished time", tone: "spark" },
    { kind: "span", from: 6, to: 80, label: "have been (any time up to now)" },
  ], "Past simple for a stated finished time. Present perfect for any time up to now.", "A point in 2019 labelled went, and a bar up to now labelled have been."),
  "a2-present-for-future": cards([
    ["🚆🕕", "The train leaves at 6.", "timetable", "present simple"],
    ["👫📅", "I'm meeting Sam on Friday.", "personal arrangement", "present continuous"],
  ], "Timetables use the present simple. Your plans use the present continuous."),
  "a2-future-time-clauses": links([
    ["When I get home,", "→", "I'll call you.", "time"],
    ["As soon as she arrives,", "→", "we'll start.", "time"],
  ], "After when / as soon as / before / until, use the present — not will."),
  "a2-could-ability": cards([
    ["👶🏊", "I could swim at 5.", "past ability", "could"],
    ["🤒", "She couldn't come.", "past: not able", "couldn't"],
    ["🔮", "I'll be able to help.", "future ability", "will be able to"],
  ], "Could = past ability. Be able to for other tenses."),
  "a2-permission": scale([
    [5, "Can I…?", "friendly"], [50, "Could I…?", "polite"], [95, "May I…?", "very polite"],
  ], "Three ways to ask for permission, from friendly to very polite."),
  "a2-had-better-ought": signs([
    ["advice", "should / ought to", "a good idea"],
    ["must", "had better", "a warning: or else!"],
  ], "Had better is stronger than should — something bad may happen."),
  "a2-preferences": cards([
    ["☕ > 🍵", "I prefer coffee to tea.", "prefer A to B"],
    ["🐱 > 🐶", "I like cats better than dogs.", "like A better than B"],
    ["🏠 > 🎉", "I'd rather stay home.", "would rather + verb"],
  ], "Three ways to say what you like more."),
  "a2-so-too-either-neither": cards([
    ["🍕👍", "I love pizza.", "So do I. / Me too.", "+ / +"],
    ["🏊🙅", "I can't swim.", "Neither can I. / I can't either.", "− / −"],
  ], "Agree with the same idea: so / too for positives, neither / either for negatives."),
  "a2-who-whose": cards([
    ["🧑❓", "Who is that?", "a person", "who"],
    ["👜❓", "Whose bag is it?", "the owner", "whose"],
    ["🧑➡️", "Who's coming?", "who is", "who's"],
  ], "Who asks about a person. Whose asks about the owner."),
  "a2-how-questions": cards([
    ["📏", "How far?", "distance"], ["⏳", "How long?", "time / length"], ["🔁", "How often?", "frequency"], ["🔢", "How many?", "number"], ["🎂", "How old?", "age"],
  ], "How + another word asks for a specific detail."),
  "a2-which-what-kind": cards([
    ["🔴🔵", "Which one?", "a small known choice"],
    ["🌍", "What…?", "an open question"],
    ["🎵🎸🎹", "What kind of music?", "type"],
  ], "Which for a small choice, what for an open choice, what kind of for type."),
  "a2-other-another": cards([
    ["🍪 + 🍪", "another cookie", "one more"],
    ["🧦 | 🧦", "the other sock", "the last of two"],
    ["👥", "other people", "+ plural noun"],
  ], "Another (one more), the other (the remaining one), other + plural."),
  "a2-plural-possessives": cards([
    ["👦🚗", "my brother's car", "one brother: 's"],
    ["👦👦🚗", "my brothers' car", "two brothers: s'"],
    ["🧒🧒🧸", "the children's toys", "irregular plural: 's"],
  ], "Look at where the apostrophe goes."),
  "a2-subject-verb-agreement": cards([
    ["👥✅", "Everyone is here.", "singular", "is"],
    ["🧑‍🤝‍🧑", "People are kind.", "plural", "are"],
    ["👖", "My jeans are new.", "plural", "are"],
    ["🙅", "Nobody knows.", "singular", "knows"],
  ], "Match the verb to the subject: singular or plural."),
  "a2-nouns-as-adjectives": cards([
    ["👟🏪", "a shoe shop", "first noun stays singular"],
    ["🚌🛑", "a bus stop", "noun + noun"],
    ["🚶‍♀️⏱️", "a ten-minute walk", "number-noun, no -s"],
  ], "The first noun works like an adjective, so it stays singular."),
  "a2-articles-names": cards([
    ["🇧🇷", "Brazil", "most countries", "Ø"],
    ["🏙️", "Paris", "cities", "Ø"],
    ["🌊", "the Nile", "rivers, seas", "the"],
    ["🏔️🏔️", "the Alps", "mountain ranges", "the"],
    ["🇺🇸", "the USA", "states / kingdom", "the"],
  ], "Most names have no article. Rivers, seas, ranges and 'States' take the."),
  "a2-go-gerund": cards([
    ["🛍️", "go shopping"], ["🏊", "go swimming"], ["🎣", "go fishing"], ["⛺", "go camping"], ["⛷️", "go skiing"],
  ], "Go + -ing for free-time activities."),
  "a2-not-as-less": bars([
    ["the train", 80, true], ["the bus", 45],
  ], "The bus is less expensive than the train. = The bus isn't as expensive as the train."),
  "a2-same-similar-different": cards([
    ["🍎 = 🍎", "the same as", "identical"],
    ["🍎 ≈ 🍏", "similar to", "almost the same"],
    ["🍎 ≠ 🍌", "different from", "not the same"],
  ], "Learn each with its word: same as, similar to, different from."),
  "a2-parallel-verbs": builder([
    "Past :: s:I | v:cooked | o:and | v:cleaned.",
    "Future :: s:I | a:will | v:cook | o:and | v:clean.",
    "-ing :: s:She | a:is | v:reading | o:and | v:taking | o:notes.",
  ], "Verbs joined by and / or use the same form."),
  "a2-what-do-meaning": cards([
    ["📖❓", "What does 'tidy' mean?", "meaning"],
    ["🔤", "How do you spell it?", "spelling"],
    ["🗣️", "How do you say it in English?", "translation"],
  ], "Useful classroom questions."),
  "a2-to-for-purpose": links([
    ["I went out", "to", "buy milk.", "purpose"],
    ["I went out", "for", "some milk.", "purpose"],
  ], "To + verb, but for + noun."),
  "a2-why-dont-suggestions": cards([
    ["🎬", "Let's see a film.", "Let's + verb"],
    ["🚕", "Why don't we take a taxi?", "Why don't we + verb?"],
    ["🌳", "How about going to the park?", "How about + -ing?"],
    ["👍", "Sounds good!", "agree"],
  ], "Friendly ways to suggest an activity."),
};
