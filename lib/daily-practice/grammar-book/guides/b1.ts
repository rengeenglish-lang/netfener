import type { FormGuide } from "../../learning-types";
import { fg } from "./helpers";

export const b1Guides: Record<string, FormGuide> = {
  "present-perfect": fg([
    ["Positive", "have / has + past participle", "I've finished. | She has lived here since 2020."],
    ["Negative", "haven't / hasn't + participle", "We haven't decided yet."],
    ["Yes/no question", "Have / Has + subject + participle?", "Have you ever met him?"],
    ["Short answers", "Yes, subject + have/has. / No, subject + haven't/hasn't.", "Has it stopped? — Yes, it has."],
    ["Wh-question", "Wh-word + have/has + subject + participle?", "How long have you worked here?"],
    ["Contrast", "finished time → past simple", "I saw him yesterday (not I've seen him yesterday)."],
  ], [
    "Use it for experiences, changes with a present result, and situations continuing to now.",
    "He, she, it: has. I, you, we, they: have.",
    "With for/since, ever/never, just/already/yet, so far, this week: present perfect.",
  ], [
    ["Subject", "Positive", "Negative", "Question"],
    ["I / you / we / they", "have done", "haven't done", "Have you done…?"],
    ["he / she / it", "has done", "hasn't done", "Has she done…?"],
  ]),
  "first-conditional": fg([
    ["Form", "If + present simple, will + base verb", "If it rains, we'll stay in."],
    ["Reverse order", "will + verb + if + present (no comma)", "We'll stay in if it rains."],
    ["Negative", "If + don't/doesn't …, won't …", "If you don't hurry, you won't catch it."],
    ["Question", "What will you do if …?", "What will you do if you fail?"],
    ["unless", "unless = if not", "I'll go unless it rains."],
  ], [
    "No will in the if-clause: If she calls (not If she will call).",
    "Use it for real, possible future situations.",
  ]),
  "relative-clauses": fg([
    ["People", "noun + who / that + clause", "The woman who lives here is a nurse."],
    ["Things", "noun + which / that + clause", "The car which I bought is blue."],
    ["Subject pronoun", "must stay", "The man who called (not The man called) was angry."],
    ["Object pronoun", "can be left out", "The book (that) I read was long."],
  ], [
    "Don't repeat the pronoun: the book that I read (not the book that I read it).",
    "That works for people and things in defining clauses.",
  ]),
  "b1-perfect-progress": fg([
    ["Simple (result / number)", "have/has + participle", "I've written three emails."],
    ["Progressive (duration / activity)", "have/has been + verb-ing", "I've been writing all morning."],
    ["Negative", "haven't/hasn't been + -ing", "She hasn't been sleeping well."],
    ["Question", "How long have/has + subject + been + -ing?", "How long have you been waiting?"],
  ], [
    "How many/much → simple. How long → often progressive.",
    "State verbs (know, own) use the simple form: I've known her for years.",
  ]),
  "b1-past-background": fg([
    ["Background", "past continuous", "The sun was shining and people were walking."],
    ["Event", "past simple", "Suddenly a car stopped."],
    ["Negative", "wasn't/weren't + -ing", "Nobody was watching."],
    ["Question", "What were you doing when …?", "What were you doing when it happened?"],
  ], [
    "Use the continuous to set the scene and the simple for the main events.",
  ]),
  "b1-earlier-past": fg([
    ["Positive", "had + past participle", "When I arrived, the film had started."],
    ["Negative", "hadn't + participle", "I hadn't eaten all day."],
    ["Question", "Had + subject + participle?", "Had you met her before?"],
    ["Short answers", "Yes, subject + had. / No, subject + hadn't.", "Had they left? — Yes, they had."],
    ["by the time", "By the time + past simple, past perfect", "By the time we got there, they had gone."],
  ], [
    "Had is the same for all subjects.",
    "Use it only when you need to show which past event came first.",
  ]),
  "b1-used-to": fg([
    ["Positive", "used to + base verb", "I used to live in Izmir."],
    ["Negative", "didn't use to + base verb", "She didn't use to like coffee."],
    ["Question", "Did + subject + use to + verb?", "Did you use to play football?"],
    ["Short answers", "Yes, subject + did. / No, subject + didn't.", "Did he use to smoke? — Yes, he did."],
  ], [
    "Only for the past; for now, use usually: I usually walk.",
    "After did/didn't, write use to (no -d).",
  ]),
  "b1-obligation-choice": fg([
    ["Obligation", "have to / must + verb", "I have to wear a uniform. | You must sign here."],
    ["Forbidden", "mustn't / can't + verb", "You mustn't park here."],
    ["Not necessary", "don't have to / needn't", "You don't have to come."],
    ["Question", "Do I have to …?", "Do we have to book?"],
    ["Past", "had to / didn't have to", "We had to wait."],
  ], [
    "Must often shows the speaker's own feeling; have to shows an outside rule.",
  ]),
  "b1-practical-advice": fg([
    ["should", "should + base verb", "You should back up your files."],
    ["ought to", "ought to + base verb", "You ought to see a doctor."],
    ["had better", "'d better + base verb (warning)", "You'd better leave now."],
    ["Negative", "shouldn't / ought not to / 'd better not", "You'd better not miss it."],
    ["Question", "Should I …? / What should I …?", "What should I do?"],
  ], [
    "Give a reason: You should save it because the computer might crash.",
  ]),
  "b1-second-conditional": fg([
    ["Form", "If + past simple, would + base verb", "If I had time, I'd learn Spanish."],
    ["be", "If I/he/she/it were …", "If I were you, I'd accept."],
    ["Negative", "If + didn't …, wouldn't …", "If he didn't work so much, he wouldn't be tired."],
    ["Question", "What would you do if …?", "What would you do if you won?"],
    ["could / might", "instead of would", "If we saved, we could buy a house."],
  ], [
    "No would in the if-clause.",
    "Use it for unreal or unlikely present/future situations.",
  ]),
  "b1-reported-statements": fg([
    ["Present → past", "am/is → was · do → did", "\"I'm tired.\" → She said she was tired."],
    ["Present perfect / past → past perfect", "have done / did → had done", "\"I've finished.\" → He said he had finished."],
    ["Modals", "will → would · can → could", "\"I'll help.\" → She said she would help."],
    ["Pronouns and times", "I → he/she · today → that day · tomorrow → the next day", "He said he would come the next day."],
  ], [
    "say (that) + clause; tell + person + (that) + clause.",
    "If the fact is still true, you can keep the present: She said she lives in Rome.",
  ]),
  "b1-gerunds-infinitives": fg([
    ["Verb + -ing", "enjoy, avoid, finish, mind, suggest", "I enjoy cooking."],
    ["Verb + to", "decide, hope, plan, want, promise", "We decided to leave."],
    ["Both, same meaning", "like, love, start, begin", "It started raining / to rain."],
    ["Negative", "not + -ing / not + to", "I promised not to tell. | He enjoys not working."],
  ], [
    "Learn each verb with its pattern.",
  ]),
  "b1-reason-result": fg([
    ["because + clause", "reason with subject + verb", "We left because it was late."],
    ["because of / due to + noun", "reason as a noun", "We left because of the rain."],
    ["so", "result", "It was late, so we left."],
    ["therefore / as a result", "result, new sentence", "Costs rose. Therefore, prices went up."],
  ], [
    "because + clause; because of + noun.",
  ]),
  "b1-contrast": fg([
    ["although / even though", "although + subject + verb, main clause", "Although it was cold, we swam."],
    ["despite / in spite of", "despite + noun or verb-ing, main clause", "Despite the cold, we swam. | In spite of being tired, she went."],
    ["however", "new sentence, comma after", "It was cold. However, we swam."],
    ["but", "joins two clauses", "It was cold, but we swam."],
  ], [
    "Never despite of. Say despite or in spite of.",
    "Don't use although and but together.",
  ]),
  "b1-indirect-questions": fg([
    ["Wh-question", "Could you tell me + wh-word + subject + verb?", "Could you tell me where the station is?"],
    ["Yes/no question", "Do you know if / whether + subject + verb?", "Do you know if the shop is open?"],
    ["No do/does/did", "wh-word + subject + verb (no auxiliary)", "Do you know what time it starts? (not does it start)"],
  ], [
    "Use statement word order after the question word.",
    "The question mark depends on the opening phrase: I wonder where he is.",
  ]),
  "b1-question-tags": fg([
    ["Positive → negative tag", "statement, auxiliary + n't + pronoun?", "You're Ali, aren't you? | She works here, doesn't she?"],
    ["Negative → positive tag", "statement, auxiliary + pronoun?", "It isn't far, is it? | They didn't come, did they?"],
    ["No auxiliary in the statement", "use do / does / did in the tag", "You live here, don't you?"],
    ["Special tags", "I'm → aren't I? · Let's → shall we?", "I'm late, aren't I?"],
  ], [
    "Use the same auxiliary as the statement and a pronoun.",
    "Falling tone = checking; rising tone = real question.",
  ]),
  "b1-future-continuous": fg([
    ["Positive", "will be + verb-ing", "At 9 I'll be flying to Rome."],
    ["Negative", "won't be + verb-ing", "I won't be working tomorrow."],
    ["Question", "Will + subject + be + -ing?", "Will you be using the car tonight?"],
  ], [
    "Use it for an action in progress at a future time.",
    "Will you be …ing? is a polite way to ask about plans.",
  ]),
  "b1-time-clauses": fg([
    ["Form", "when/before/after/until/as soon as + present, will …", "I'll call you as soon as I land."],
    ["Present perfect", "for completion", "I'll go when I've finished."],
    ["Negative", "won't … until …", "We won't start until everyone arrives."],
  ], [
    "No will after the time word.",
  ]),
  "b1-too-enough": fg([
    ["too + adjective", "too + adjective (+ to + verb)", "It's too hot to drink."],
    ["too much / too many", "too much + uncountable · too many + plural", "too much noise | too many people"],
    ["adjective + enough", "adjective + enough (+ to + verb)", "He's tall enough to reach it."],
    ["enough + noun", "enough + noun", "We have enough time."],
    ["Negative", "not … enough", "It isn't big enough."],
  ], [
    "too much + uncountable, too many + plural.",
  ]),
  "b1-quantity": fg([
    ["Some (positive)", "a few + plural · a little + uncountable", "a few friends | a little time"],
    ["Not enough (negative)", "few + plural · little + uncountable", "Few people came. | Little is known."],
    ["Large amount", "many + plural · much + uncountable", "many books | much money (negatives/questions)"],
    ["Question", "How many / How much …?", "How much luggage do you have?"],
  ], [
    "Information, advice, luggage, furniture are uncountable.",
  ]),
  "b1-subject-questions": fg([
    ["Subject question", "Who/What + verb (no do)", "Who broke the window? | What happened?"],
    ["Object question", "Who/What + do/did + subject + verb?", "Who did you call? | What did she say?"],
    ["Present", "Who + verb-s", "Who lives here?"],
  ], [
    "If the answer is the subject, don't use do/does/did.",
  ]),
  "b1-polite-requests": fg([
    ["Could you", "Could you + base verb?", "Could you send it again?"],
    ["Would you mind", "Would you mind + -ing?", "Would you mind closing the door?"],
    ["Do you think you could", "Do you think you could + verb?", "Do you think you could help?"],
    ["Replies to mind", "No, not at all. = Yes, I'll do it.", "Would you mind waiting? — No, not at all."],
  ], [
    "Answering Yes to Would you mind…? means you object.",
  ]),
  "b1-purpose": fg([
    ["to", "to + base verb", "I'm saving to buy a car."],
    ["in order to", "more formal", "We left early in order to avoid traffic."],
    ["so that", "so that + subject + can/will/could", "Speak up so that everyone can hear."],
    ["Negative", "so as not to / in order not to / so that … won't", "I whispered so as not to wake her."],
  ], [
    "Use so that when the subject changes.",
  ]),
  "b1-reflexives": fg([
    ["Same subject and object", "verb + reflexive", "I hurt myself."],
    ["Alone", "by + reflexive", "She lives by herself."],
    ["Emphasis", "noun + reflexive", "I made it myself."],
    ["each other", "two people do it to one another", "They help each other."],
  ], [
    "Don't use reflexives after wash, shave, dress, feel, relax in normal use: I relaxed (not I relaxed myself).",
  ], [
    ["Subject", "Reflexive"], ["I", "myself"], ["you", "yourself / yourselves"], ["he", "himself"], ["she", "herself"], ["it", "itself"], ["we", "ourselves"], ["they", "themselves"],
  ]),
  "b1-still-anymore": fg([
    ["still", "situation continues (mid-position)", "She still lives here. | Are you still working?"],
    ["still + negative", "something hasn't happened (before the negative)", "He still hasn't called."],
    ["anymore / any longer", "situation stopped (end of negative)", "I don't work there anymore."],
    ["already / yet", "earlier than expected / up to now", "Have you finished yet? — Already!"],
  ], [
    "Still goes before the main verb, after be.",
  ]),
  "b1-passive-basics": fg([
    ["Present", "am/is/are + past participle", "Coffee is grown in Brazil."],
    ["Past", "was/were + past participle", "The bridge was built in 1890."],
    ["Negative", "isn't / wasn't + participle", "It wasn't made here."],
    ["Question", "Is/Was + subject + participle?", "Where was it made?"],
    ["Agent", "by + doer (only if important)", "It was painted by Picasso."],
  ], [
    "The verb be shows the tense; the participle never changes.",
    "Use the passive when the doer is unknown or not important.",
  ]),
  "b1-passive-progressive": fg([
    ["Present continuous", "am/is/are being + participle", "The road is being repaired."],
    ["Past continuous", "was/were being + participle", "The car was being washed."],
    ["Present perfect", "have/has been + participle", "The tickets have been sold."],
    ["Negative / question", "hasn't been / Has it been …?", "Has the email been sent?"],
  ], [
    "Being = in progress; been = completed (perfect).",
    "Keep the participle form: sold, written, repaired.",
  ]),
  "b1-ed-ing-adjectives": fg([
    ["-ed", "how a person feels", "I'm bored. | She's interested."],
    ["-ing", "the thing that causes the feeling", "The film is boring. | It's interesting."],
    ["Question", "Are you + -ed? / Is it + -ing?", "Are you tired? | Was it exciting?"],
  ], [
    "A person can be both: He's boring (others are bored by him).",
  ]),
  "b1-get-adjective": fg([
    ["get + adjective", "become", "get tired | get dark | get angry"],
    ["get + participle", "change of state", "get married | get lost | get dressed"],
    ["Continuous", "be getting + adjective (changing now)", "It's getting cold."],
    ["Negative / question", "don't get · Did you get …?", "Did you get lost?"],
  ], [
    "Use an adjective, not an adverb: get angry (not angrily).",
    "Get is common and informal; become is more formal.",
  ]),
  "b1-be-used-to": fg([
    ["Past habit", "used to + base verb", "I used to smoke."],
    ["Familiar now", "be used to + noun / -ing", "I'm used to the cold. | I'm used to getting up early."],
    ["Becoming familiar", "get used to + noun / -ing", "You'll get used to it."],
    ["Negative / question", "I'm not used to … · Are you used to …?", "Are you used to driving on the left?"],
  ], [
    "In be/get used to, to is a preposition, so use -ing.",
  ]),
  "b1-supposed-to": fg([
    ["Positive", "am/is/are supposed to + verb", "You're supposed to wear a helmet."],
    ["Negative", "isn't / aren't supposed to", "We aren't supposed to eat here."],
    ["Question", "Am/Is/Are + subject + supposed to …?", "What are we supposed to do?"],
    ["Past", "was/were supposed to (often didn't happen)", "He was supposed to call."],
  ], [
    "Always supposed with -d.",
  ]),
  "b1-whose-clauses": fg([
    ["Form", "noun + whose + noun + verb", "the man whose car was stolen"],
    ["Things / organisations", "whose also works", "a company whose products sell well"],
    ["Questions", "Whose + noun …?", "Whose bag is this?"],
  ], [
    "Whose replaces his/her/its/their.",
    "Don't confuse whose with who's (= who is).",
  ]),
  "b1-object-relatives": fg([
    ["With pronoun", "noun + that/which/who + subject + verb", "the book that I read"],
    ["Without pronoun", "noun + subject + verb", "the book I read"],
    ["Subject relative", "pronoun can't be omitted", "the man who called"],
  ], [
    "If a new subject comes after the pronoun, you can leave the pronoun out.",
  ]),
  "b1-preposition-gerund": fg([
    ["After adjectives", "adjective + preposition + verb-ing", "good at cooking | interested in learning"],
    ["After verbs", "verb + preposition + verb-ing", "think about moving | look forward to seeing"],
    ["Other prepositions", "by / without / before / after + verb-ing", "by working hard | without asking"],
    ["Negative", "preposition + not + -ing", "sorry for not calling"],
  ], [
    "After a preposition, always -ing (look forward to seeing you).",
  ]),
  "b1-gerund-subject": fg([
    ["Gerund subject", "verb-ing + singular verb", "Swimming is good for you."],
    ["it + adjective + to", "It + is + adjective + to + verb", "It's good for you to swim."],
    ["Negative", "Not + -ing …", "Not sleeping enough is unhealthy."],
  ], [
    "A gerund subject is singular: Reading books is fun.",
  ]),
  "b1-must-conclusion": fg([
    ["Almost sure (yes)", "must + base verb", "She must be tired."],
    ["Almost sure (no)", "can't + base verb", "That can't be true."],
    ["Possible", "might / may / could + verb", "He might be at home."],
    ["Continuous", "must be + -ing", "They must be sleeping."],
  ], [
    "Use can't (not mustn't) for a negative conclusion.",
  ]),
  "b1-that-clauses": fg([
    ["Verb + that", "think, know, hope, believe + (that) + clause", "I think (that) he's right."],
    ["Adjective + that", "sure, glad, sorry + (that)", "I'm glad (that) you came."],
    ["Negative", "I don't think (that) …", "I don't think it's true."],
  ], [
    "That is often left out in speech.",
    "Say I don't think he's right (not I think he isn't right).",
  ]),
  "b1-if-whether": fg([
    ["Embedded yes/no", "if / whether + subject + verb", "I don't know if she's home."],
    ["Choice", "whether … or not", "I'm not sure whether to go or not."],
    ["Reported question", "asked if …", "He asked if I was ready."],
  ], [
    "No do/does/did after if/whether.",
    "Use whether (not if) after a preposition or before to.",
  ]),
  "b1-say-tell-ask": fg([
    ["say", "say (that) … / say something to someone", "She said (that) she was busy."],
    ["tell", "tell + person + (that) …", "She told me (that) she was busy."],
    ["ask (question)", "ask + (person) + if / wh-word", "He asked me where I lived."],
    ["ask / tell (request / order)", "ask / tell + person + to + verb", "She asked me to help. | He told us not to wait."],
  ], [
    "Tell always needs a listener; say doesn't.",
    "Fixed: tell the truth, tell a story, tell a lie.",
  ]),
  "b1-quoted-speech": fg([
    ["Statement", "\"Words,\" said X. / X said, \"Words.\"", "\"I'm ready,\" she said. | She said, \"I'm ready.\""],
    ["Question", "\"Question?\" asked X.", "\"Where are you?\" he asked."],
    ["Exclamation", "\"Words!\" X shouted.", "\"Stop!\" she shouted."],
  ], [
    "Punctuation goes inside the quotation marks.",
    "Start the quotation with a capital letter.",
  ]),
  "b1-changing-comparatives": fg([
    ["Short adjectives", "comparative and comparative", "hotter and hotter"],
    ["Long adjectives", "more and more + adjective", "more and more expensive"],
    ["the … the …", "the + comparative …, the + comparative …", "The more you practise, the better you get."],
  ], [
    "Both parts need the: the sooner, the better.",
  ]),
  "b1-superlative-ever": fg([
    ["Superlative + ever", "the + superlative + noun + I've ever + participle", "the best film I've ever seen"],
    ["never + comparative", "I've never + participle + a + comparative", "I've never seen a better film."],
    ["Question", "What's the + superlative + you've ever …?", "What's the strangest food you've ever eaten?"],
  ], [
    "Use the present perfect with ever.",
  ]),
  "b1-comparative-modifiers": fg([
    ["Big difference", "much / far / a lot + comparative", "much cheaper | far better"],
    ["Small difference", "a bit / a little / slightly + comparative", "slightly faster"],
    ["farther / further", "distance (both) · additional (further only)", "further information"],
  ], [
    "Don't use very before a comparative.",
  ]),
  "b1-phrasal-separable": fg([
    ["Noun object", "verb + particle + noun / verb + noun + particle", "Turn off the TV. | Turn the TV off."],
    ["Pronoun object", "verb + pronoun + particle", "Turn it off. (not Turn off it)"],
    ["Inseparable", "verb + particle + object always", "look after the kids | look after them"],
  ], [
    "Pronouns go between the verb and the particle with separable verbs.",
  ]),
  "b1-phrasal-intransitive": fg([
    ["No object", "verb + particle", "The car broke down. | I got up early."],
    ["Three-word", "verb + particle + preposition + object", "run out of milk | get along with her"],
    ["Negative / question", "didn't show up · Did it break down?", "He didn't show up."],
  ], [
    "Three-word phrasal verbs can't be separated.",
  ]),
  "b1-adjective-prepositions": fg([
    ["of", "afraid of, proud of, tired of, full of", "afraid of dogs"],
    ["in / at", "interested in, good at, bad at", "good at maths"],
    ["about / with / to", "worried about, angry with (person), married to", "married to Ali"],
    ["+ -ing", "adjective + preposition + -ing", "tired of waiting"],
  ], [
    "Learn each adjective with its preposition.",
  ]),
  "b1-verb-prepositions": fg([
    ["Common pairs", "depend on, wait for, listen to, belong to, agree with", "It depends on the weather."],
    ["No object", "no preposition", "Listen! | Wait!"],
    ["Question", "Wh-word … preposition at the end", "What are you waiting for?"],
    ["No preposition", "discuss, enter, marry, answer", "We discussed the plan."],
  ], [
    "In questions the preposition usually goes at the end.",
  ]),
  "b1-general-articles": fg([
    ["General plural", "no article + plural", "Dogs are loyal."],
    ["General uncountable", "no article + uncountable", "Music relaxes me."],
    ["Specific", "the + noun", "The dogs next door bark."],
    ["One of a type", "a/an + singular", "A dog needs exercise."],
  ], [
    "Don't use the for general ideas: Life is short (not The life).",
  ]),
  "b1-who-whom-agreement": fg([
    ["Subject", "who + verb", "the man who called"],
    ["Object (formal)", "whom + subject + verb", "the man whom I met"],
    ["After a preposition", "preposition + whom", "the person to whom I spoke"],
    ["Agreement", "verb matches the noun before who", "students who arrive | a student who arrives"],
  ], [
    "Everyday English often uses who or that instead of whom.",
  ]),
  "b1-noun-clauses-be": fg([
    ["Form", "wh-word + subject + be", "Do you know who that man is?"],
    ["Subject question word", "who + be + complement", "Do you know who is in charge?"],
    ["Statements", "I don't know / I wonder + wh-word + subject + verb", "I wonder what the problem is."],
  ], [
    "Normal statement order inside: where the station is (not where is the station).",
  ]),
};
