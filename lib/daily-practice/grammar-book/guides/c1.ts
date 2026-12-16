import type { FormGuide } from "../../learning-types";
import { fg } from "./helpers";

export const c1Guides: Record<string, FormGuide> = {
  inversion: fg([
    ["Negative adverb first", "Never / Rarely / Seldom + auxiliary + subject + verb", "Never have I seen such chaos."],
    ["Restrictive phrase", "Under no circumstances / On no account + auxiliary + subject", "Under no circumstances should you open it."],
    ["Not until / Only after", "Not until X + auxiliary + subject in the main clause", "Not until later did I realise."],
    ["No auxiliary", "add do / does / did", "Rarely does she complain."],
    ["Hardly / No sooner", "Hardly had … when · No sooner had … than", "No sooner had we left than it rained."],
  ], [
    "Invert like a question: auxiliary before subject.",
    "Use it in formal writing or for strong emphasis.",
  ]),
  hedging: fg([
    ["Modal", "may / might / could + verb", "This may explain the drop."],
    ["Verb", "appear / seem / tend + to + verb", "Prices appear to be rising."],
    ["Impersonal", "It is possible / likely that …", "It is likely that costs will rise."],
    ["Quantity", "some / many / in most cases", "Many participants improved."],
    ["Adverb", "possibly / probably / arguably", "This is arguably the best option."],
  ], [
    "Match the strength of the claim to the evidence.",
    "Avoid prove, always, all unless the evidence is complete.",
  ]),
  "participle-clauses": fg([
    ["Active, same time", "verb-ing …, main clause", "Walking home, I saw an accident."],
    ["Earlier action", "Having + participle …, main clause", "Having finished, she left."],
    ["Passive", "past participle …, main clause", "Built in 1890, the bridge is still used."],
    ["Negative", "Not + -ing / Not having + participle", "Not knowing the way, we got lost."],
  ], [
    "The participle clause must share the main clause's subject.",
  ]),
  "c1-aspect-framing": fg([
    ["Established practice", "simple form", "The company trains all staff in-house."],
    ["Temporary / changing", "continuous form", "We're holding more meetings online these days."],
    ["Past background", "past continuous", "At the time, we were testing a new system."],
  ], [
    "The same action can be framed as permanent (simple) or temporary (continuous).",
  ]),
  "c1-perfect-perspective": fg([
    ["Link to now", "has/have + participle", "Recent studies have shown a link."],
    ["Before a past point", "had + participle", "By 2010 the data had become outdated."],
    ["Before a future point", "will have + participle", "By 2030 the city will have halved emissions."],
  ], [
    "A specific finished time takes the past simple, not the present perfect.",
  ]),
  "c1-future-in-past": fg([
    ["Plan", "was / were going to + verb", "I was going to call, but I forgot."],
    ["Formal arrangement", "was / were to + verb", "The minister was to visit the next week."],
    ["Prediction", "would + verb", "We knew it would rain."],
    ["Imminent", "was / were about to + verb", "They were about to leave when I arrived."],
  ], [
    "Was going to often implies the plan didn't happen.",
  ]),
  "c1-reporting-complements": fg([
    ["+ -ing", "deny, admit, acknowledge, recommend", "He denied taking it."],
    ["+ object + to", "urge, persuade, encourage, warn", "They urged us to act."],
    ["+ that-clause", "claim, argue, insist, point out", "She argued that costs were too high."],
    ["+ preposition + -ing", "insist on, object to, accuse … of", "He insisted on paying."],
  ], [
    "Recommend + -ing or that-clause; not recommend + to.",
  ]),
  "c1-distancing-passives": fg([
    ["It + passive + that", "It is said / believed / reported that + clause", "It is reported that the firm will merge."],
    ["Subject + passive + to", "Subject + is said / believed + to + verb", "He is believed to live abroad."],
    ["Earlier event", "… + to have + participle", "He is thought to have left."],
    ["Continuous", "… + to be + -ing", "She is said to be working on a novel."],
  ], [
    "These forms attribute a claim to others and keep the writer neutral.",
  ]),
  "c1-nominalisation-process": fg([
    ["Verb → noun", "increase → an increase · decide → a decision", "There was a sharp increase in prices."],
    ["Adjective → noun", "difficult → difficulty", "The difficulty of the task…"],
    ["Keep the agent", "possessive / of + agent", "The board's decision caused delays."],
  ], [
    "Nominalisation sounds formal and compact, but can hide who did what.",
  ]),
  "c1-dense-noun-phrases": fg([
    ["Find the head", "the main noun", "a recent government report on youth unemployment → report"],
    ["Pre-modifiers", "adjectives / nouns before the head", "recent government report"],
    ["Post-modifiers", "prepositional phrases / clauses after the head", "report on youth unemployment"],
    ["Agreement", "the verb agrees with the head", "The number of students is rising."],
  ], [
    "Unpack long noun stacks with of or a relative clause.",
  ]),
  "c1-ellipsis-dialogue": fg([
    ["Auxiliary alone", "auxiliary replaces the verb phrase", "Have you finished? — Yes, I have."],
    ["to alone", "keep to, drop the verb", "Do you want to come? — I'd love to."],
    ["so / not", "replace a clause", "I hope so. | I'm afraid not."],
  ], [
    "Only omit words the listener can easily recover.",
  ]),
  "c1-substitution": fg([
    ["one / ones", "replace a countable noun", "I prefer the red one. | the bigger ones"],
    ["so", "replace a that-clause", "I think so. | I told you so."],
    ["do so", "replace an action (formal)", "They promised to act and have done so."],
  ], [
    "Don't use one for uncountable nouns: some milk (not a milk one).",
  ]),
  "c1-reference-chains": fg([
    ["this / these + summary noun", "refer back to an idea", "This increase forced firms to close."],
    ["the former / the latter", "first / second of two", "The latter proved cheaper."],
    ["such + noun", "referring to a type", "Such measures are rare."],
  ], [
    "Make every pronoun's reference clear; repeat the noun if needed.",
  ]),
  "c1-scope-negation": fg([
    ["not all", "some exceptions", "Not all students passed."],
    ["none / no", "zero", "None of the staff agreed."],
    ["not every / not always", "partial", "Not every case is the same."],
    ["Ambiguity", "All … didn't → rephrase", "All the students didn't pass → None of the students passed."],
  ], [
    "Place not right before the word it limits.",
  ]),
  "c1-modal-commitment": fg([
    ["Willingness", "will + verb", "I'll help you."],
    ["Refusal", "won't / wouldn't + verb", "The door won't open. | She wouldn't answer."],
    ["Annoying habit", "will / would (stressed) + verb", "He will leave his socks everywhere."],
    ["Past habit", "would + verb", "We would walk for hours."],
  ], [
    "Will/would can show attitude, not just future time.",
  ]),
  "c1-obligation-register": fg([
    ["Binding", "must / be required to / be obliged to", "Visitors are required to sign in."],
    ["Recommended", "should / be advised to / be encouraged to", "Staff are encouraged to attend."],
    ["Not necessary", "need not / do not have to / be not required to", "You need not reply."],
    ["Forbidden", "must not / be not permitted to", "Smoking is not permitted."],
  ], [
    "Passive forms sound formal and impersonal.",
  ]),
  "c1-mandative-subjunctive": fg([
    ["Verb + that", "recommend / insist / request / demand + that + subject + base verb", "We recommend that he apply now."],
    ["Adjective + that", "essential / vital / important + that + base verb", "It is vital that she be informed."],
    ["Negative", "that + subject + not + base verb", "They insisted that he not attend."],
    ["British alternative", "that + subject + should + verb", "We recommend that he should apply."],
  ], [
    "The base form is the same for every subject: that she go (not goes).",
  ]),
  "c1-complement-meaning": fg([
    ["go on", "+ -ing (continue) / + to (next step)", "He went on talking. | She went on to discuss costs."],
    ["mean", "+ -ing (involve) / + to (intend)", "It means working late. | I meant to call."],
    ["regret", "+ -ing (past) / + to (announce)", "I regret saying it. | I regret to inform you…"],
    ["need", "+ -ing (passive meaning) / + to", "The car needs washing."],
  ], [
    "Check the meaning before choosing -ing or to.",
  ]),
  "c1-relative-prepositions": fg([
    ["Formal", "noun + preposition + which / whom", "the extent to which | the person to whom"],
    ["Informal", "preposition at the end", "the person I spoke to"],
    ["Fixed", "at which / by which / during which", "the rate at which prices rose"],
  ], [
    "Never preposition + that or preposition + who.",
  ]),
  "c1-apposition": fg([
    ["Non-essential", "noun, + noun phrase, …", "Dr Lee, the lead author, spoke first."],
    ["Essential", "no commas", "The novelist Orhan Pamuk spoke."],
    ["Defining a term", "term, or + explanation, …", "GDP, or gross domestic product, measures output."],
  ], [
    "Commas show extra information; no commas show which one.",
  ]),
  "c1-conditional-qualification": fg([
    ["Requirement", "provided (that) / as long as / on condition that + present", "We'll sign provided the price is fixed."],
    ["Exception", "unless + present", "It will fail unless it gets funding."],
    ["Alternative", "otherwise + clause", "Save it; otherwise you'll lose it."],
  ], [
    "Use present tense after these words for future meaning.",
  ]),
  "c1-cohesive-relations": fg([
    ["Result", "consequently / thus / hence", "Sales fell; consequently, stores closed."],
    ["Contrast", "nonetheless / by contrast / whereas", "Cities grew; rural areas, by contrast, shrank."],
    ["Similarity", "similarly / likewise", "Similarly, prices rose in Italy."],
    ["Qualification", "admittedly / that said", "Admittedly, the sample was small."],
  ], [
    "Choose the connector for its meaning, not for variety.",
  ]),
  "c1-polite-distance": fg([
    ["Past for distance", "I was wondering / I wanted to …", "I was wondering if you could help."],
    ["Tentative modal", "might / could", "Could you possibly send it today?"],
    ["Softeners", "just / a little / perhaps", "I just wanted to check one thing."],
    ["Mind", "Would you mind if I + past?", "Would you mind if I opened the window?"],
  ], [
    "The past form here doesn't mean past time; it makes the request softer.",
  ]),
  "c1-question-design": fg([
    ["Embedded wh-", "Could you explain + wh-word + subject + verb?", "Could you explain how the figure was calculated?"],
    ["Embedded yes/no", "… + whether / if + subject + verb", "Would you mind telling us whether the budget is fixed?"],
    ["Constructive challenge", "Could you clarify / What evidence …?", "Could you clarify what supports that?"],
  ], [
    "No question word order inside: how it was calculated (not how was it calculated).",
  ]),
  "c1-inverted-conditionals": fg([
    ["Unlikely future", "Should + subject + verb", "Should you need help, call me."],
    ["Unreal present", "Were + subject + to + verb / Were + subject", "Were I in your position, I'd wait."],
    ["Unreal past", "Had + subject + participle", "Had I known, I would have come."],
    ["Negative", "Had + subject + not + participle / Were it not for", "Had we not left, we'd have missed it."],
  ], [
    "Drop if and put should/were/had first. Don't contract the negative: Had I not (not Hadn't I).",
  ]),
  "c1-two-object-passives": fg([
    ["Person as subject", "person + be + participle + thing", "I was given a refund."],
    ["Thing as subject", "thing + be + participle + to + person", "A refund was given to me."],
    ["Prepositional verbs", "keep the preposition", "The issue is being looked into."],
  ], [
    "The person-as-subject passive is more common.",
  ]),
  "c1-ever-words": fg([
    ["whatever / whoever", "any thing / any person", "Take whatever you need. | Whoever calls, I'm out."],
    ["whichever", "any one of a set", "Choose whichever you like."],
    ["wherever / whenever", "any place / any time", "Call me whenever you want."],
    ["however + adjective", "no matter how", "However hard I try, I fail."],
  ], [
    "They can mean no matter: Whatever happens, stay calm.",
  ]),
  "c1-sentential-relatives": fg([
    ["Comment on the clause", ", which + verb", "He was late, which annoyed us."],
    ["Quantifier + of whom", "people: some / most / none of whom", "ten people, most of whom agreed"],
    ["Quantifier + of which", "things: some / all of which", "20 reports, half of which were useless"],
  ], [
    "Use which (not what or that) after the comma.",
  ]),
  "c1-noun-clause-subjects": fg([
    ["What-clause", "What + subject + verb + is …", "What surprised me was the price."],
    ["That-clause", "That + clause + verb", "That he lied is obvious."],
    ["Whether-clause", "Whether + clause + verb", "Whether it works is unclear."],
    ["Extraposed", "It + is + adjective + that / whether …", "It is unclear whether it works."],
  ], [
    "Noun-clause subjects take a singular verb.",
    "Use whether, not if, at the start of a sentence.",
  ]),
  "c1-compound-adjectives": fg([
    ["Number + noun", "number-singular noun", "a ten-hour flight | a five-year-old girl"],
    ["Adverb + participle", "well-known / badly-paid", "a well-known writer"],
    ["Adjective + noun-ed", "long-haired / open-minded", "a kind-hearted man"],
    ["After be", "usually no hyphen", "The writer is well known."],
  ], [
    "Hyphenate before the noun; the noun inside stays singular.",
    "Adjective order: opinion, size, age, shape, colour, origin, material, purpose.",
  ]),
};
