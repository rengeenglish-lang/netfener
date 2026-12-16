import type { FormGuide } from "../../learning-types";
import { fg } from "./helpers";

export const c2Guides: Record<string, FormGuide> = {
  focus: fg([
    ["It-cleft", "It + be + focus + that / who + rest", "It was the manager who approved it."],
    ["Wh-cleft", "What + subject + verb + be + focus", "What I need is a holiday."],
    ["All-cleft", "All + subject + verb + be + focus", "All I want is some peace."],
    ["Reversed", "focus + be + what …", "A holiday is what I need."],
    ["Negative", "It wasn't X that … / What I don't want is …", "It wasn't Ali who called."],
  ], [
    "Use a cleft to correct or contrast: It was Tuesday, not Monday, that…",
    "Wh-clefts take a singular be.",
  ]),
  concession: fg([
    ["Adjective + as/though", "adjective + as + subject + verb", "Risky as it was, the plan worked."],
    ["Much as", "Much as + subject + verb", "Much as I admire her, I disagree."],
    ["Preposition", "notwithstanding + noun", "Notwithstanding the cost, it went ahead."],
    ["Concede then assert", "Admittedly …; still / even so …", "Admittedly, the data are limited; still, the trend is clear."],
  ], [
    "No inversion in the as-clause: Tired as he was (not Tired as was he).",
  ]),
  counterfactual: fg([
    ["Mixed", "If + past perfect, would + verb (now)", "If she hadn't moved, she'd be here now."],
    ["But for", "But for + noun, would (have) …", "But for the delay, we'd have arrived."],
    ["Inverted", "Had + subject + participle / Were it not for", "Had they listened, it would have been avoided."],
    ["Supposing / Imagine", "+ past for unreal", "Supposing you were offered it, would you accept?"],
  ], [
    "Match each clause to its own time.",
  ]),
  "c2-narrative-present": fg([
    ["Historical present", "present tense for past events", "So I walk in, and there he is."],
    ["Timeline present", "present in summaries and headlines", "1492: Columbus sets sail."],
    ["Return to past", "past tense to step back", "Years later, I understood."],
  ], [
    "Keep tense consistent inside a scene; shift only for effect.",
  ]),
  "c2-epistemic-future-perfect": fg([
    ["Inference about the past", "will have + participle", "You will have heard the news by now."],
    ["Inference about now", "will + be", "That'll be the postman."],
    ["Negative", "won't have + participle", "He won't have seen it yet."],
  ], [
    "Here will shows confidence, not future time.",
  ]),
  "c2-retrospective-modality": fg([
    ["Done but unnecessary", "needn't have + participle", "You needn't have brought wine."],
    ["Not necessary (usually not done)", "didn't need to + verb", "I didn't need to queue."],
    ["Criticism", "could / might have + participle", "You could have told me!"],
    ["Unrealised chance", "could / might have + participle", "We might have won."],
  ], [
    "Needn't have = it happened; didn't need to = it usually didn't.",
  ]),
  "c2-irrealis-comparison": fg([
    ["Real possibility", "as if + normal tense", "It looks as if it's going to rain."],
    ["Unreal present", "as if + past / were", "He talks as if he were the boss."],
    ["Unreal past", "as if + past perfect", "She looked as if she had seen a ghost."],
    ["Negative", "It's not as if + past", "It's not as if we had a choice."],
  ], [
    "Backshifting after as if signals distance from reality.",
  ]),
  "c2-scalar-scope": fg([
    ["only", "next to the word it limits", "I only saw Tom. → I saw only Tom."],
    ["even", "marks the least expected case", "Even Ali passed."],
    ["merely / just", "minimises", "It was merely a suggestion."],
    ["Fronted only", "Only + phrase + inversion", "Only yesterday did I hear."],
  ], [
    "Move only/even next to its focus to avoid ambiguity.",
  ]),
  "c2-determiner-stance": fg([
    ["some + singular", "unidentified / dismissive", "Some woman called."],
    ["any", "no matter which", "Any fool could do it."],
    ["no + noun", "emphatic denial", "He's no expert."],
    ["some in questions", "expects yes", "Would you like some tea?"],
  ], [
    "Stressed SOME can mean impressive: That was some match!",
  ]),
  "c2-extraposition": fg([
    ["that-clause", "It + be + adjective + that …", "It is regrettable that the report was withheld."],
    ["to-infinitive", "It + be + adjective + to …", "It is hard to say."],
    ["whether / wh-", "It + be + adjective + whether …", "It is unclear whether it will work."],
    ["Passive", "It + should be noted / is said that …", "It should be noted that figures are provisional."],
  ], [
    "Put heavy clauses at the end; English avoids long subjects.",
    "The anticipatory it can't be dropped.",
  ]),
  "c2-spoken-dislocation": fg([
    ["Topic first", "noun phrase, + clause with pronoun", "That film, I really loved it."],
    ["Tail", "clause + , + noun phrase", "It's lovely, this coffee."],
    ["Formal version", "one simple clause", "I really loved that film."],
  ], [
    "Dislocation is natural in speech but out of place in formal writing.",
  ]),
  "c2-absolute-adjuncts": fg([
    ["Active", "noun + verb-ing, main clause", "The chairman having arrived, the meeting began."],
    ["Passive", "noun + participle", "Her hands wrapped round a mug, she sat by the fire."],
    ["with + noun + participle", "With + noun + participle, main clause", "With the work done, we went home."],
    ["Fixed", "weather permitting / all things considered", "Weather permitting, we'll eat outside."],
  ], [
    "The absolute clause has its own subject, so it doesn't dangle.",
  ]),
  "c2-verbless-clauses": fg([
    ["Time", "when / once / while + adjective or phrase", "When in doubt, ask. | Once inside, remove your shoes."],
    ["Condition", "if + adjective", "If possible, come early."],
    ["Concession", "though / although + adjective", "Though expensive, it's worth it."],
    ["Place", "where + adjective", "Add commas where appropriate."],
  ], [
    "The missing subject and be must match the main clause.",
  ]),
  "c2-coordinated-gapping": fg([
    ["Gapped verb", "Subject + verb + X, and subject + Y", "Ali ordered fish, and Sara, chicken."],
    ["Comma marks the gap", "clause; subject, object (verb omitted)", "Some chose tea; others, coffee."],
    ["Ellipsis vs gapping", "gapping removes the verb between contrasting items", "John likes jazz, and Mary, opera."],
  ], [
    "The omitted verb must be the same and easy to recover.",
  ]),
  "c2-comparison-parallelism": fg([
    ["Singular", "that of + noun", "The cost of A is higher than that of B."],
    ["Plural", "those of / those in", "Salaries in Oslo exceed those in Rome."],
    ["Possessive", "noun's", "Her results are better than her classmates'."],
  ], [
    "Compare like with like: climate with climate, not climate with a country.",
  ]),
  "c2-free-indirect-voice": fg([
    ["Frame", "third person + past tense", "She paused."],
    ["Character's voice", "questions / exclamations / opinions without said", "Was he really going to leave? Oh no."],
    ["Time words", "now / tomorrow + past tense", "Tomorrow was Monday."],
  ], [
    "No reporting verb and no quotation marks.",
  ]),
  "c2-performative-commitment": fg([
    ["Performative", "I / we + present verb", "I promise to repay you. | We undertake to deliver."],
    ["hereby", "marks the act", "I hereby resign."],
    ["Hedged commitment", "will try to / aim to", "We will aim to reply within 24 hours."],
  ], [
    "Check that every verb matches the strength you mean: guarantee ≠ aim.",
  ]),
  "c2-presupposition-triggers": fg([
    ["Change-of-state verbs", "stop / start / continue", "Have you stopped smoking? (you smoked)"],
    ["again / still", "repeated or continuing", "She failed again."],
    ["Wh-questions", "why / when assume the fact", "Why did it fail? (it failed)"],
    ["Neutral alternative", "yes/no question", "Did the project meet its targets?"],
  ], [
    "Use neutral questions when you don't want to assume the answer.",
  ]),
  "c2-exceptive-qualification": fg([
    ["except / apart from", "except / apart from + noun", "Everyone came except Ali."],
    ["except that / save that", "except that / save that + clause", "It's good, except that it lacks a budget."],
    ["save / but", "save / but + noun (formal)", "All rooms were clean save the kitchen."],
  ], [
    "Use except that before a clause and except before a noun.",
  ]),
  "c2-correlative-comparatives": fg([
    ["Form", "the + comparative + clause, the + comparative + clause", "The more you read, the more you understand."],
    ["Short", "the + comparative, the + comparative", "The sooner, the better."],
    ["Countable / uncountable", "the fewer + plural · the less + uncountable", "The longer the form, the fewer people finish it."],
  ], [
    "Both halves need the and a comparative.",
  ]),
  "c2-content-relative-clauses": fg([
    ["Content clause", "noun + that + full clause (that can't be which)", "the claim that taxes rose"],
    ["Relative clause", "noun + that/which + clause with a gap", "the claim that he made"],
    ["Test", "can you say which?", "the report which she wrote ✓ | the fact which she resigned ✗"],
  ], [
    "Nouns like fact, idea, news, claim, belief often take content clauses.",
  ]),
  "c2-backshift-viewpoint": fg([
    ["Backshift", "past viewpoint", "He said he was hungry."],
    ["No backshift", "still true now", "She said the Earth is round."],
    ["Future still ahead", "keep will", "She said she will come tomorrow."],
  ], [
    "Backshift is a choice of viewpoint, not an automatic rule.",
  ]),
  "c2-speech-act-conditionals": fg([
    ["Politeness", "If I may + verb …", "If I may add a point, …"],
    ["Relevance", "statement, if + clause", "There are biscuits, if you're hungry."],
    ["Opinion", "If you ask me, …", "If you ask me, it's a mistake."],
  ], [
    "The if-clause conditions the act of saying, not the truth of the main clause.",
  ]),
  "c2-rhetorical-questions": fg([
    ["Rhetorical question", "question with obvious answer", "Who doesn't love a holiday?"],
    ["Negative rhetorical", "Isn't it …? (asserts)", "Isn't it obvious?"],
    ["Exclamative (noun)", "What + (a) + adjective + noun!", "What a remarkable result!"],
    ["Exclamative (adjective)", "How + adjective + subject + verb!", "How kind you are!"],
  ], [
    "What with noun phrases; How with adjectives and adverbs.",
  ]),
  "c2-formulaic-subjunctive": fg([
    ["Fixed phrases", "base form of the verb", "Be that as it may | Come what may | If need be"],
    ["Wishes", "May + subject + verb / God + base verb", "Long live the king! | God save the King."],
    ["Suffice", "Suffice it to say …", "Suffice it to say, it failed."],
  ], [
    "These are fixed; don't build new sentences with this pattern.",
  ]),
  "c2-modal-perfect-progressive": fg([
    ["Progressive", "modal + have been + verb-ing", "She might have been sleeping."],
    ["Passive", "modal + have been + participle", "You should have been told."],
    ["Negative", "can't have been + -ing", "He can't have been driving fast."],
  ], [
    "Progressive = an ongoing past activity; passive = an action done to the subject.",
  ]),
  "c2-so-such-inversion": fg([
    ["so + adjective", "So + adjective + be + subject + that", "So loud was the music that we left."],
    ["so + adverb", "So + adverb + did/had + subject + verb + that", "So quickly did she leave that nobody noticed."],
    ["such", "Such + be + noun phrase + that", "Such was the demand that tickets sold out."],
  ], [
    "Invert after the fronted so/such phrase.",
  ]),
  "c2-perfect-participle-clauses": fg([
    ["Active", "Having + participle, …", "Having read the instructions, he started."],
    ["Passive", "Having been + participle, …", "Having been warned, she was careful."],
    ["Negative", "Not having + participle, …", "Not having seen the film, I can't comment."],
  ], [
    "Shows that one action finished before the main one; the subject is shared.",
  ]),
  "c2-concessive-fronting": fg([
    ["Adjective", "Adjective + as/though + subject + verb", "Strange as it may seem, it's true."],
    ["Adverb", "Much as + subject + verb", "Much as I'd like to, I can't."],
    ["Verb", "Base verb + as + subject + might/may", "Try as I might, I couldn't."],
  ], [
    "No inversion after as/though.",
  ]),
  "c2-nominal-relatives": fg([
    ["what", "= the thing(s) that", "What you see is what you get."],
    ["whoever", "= the person who / anyone who", "Whoever wins gets a prize."],
    ["whatever / wherever", "= anything that / any place that", "Take whatever you need."],
  ], [
    "Don't add a noun before what: the thing that = what (not the thing what).",
  ]),
};
