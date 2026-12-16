import type { FormGuide } from "../../learning-types";
import { fg } from "./helpers";

export const b2Guides: Record<string, FormGuide> = {
  "past-modals": fg([
    ["Certain (yes)", "must have + past participle", "She must have left early."],
    ["Certain (no)", "can't / couldn't have + participle", "He can't have seen us."],
    ["Possible", "might / may / could have + participle", "They might have missed the bus."],
    ["Criticism / regret", "should / shouldn't have + participle", "You should have told me."],
    ["Question", "Could / Should + subject + have + participle?", "Could she have forgotten?"],
  ], [
    "After have, always the past participle: must have gone (not must have went).",
    "Use can't have, not mustn't have, for a negative deduction.",
  ]),
  passive: fg([
    ["Present simple", "am/is/are + participle", "It is made in Italy."],
    ["Past simple", "was/were + participle", "It was built in 1900."],
    ["Present perfect", "has/have been + participle", "It has been sold."],
    ["Future / modal", "will be / must be / can be + participle", "It will be finished soon."],
    ["Continuous", "is/was being + participle", "It is being repaired."],
    ["Negative / question", "isn't / wasn't / hasn't been · Was it …?", "Has it been checked?"],
  ], [
    "Change only be for the tense; the participle stays the same.",
    "Add by + agent only if it is new or important.",
  ], [
    ["Tense", "Active", "Passive"],
    ["present simple", "They make it.", "It is made."],
    ["past simple", "They made it.", "It was made."],
    ["present perfect", "They have made it.", "It has been made."],
    ["future", "They will make it.", "It will be made."],
  ]),
  "third-conditional": fg([
    ["Form", "If + past perfect, would have + participle", "If I had known, I would have helped."],
    ["Negative", "If + hadn't …, wouldn't have …", "If she hadn't called, I wouldn't have known."],
    ["could / might have", "possible past result", "We could have won if we'd tried."],
    ["Question", "What would you have done if …?", "What would you have done if you'd missed it?"],
  ], [
    "No would in the if-clause.",
    "'d can mean had (if-clause) or would (result).",
  ]),
  "b2-future-perfect": fg([
    ["Positive", "will have + participle", "By June, I'll have finished."],
    ["Negative", "won't have + participle", "They won't have arrived by then."],
    ["Question", "Will + subject + have + participle?", "Will you have finished by six?"],
    ["Time marker", "by + time / by the time + present", "By the time you arrive, we'll have eaten."],
  ], [
    "By = not later than.",
  ]),
  "b2-future-perfect-duration": fg([
    ["Positive", "will have been + verb-ing", "By May, I'll have been working here for ten years."],
    ["Negative", "won't have been + -ing", "She won't have been waiting long."],
    ["Question", "How long will you have been + -ing?", "How long will you have been studying by then?"],
  ], [
    "Use for + length and by + point in time.",
  ]),
  "b2-mixed-conditions": fg([
    ["Past cause → present result", "If + past perfect, would + base verb", "If I had studied, I would be a doctor now."],
    ["Present state → past result", "If + past simple, would have + participle", "If I were braver, I would have said something."],
    ["Negative", "If + hadn't …, wouldn't be …", "If I hadn't moved, I wouldn't know her."],
  ], [
    "Check the time of each clause separately.",
  ]),
  "b2-regret-wishes": fg([
    ["Present wish", "wish + past simple / were", "I wish I had more time. | I wish I were taller."],
    ["Past regret", "wish + past perfect", "I wish I hadn't said that."],
    ["Annoyance / change", "wish + someone + would + verb", "I wish you would stop."],
    ["Ability", "wish + could + verb", "I wish I could swim."],
    ["if only", "stronger form of wish", "If only I had listened!"],
  ], [
    "Don't use wish + would about yourself: I wish I could (not I wish I would).",
  ]),
  "b2-causative": fg([
    ["have", "have + object + past participle", "I had my hair cut."],
    ["get", "get + object + past participle (informal)", "We got the car repaired."],
    ["Negative", "don't / didn't have + object + participle", "I didn't have it checked."],
    ["Question", "Where do you have/get + object + participle?", "Where did you have it cleaned?"],
    ["Future", "I'm going to have / I'll get + object + participle", "I'm having the kitchen painted next week."],
  ], [
    "Someone else does the job for you.",
    "Have/get changes for tense; the participle stays.",
  ]),
  "b2-reporting-patterns": fg([
    ["verb + to", "agree, refuse, promise, offer, threaten", "She refused to sign."],
    ["verb + object + to", "advise, remind, warn, ask, tell, encourage", "He advised me to wait."],
    ["verb + -ing", "suggest, deny, admit, recommend", "She suggested taking a break."],
    ["verb + preposition + -ing", "apologise for, insist on, accuse of", "He apologised for being late."],
    ["Negative", "not before to / -ing", "He warned me not to go."],
  ], [
    "Suggest never takes person + to: suggest that I go / suggest going.",
  ]),
  "b2-reported-questions": fg([
    ["Yes/no", "asked (me) if / whether + subject + verb", "She asked if I was ready."],
    ["Wh-question", "asked + wh-word + subject + verb", "He asked where I lived."],
    ["Request / order", "asked / told + person + (not) to + verb", "She told me not to wait."],
  ], [
    "No do/does/did and no question mark in reported questions.",
    "Backshift tenses when the reporting verb is past.",
  ]),
  "b2-nondefining-relatives": fg([
    ["People", ", who + clause ,", "My brother, who lives in Berlin, is a chef."],
    ["Things", ", which + clause ,", "Rome, which I love, is busy."],
    ["Possession", ", whose + noun ,", "Ana, whose son is a pilot, travels a lot."],
    ["Whole clause", ", which (comment)", "He was late, which annoyed me."],
  ], [
    "Always use commas, never that, and never leave the pronoun out.",
  ]),
  "b2-relative-prepositions": fg([
    ["Formal", "noun + preposition + whom / which", "the colleague with whom I work | the topic on which I wrote"],
    ["Informal", "noun + (that/who) + … + preposition", "the colleague I work with"],
    ["Fixed phrases", "the extent to which, the way in which", "the speed at which it grew"],
  ], [
    "Never preposition + who or preposition + that.",
  ]),
  "b2-quantifier-scope": fg([
    ["General", "most / all / some + plural noun", "Most people like music."],
    ["Specific", "most of / all of + the/my/these + noun", "Most of the students passed."],
    ["Two things", "both (and) / either (or) / neither (nor)", "Both are good. | Neither works."],
    ["Pronouns", "all of us / both of them / none of it", "None of them came."],
    ["Agreement", "neither / either of + plural noun + singular verb (formal)", "Neither of them is ready."],
  ], [
    "Use of before the, my, this, them.",
  ]),
  "b2-comparison-degree": fg([
    ["Strengthen", "much / far / considerably + comparative", "far better | considerably cheaper"],
    ["Soften", "slightly / a little / a bit + comparative", "slightly faster"],
    ["Superlative", "by far / easily + the + superlative", "by far the best"],
    ["Parallel", "the + comparative, the + comparative", "The earlier, the better."],
  ], [
    "Never very + comparative.",
  ]),
  "b2-concession-patterns": fg([
    ["Real fact", "even though + clause", "Even though he's rich, he lives simply."],
    ["Hypothetical", "even if + clause", "Even if it rains, we'll go."],
    ["Noun / -ing", "despite / in spite of + noun / -ing", "Despite having little time, she finished."],
    ["Sentence link", "however / nevertheless / nonetheless", "It's risky. Nevertheless, we'll try."],
  ], [
    "Despite the fact that + clause is possible; despite + clause alone is not.",
  ]),
  "b2-conditional-alternatives": fg([
    ["unless", "= if not", "I won't go unless you come."],
    ["provided / as long as", "only on this condition", "You can go as long as you're back by ten."],
    ["in case", "as a precaution", "Take a coat in case it gets cold."],
    ["otherwise", "if not (new clause)", "Hurry; otherwise you'll be late."],
  ], [
    "Present tense after unless, provided, as long as, in case for the future.",
    "Don't use a negative after unless: unless you hurry (not unless you don't hurry).",
  ]),
  "b2-past-habits": fg([
    ["used to (actions and states)", "used to + base verb", "I used to have a dog."],
    ["would (actions only)", "would + base verb", "Every summer we would go to the coast."],
    ["Negative", "didn't use to / never used to", "We didn't use to have a car."],
    ["Question", "Did you use to …?", "Did you use to walk to school?"],
  ], [
    "Would can't describe states: I used to live there (not I would live there).",
  ]),
  "b2-gerund-meaning": fg([
    ["remember / forget + -ing", "memory of the past", "I remember meeting her."],
    ["remember / forget + to", "a task to do", "Remember to lock the door."],
    ["stop + -ing / to", "quit / pause to do something else", "He stopped smoking. | He stopped to smoke."],
    ["try + -ing / to", "experiment / make an effort", "Try restarting it. | I tried to lift it."],
    ["regret + -ing / to", "sorry about the past / sorry to announce", "I regret to tell you…"],
  ], [
    "-ing usually looks back; to usually looks forward.",
  ]),
  "b2-present-deduction": fg([
    ["Certain (yes)", "must + verb", "He must be the new manager."],
    ["Certain (no)", "can't + verb", "That can't be right."],
    ["Possible", "might / may / could + verb", "She might be at home."],
    ["Continuous", "must / might be + -ing", "They must be joking."],
    ["Question", "Could it be …?", "Could that be the reason?"],
  ], [
    "Negative deduction: can't (not mustn't).",
  ]),
  "b2-future-arrangements": fg([
    ["Arrangement", "present continuous", "I'm meeting the client at three."],
    ["Intention / evidence", "be going to", "I'm going to apply. | It's going to rain."],
    ["Instant decision / prediction", "will", "I'll get it. | You'll love it."],
    ["Timetable", "present simple", "The conference starts at nine."],
  ], [
    "Choose the form by how fixed the plan is.",
  ]),
  "b2-emphatic-do": fg([
    ["Present", "do / does + base verb (stressed)", "I do like it. | She does work hard."],
    ["Past", "did + base verb", "I did call you!"],
    ["Imperative", "Do + base verb", "Do sit down."],
  ], [
    "After do/does/did, use the base verb.",
    "Stress the helper when speaking.",
  ]),
  "b2-narrative-duration": fg([
    ["Positive", "had been + verb-ing", "She had been crying."],
    ["Negative", "hadn't been + -ing", "He hadn't been sleeping well."],
    ["Question", "How long had + subject + been + -ing?", "How long had you been waiting?"],
    ["Contrast", "had + participle for completed actions", "She had written three letters."],
  ], [
    "Use it to explain past evidence: Her eyes were red because she had been crying.",
  ]),
  "b2-modal-passives": fg([
    ["Present / future", "modal + be + participle", "It must be signed. | It can be done."],
    ["Past", "modal + have been + participle", "It should have been sent."],
    ["Negative", "modal + not + be + participle", "It mustn't be opened."],
    ["Question", "modal + subject + be + participle?", "Can it be repaired?"],
  ], [
    "The modal shows meaning (must = rule, can = possible, should = advice).",
  ]),
  "b2-articles-reference": fg([
    ["First mention", "a / an + singular", "A study found that…"],
    ["Known / mentioned", "the + noun", "The study involved 200 people."],
    ["General", "no article + plural/uncountable", "Coffee may protect the heart."],
    ["Unique / instrument", "the", "the sun | play the piano"],
  ], [
    "Use this/these + summary noun to refer back clearly: This finding…",
  ]),
  "b2-conditionals-overview": fg([
    ["Zero (always true)", "If + present, present", "If you heat ice, it melts."],
    ["First (real future)", "If + present, will + verb", "If it rains, we'll stay in."],
    ["Second (unreal now)", "If + past, would + verb", "If I had money, I'd travel."],
    ["Third (unreal past)", "If + past perfect, would have + participle", "If I'd known, I'd have come."],
    ["Mixed", "If + past perfect, would + verb", "If I'd studied, I'd be a doctor now."],
  ], [
    "Ask: real or imagined? present, future or past?",
    "Never will or would in the if-clause.",
  ], [
    ["Type", "if-clause", "main clause"],
    ["zero", "present simple", "present simple"],
    ["first", "present simple", "will + verb"],
    ["second", "past simple", "would + verb"],
    ["third", "past perfect", "would have + participle"],
  ]),
  "b2-gerund-infinitive-forms": fg([
    ["Passive gerund", "being + participle", "I hate being interrupted."],
    ["Perfect gerund", "having + participle", "He denied having taken it."],
    ["Passive infinitive", "to be + participle", "It needs to be checked."],
    ["Perfect infinitive", "to have + participle", "She seems to have left."],
    ["Negative", "not being / not to have", "He regrets not having studied."],
  ], [
    "Perfect forms show the action happened earlier.",
  ]),
  "b2-reduced-relatives": fg([
    ["Active", "who/which + verb → verb-ing", "the man (who is) sitting there"],
    ["Passive", "who/which + be + participle → participle", "the books (which were) published last year"],
    ["Adjective phrase", "who/which + be + adjective phrase", "a room (that is) full of people"],
  ], [
    "Only reduce when the relative pronoun is the subject.",
  ]),
  "b2-so-such-that": fg([
    ["so + adjective / adverb", "so + adj/adv + that", "It was so cold that we left."],
    ["such + (a/an) + adjective + noun", "such + noun phrase + that", "It was such a cold day that we left."],
    ["Quantity", "so many / much / few / little + noun", "so many people"],
    ["Negative", "not so … that / not such … that", "It wasn't so bad that we left."],
  ], [
    "Such a + singular; such + plural/uncountable.",
  ]),
  "b2-transitions": fg([
    ["Addition", "Moreover, / In addition, / Furthermore,", "It's cheap. Moreover, it's fast."],
    ["Contrast", "However, / Nevertheless, / On the other hand,", "It's cheap. However, it's slow."],
    ["Result", "Therefore, / As a result, / Consequently,", "Sales fell. As a result, jobs were cut."],
    ["Punctuation", "full stop or semicolon before; comma after", "It rained; however, we went."],
  ], [
    "Transitions link sentences; they don't join clauses with only a comma.",
  ]),
  "b2-rather-time-past": fg([
    ["Same subject", "would rather + base verb", "I'd rather stay home."],
    ["Different subject", "would rather + subject + past", "I'd rather you stayed."],
    ["Negative", "would rather + subject + didn't + verb", "I'd rather you didn't smoke."],
    ["it's time", "it's (high) time + subject + past", "It's time we left."],
    ["it's time + to", "it's time + to + verb", "It's time to go."],
  ], [
    "The past form here has a present or future meaning.",
  ]),
};
