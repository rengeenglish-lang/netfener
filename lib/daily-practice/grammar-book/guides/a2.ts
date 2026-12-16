import type { FormGuide } from "../../learning-types";
import { fg } from "./helpers";

export const a2Guides: Record<string, FormGuide> = {
  past: fg([
    ["Positive (regular)", "subject + verb-ed", "I worked late. | She played tennis."],
    ["Positive (irregular)", "subject + past form", "We went home. | He saw a film."],
    ["Negative", "subject + didn't + base verb", "I didn't go. | They didn't call."],
    ["Yes/no question", "Did + subject + base verb?", "Did you like it? | Did she come?"],
    ["Short answers", "Yes, subject + did. / No, subject + didn't.", "Did they win? — Yes, they did. / No, they didn't."],
    ["Wh-question", "Wh-word + did + subject + base verb?", "Where did you go? | What did he say?"],
  ], [
    "The past simple is the same for every subject: I went, she went, they went.",
    "After did and didn't, use the base verb: Did you go? (not Did you went?).",
    "Use it for finished actions at a finished time: yesterday, last week, in 2019, ago.",
  ], [
    ["Subject", "Positive", "Negative", "Question"],
    ["all subjects", "worked / went", "didn't work / didn't go", "Did you work / go?"],
  ]),
  comparisons: fg([
    ["Short adjective", "adjective + -er + than", "tall → taller than | cheap → cheaper than"],
    ["Ending in -e / -y / CVC", "-r / -ier / double + -er", "nice → nicer | easy → easier | big → bigger"],
    ["Long adjective", "more + adjective + than", "more expensive than | more interesting than"],
    ["Irregular", "good → better, bad → worse, far → further", "This is better than that."],
    ["Negative", "not + comparative / not as … as", "It isn't cheaper. | It isn't as cheap as that."],
    ["Question", "Which is + comparative?", "Which is bigger, Paris or Rome?"],
  ], [
    "Use than after the comparative: taller than me.",
    "Never use both: not more bigger.",
  ]),
  plans: fg([
    ["Positive", "subject + am/is/are + going to + base verb", "I'm going to study. | She's going to travel."],
    ["Negative", "subject + am not / isn't / aren't + going to + verb", "We aren't going to stay."],
    ["Yes/no question", "Am/Is/Are + subject + going to + verb?", "Are you going to buy it?"],
    ["Short answers", "Yes, subject + am/is/are. / No, subject + 'm not / isn't / aren't.", "Is he going to come? — No, he isn't."],
    ["Wh-question", "Wh-word + am/is/are + subject + going to + verb?", "What are you going to do?"],
    ["Prediction from evidence", "going to for what you can see", "Look at the clouds. It's going to rain."],
  ], [
    "I am / he, she, it is / you, we, they are + going to.",
    "After going to, use the base verb.",
    "Use it for plans you have already decided.",
  ], [
    ["Subject", "Positive", "Negative", "Question"],
    ["I", "I'm going to", "I'm not going to", "Am I going to…?"],
    ["he / she / it", "she's going to", "she isn't going to", "Is she going to…?"],
    ["you / we / they", "they're going to", "they aren't going to", "Are they going to…?"],
  ]),
  "a2-past-continuous": fg([
    ["Positive", "I/he/she/it was · you/we/they were + verb-ing", "I was reading. | They were playing."],
    ["Negative", "wasn't / weren't + verb-ing", "She wasn't listening. | We weren't sleeping."],
    ["Yes/no question", "Was / Were + subject + verb-ing?", "Was it raining? | Were you working?"],
    ["Short answers", "Yes, subject + was/were. / No, subject + wasn't/weren't.", "Were they waiting? — Yes, they were."],
    ["Wh-question", "Wh-word + was/were + subject + verb-ing?", "What were you doing at 8 pm?"],
  ], [
    "Use it for an action in progress at a past moment: At 8 pm I was cooking.",
    "Was with I, he, she, it; were with you, we, they.",
  ], [
    ["Subject", "Positive", "Negative", "Question"],
    ["I / he / she / it", "was working", "wasn't working", "Was he working?"],
    ["you / we / they", "were working", "weren't working", "Were you working?"],
  ]),
  "a2-interrupted-actions": fg([
    ["Longer action + short event", "past continuous … when + past simple", "I was cooking when the phone rang."],
    ["while + longer action", "while + past continuous, past simple", "While she was driving, it started to rain."],
    ["Negative", "wasn't/weren't + -ing when …", "I wasn't sleeping when you called."],
    ["Question", "What were you doing when …?", "What were you doing when the lights went out?"],
  ], [
    "The long background action: past continuous. The short event that interrupts: past simple.",
    "Use when before the short event and while before the long action.",
    "Put a comma when the when/while clause comes first.",
  ]),
  "a2-countability": fg([
    ["Countable", "a/an + singular · number + plural", "an apple | three apples"],
    ["Uncountable", "no a/an, no plural", "rice | water | information | advice"],
    ["Counting uncountables", "a + container/unit + of", "a glass of water | a piece of advice | a loaf of bread"],
    ["Negative / question", "any / much with uncountable", "There isn't any milk. | Is there any rice?"],
  ], [
    "Uncountable nouns take a singular verb: The news is good.",
    "Common uncountables: money, bread, furniture, luggage, homework, information.",
  ]),
  "a2-much-many": fg([
    ["Countable plural", "many + plural noun", "many books | How many books?"],
    ["Uncountable", "much + uncountable noun", "much time | How much time?"],
    ["Positive", "a lot of / lots of (both)", "I have a lot of friends. | There's a lot of food."],
    ["Negative", "not many / not much", "There aren't many people. | I don't have much money."],
    ["Question", "How many …? / How much …?", "How many eggs do we need? | How much is it?"],
  ], [
    "In positive sentences, a lot of sounds more natural than much/many.",
    "How much also asks about price.",
  ]),
  "a2-a-few-a-little": fg([
    ["Countable", "a few + plural noun", "a few friends | a few minutes"],
    ["Uncountable", "a little + uncountable noun", "a little sugar | a little time"],
    ["Negative meaning", "few / little (without a) = not enough", "Few people came. | There is little hope."],
    ["Question", "Can I have a few / a little …?", "Can I have a little milk?"],
  ], [
    "A few / a little = some (positive). Few / little = almost none (negative).",
  ]),
  "a2-too-enough": fg([
    ["too + adjective", "more than you want", "It's too hot. | The shoes are too small."],
    ["adjective + enough", "the right amount", "He's old enough. | Is it big enough?"],
    ["enough + noun", "the right amount of a thing", "We have enough chairs."],
    ["Negative", "not + adjective + enough / not enough + noun", "It isn't warm enough. | There isn't enough time."],
    ["+ to + verb", "too / enough + to + verb", "too tired to walk | old enough to drive"],
  ], [
    "Enough comes after an adjective but before a noun.",
    "Too is negative; very is not: very hot (but OK) / too hot (a problem).",
  ]),
  "a2-superlatives": fg([
    ["Short adjective", "the + adjective + -est", "the tallest | the cheapest"],
    ["-e / -y / CVC", "the nicest | the easiest | the biggest", "the happiest day"],
    ["Long adjective", "the most + adjective", "the most expensive | the most beautiful"],
    ["Irregular", "good → the best, bad → the worst, far → the furthest", "the best film"],
    ["Question", "What/Who is the + superlative …?", "Who is the oldest in your family?"],
  ], [
    "Use the before the superlative.",
    "Often add in + place or of + group: the tallest in the class.",
  ]),
  "a2-as-as": fg([
    ["Same", "as + adjective + as", "She's as tall as her mum."],
    ["Negative (less)", "not as + adjective + as", "This car isn't as fast as that one."],
    ["Question", "Is it as + adjective + as …?", "Is London as expensive as Paris?"],
  ], [
    "Use the plain adjective, not the -er form: as big as (not as bigger as).",
    "Not as … as = less: Tea isn't as strong as coffee.",
  ]),
  "a2-adverbs-manner": fg([
    ["Regular", "adjective + -ly", "slow → slowly | careful → carefully"],
    ["-y → -ily", "happy → happily | easy → easily", "She smiled happily."],
    ["Irregular", "good → well; fast, hard, late stay the same", "He plays well. | She works hard."],
    ["Position", "after the verb or object", "He drives carefully. | She speaks English well."],
    ["Question", "How + verb?", "How does he drive? — Slowly."],
  ], [
    "Adjectives describe nouns (a slow car); adverbs describe actions (drive slowly).",
    "After be, use an adjective: She is quiet (not quietly).",
  ]),
  "a2-degree-adverbs": fg([
    ["Strong", "very / really + adjective", "very cold | really good"],
    ["Medium", "quite / fairly + adjective", "quite good | fairly easy"],
    ["Weak", "a bit / a little + adjective", "a bit tired"],
    ["Negative", "not very + adjective", "It's not very far."],
  ], [
    "These words go before the adjective.",
    "A bit is usually used for negative ideas: a bit cold, a bit expensive.",
  ]),
  "a2-could-requests": fg([
    ["Request (someone else acts)", "Could you + base verb …?", "Could you help me? | Could you open the door?"],
    ["Permission (you act)", "Could I + base verb …?", "Could I sit here?"],
    ["Yes", "Sure. / Of course. / No problem.", "Could you wait? — Sure."],
    ["No", "Sorry, I can't …", "Could you help? — Sorry, I'm busy."],
  ], [
    "Could is more polite than can.",
    "After could, use the base verb.",
    "Do not answer Yes, I could; say Sure or Of course.",
  ]),
  "a2-would-like": fg([
    ["+ noun", "would like ('d like) + noun", "I'd like a table for two."],
    ["+ verb", "would like + to + base verb", "We'd like to order."],
    ["Offer", "Would you like + noun / to + verb?", "Would you like a drink?"],
    ["Negative", "wouldn't like + to …", "I wouldn't like to be late."],
    ["Answers", "Yes, please. / No, thanks. / I'd love to.", "Would you like to come? — I'd love to."],
  ], [
    "Would like = want, but polite.",
    "Do you like…? asks about general likes; Would you like…? is an offer now.",
  ]),
  "a2-purpose-infinitive": fg([
    ["Positive", "verb … + to + base verb", "I went to the shop to buy bread."],
    ["Question", "Why …? — To + verb", "Why did you call? — To ask a question."],
    ["Negative purpose", "so as not to / so that … not (B1)", "I left early so as not to be late."],
  ], [
    "Use to, not for, before a verb: to buy (not for buy).",
  ]),
  "a2-want-need-to": fg([
    ["Positive", "want / need + to + base verb", "I want to travel. | She needs to rest."],
    ["he/she/it", "wants / needs", "He wants to leave."],
    ["Negative", "don't / doesn't want / need + to + verb", "I don't need to go. | She doesn't want to eat."],
    ["Question", "Do / Does + subject + want/need + to + verb?", "Do you want to come? | Does he need to know?"],
    ["Short answers", "Yes, subject + do/does. / No, subject + don't/doesn't.", "Do you need to leave? — Yes, I do."],
  ], [
    "After to, use the base verb.",
    "Don't need to = it isn't necessary.",
  ]),
  "a2-obligation": fg([
    ["Positive", "have to / has to + base verb", "I have to work. | She has to wear a uniform."],
    ["Negative (not necessary)", "don't / doesn't have to", "You don't have to pay."],
    ["Question", "Do / Does + subject + have to …?", "Do we have to go? | Does he have to work?"],
    ["Short answers", "Yes, subject + do/does. / No, subject + don't/doesn't.", "Do I have to sign? — Yes, you do."],
    ["Past", "had to / didn't have to", "I had to wait. | We didn't have to pay."],
  ], [
    "He, she, it: has to. Others: have to.",
    "Mustn't = forbidden. Don't have to = not necessary.",
  ], [
    ["Subject", "Positive", "Negative", "Question"],
    ["I / you / we / they", "have to", "don't have to", "Do you have to…?"],
    ["he / she / it", "has to", "doesn't have to", "Does she have to…?"],
  ]),
  "a2-should-advice": fg([
    ["Positive", "subject + should + base verb", "You should rest."],
    ["Negative", "subject + shouldn't + base verb", "You shouldn't eat so late."],
    ["Yes/no question", "Should + subject + base verb?", "Should I call her?"],
    ["Short answers", "Yes, subject + should. / No, subject + shouldn't.", "Should we wait? — Yes, we should."],
    ["Wh-question", "Wh-word + should + subject + verb?", "What should I wear?"],
  ], [
    "Should is the same for every subject; no -s, no to.",
    "Use I think / I don't think you should… to sound softer.",
  ]),
  "a2-will-offers": fg([
    ["Instant decision", "I'll + base verb", "I'll have the soup. | I'll call you back."],
    ["Offer", "I'll … / Shall I …?", "I'll carry that. | Shall I open the window?"],
    ["Negative / refusal", "won't + base verb", "I won't tell anyone."],
    ["Promise", "I'll / I won't", "I'll be there at six."],
  ], [
    "Use will when you decide at the moment of speaking.",
    "Will + base verb, no to: I'll help (not I'll to help).",
  ]),
  "a2-future-arrangements": fg([
    ["Positive", "am/is/are + verb-ing + future time", "I'm meeting Sam tomorrow."],
    ["Negative", "am not / isn't / aren't + verb-ing", "We aren't going out tonight."],
    ["Yes/no question", "Am/Is/Are + subject + verb-ing …?", "Are you working on Saturday?"],
    ["Wh-question", "What are you doing + time?", "What are you doing this weekend?"],
  ], [
    "Use it for fixed plans with a time and often other people.",
    "Add a future time so the meaning is clear.",
  ]),
  "a2-because-so": fg([
    ["Reason", "result + because + reason", "I stayed home because I was ill."],
    ["Result", "reason, so + result", "I was ill, so I stayed home."],
    ["Question", "Why …? — Because …", "Why are you late? — Because I missed the bus."],
  ], [
    "Because comes before the reason; so comes before the result.",
    "Put a comma before so.",
  ]),
  "a2-indefinite-pronouns": fg([
    ["Positive", "some- : someone, something, somewhere", "Someone is at the door."],
    ["Negative", "not … any- / no-", "I didn't see anyone. = I saw no one."],
    ["Question", "any- : anyone, anything, anywhere", "Is anything wrong?"],
    ["All", "every- : everyone, everything, everywhere", "Everyone is here."],
  ], [
    "These words take a singular verb: Everyone is ready.",
    "Use only one negative: I didn't see anything (not I didn't see nothing).",
  ], [
    ["", "people", "things", "places"],
    ["some-", "someone", "something", "somewhere"],
    ["any-", "anyone", "anything", "anywhere"],
    ["no-", "no one", "nothing", "nowhere"],
    ["every-", "everyone", "everything", "everywhere"],
  ]),
  "a2-movement-prepositions": fg([
    ["across", "from one side to the other", "walk across the road"],
    ["through", "in one side and out the other", "drive through the tunnel"],
    ["along", "following a line", "walk along the river"],
    ["into / out of", "enter / leave", "go into the shop | get out of the car"],
    ["up / down / over / past", "direction", "run up the stairs | walk past the bank"],
    ["Question", "How do I get to …?", "Go along this street and across the bridge."],
  ], [
    "These prepositions follow verbs of movement: go, walk, run, drive.",
  ]),
  "a2-was-were": fg([
    ["Positive", "I/he/she/it was · you/we/they were", "It was cold. | We were at home."],
    ["Negative", "wasn't / weren't", "He wasn't happy. | They weren't there."],
    ["Yes/no question", "Was / Were + subject …?", "Was the film good? | Were you tired?"],
    ["Short answers", "Yes, subject + was/were. / No, subject + wasn't/weren't.", "Was she at work? — No, she wasn't."],
    ["Wh-question", "Wh-word + was/were + subject?", "Where were you? | How was your day?"],
  ], [
    "No did with was/were.",
    "There was + singular, there were + plural.",
  ], [
    ["Subject", "Positive", "Negative", "Question"],
    ["I / he / she / it", "was", "wasn't", "Was it…?"],
    ["you / we / they", "were", "weren't", "Were they…?"],
  ]),
  "a2-past-questions": fg([
    ["Yes/no question", "Did + subject + base verb?", "Did you enjoy it?"],
    ["Wh-question", "Wh-word + did + subject + base verb?", "What did you do? | Where did she go?"],
    ["With be", "Was/Were + subject …?", "Where were you?"],
    ["Subject question", "Who/What + past verb (no did)", "Who called? | What happened?"],
    ["ago", "time + ago", "I met him two years ago."],
  ], [
    "After did, use the base verb.",
    "When who/what is the subject, don't use did.",
  ]),
  "a2-present-perfect-experience": fg([
    ["Positive", "have / has + past participle", "I've been to Rome. | She has seen that film."],
    ["Negative", "haven't / hasn't + participle · never", "I haven't tried it. | He has never flown."],
    ["Yes/no question", "Have / Has + subject + ever + participle?", "Have you ever eaten sushi?"],
    ["Short answers", "Yes, subject + have/has. / No, subject + haven't/hasn't.", "Has she ever been abroad? — Yes, she has."],
    ["Follow-up in past", "When/Where did …? (past simple)", "When did you go there?"],
  ], [
    "He, she, it: has. Others: have.",
    "Don't say when: I've been to Paris (not I've been to Paris last year).",
  ], [
    ["Subject", "Positive", "Negative", "Question"],
    ["I / you / we / they", "have seen", "haven't seen", "Have you seen…?"],
    ["he / she / it", "has seen", "hasn't seen", "Has she seen…?"],
  ]),
  "a2-just-already-yet": fg([
    ["just", "have/has + just + participle", "I've just eaten."],
    ["already", "have/has + already + participle", "She's already left."],
    ["yet (negative)", "haven't/hasn't + participle + yet", "I haven't finished yet."],
    ["yet (question)", "Have/Has + subject + participle + yet?", "Have you done it yet?"],
  ], [
    "Just and already go between have and the participle; yet goes at the end.",
    "Yet is for negatives and questions only.",
  ]),
  "a2-present-simple-continuous": fg([
    ["Present simple", "habits, facts, routines", "I usually walk to work. | Water boils at 100°C."],
    ["Present continuous", "now, temporary", "I'm driving today. | She's working from home this week."],
    ["Negatives", "don't/doesn't + verb · am not/isn't/aren't + -ing", "He doesn't smoke. | He isn't smoking now."],
    ["Questions", "Do you …? · Are you …ing?", "Do you work here? | Are you working now?"],
  ], [
    "Time words help: always, usually, every day → simple; now, at the moment, today → continuous.",
    "State verbs (know, like, want, need) use the simple form.",
  ]),
  "a2-will-predictions": fg([
    ["Positive", "subject + will ('ll) + base verb", "It will rain. | You'll love it."],
    ["Negative", "won't + base verb", "She won't come."],
    ["Yes/no question", "Will + subject + base verb?", "Will it be sunny?"],
    ["Short answers", "Yes, subject + will. / No, subject + won't.", "Will they win? — No, they won't."],
    ["Opinion", "I think / I don't think + will", "I don't think he'll pass."],
  ], [
    "Will is the same for all subjects.",
    "Say I don't think it will…, not I think it won't….",
  ]),
  "a2-might-may": fg([
    ["Positive", "might / may + base verb", "It might rain. | I may be late."],
    ["Negative", "might not / may not + base verb", "She might not come."],
    ["Question", "Do you think …? (might is rare in questions)", "Do you think it will rain? — It might."],
  ], [
    "Might and may mean maybe (about 50%).",
    "No -s, no to: He might go (not He mights go).",
  ]),
  "a2-possessive-pronouns": fg([
    ["Form", "mine, yours, his, hers, ours, theirs", "It's mine. | These are ours."],
    ["Replaces adjective + noun", "my book → mine", "Is this your pen? — No, it's hers."],
    ["Question", "Whose is this? — It's …", "Whose is this coat? — It's his."],
  ], [
    "Never use a noun after a possessive pronoun: It's mine (not It's mine book).",
    "No apostrophe: yours, hers, theirs.",
  ], [
    ["Adjective", "Pronoun"], ["my", "mine"], ["your", "yours"], ["his", "his"], ["her", "hers"], ["our", "ours"], ["their", "theirs"],
  ]),
  "a2-must-mustnt": fg([
    ["Strong obligation", "must + base verb", "You must wear a seatbelt."],
    ["Forbidden", "mustn't + base verb", "You mustn't smoke here."],
    ["Not necessary", "don't have to + base verb", "You don't have to come."],
    ["Question", "Must I …? / Do I have to …?", "Do I have to pay now?"],
    ["Past", "had to (must has no past)", "I had to leave early."],
  ], [
    "Must is the same for every subject: he must (not he musts).",
    "Mustn't ≠ don't have to.",
  ]),
  "a2-non-action-verbs": fg([
    ["State verbs", "simple form only", "I know. | She likes it. | They want tea."],
    ["Negative", "don't/doesn't + state verb", "I don't understand."],
    ["Question", "Do/Does + subject + state verb?", "Do you believe him?"],
    ["Two meanings", "think, have, see can be actions", "I'm thinking about it. | We're having lunch."],
  ], [
    "Common state verbs: know, believe, understand, like, love, hate, want, need, own, belong, seem.",
    "Say I know (not I'm knowing).",
  ]),
  "a2-ed-spelling-sound": fg([
    ["Most verbs", "+ -ed", "work → worked"],
    ["Ending in -e", "+ -d", "like → liked"],
    ["Consonant + y", "y → ied", "study → studied"],
    ["CVC (one syllable)", "double + -ed", "stop → stopped | plan → planned"],
    ["Sounds", "/t/, /d/, /ɪd/ (after t or d)", "walked /t/ | played /d/ | wanted /ɪd/"],
  ], [
    "Vowel + y just adds -ed: played.",
    "Only after t or d is -ed an extra syllable.",
  ]),
  "a2-irregular-past": fg([
    ["Positive", "irregular past form", "go → went | see → saw | buy → bought"],
    ["Negative", "didn't + base verb", "I didn't go."],
    ["Question", "Did + subject + base verb?", "Did you see it?"],
  ], [
    "Irregular forms are only in positive sentences.",
    "Learn them in groups: bought, brought, thought, caught.",
  ]),
  "a2-since-for": fg([
    ["for", "+ a length of time", "for two years | for ten minutes"],
    ["since", "+ a starting point", "since 2020 | since Monday | since I was a child"],
    ["Positive", "have/has + participle + for/since", "I've lived here for five years."],
    ["Negative", "haven't/hasn't + participle + for/since", "I haven't seen him since June."],
    ["Question", "How long have/has + subject + participle?", "How long have you known her?"],
  ], [
    "Use the present perfect (not the present simple): I've lived here since 2020 (not I live here since 2020).",
  ]),
  "a2-perfect-vs-past": fg([
    ["Present perfect", "no finished time / until now", "I've been to Japan. | She's lost her keys."],
    ["Past simple", "finished time stated", "I went to Japan in 2019."],
    ["Questions", "Have you ever…? then When did…?", "Have you seen it? — Yes. When did you see it?"],
  ], [
    "Yesterday, last week, ago, in 2010 → past simple.",
    "Ever, never, just, already, yet, since, for → present perfect.",
  ]),
  "a2-present-for-future": fg([
    ["Timetable", "present simple", "The train leaves at 6. | The film starts at 8."],
    ["Arrangement", "present continuous", "I'm flying to Izmir on Friday."],
    ["Question", "What time does … start? / What are you doing …?", "What time does the class begin?"],
  ], [
    "Timetables and schedules: present simple. Personal plans with others: present continuous.",
  ]),
  "a2-future-time-clauses": fg([
    ["Form", "when / before / after / as soon as / until / if + present, will + verb", "When I get home, I'll call you."],
    ["Either order", "main clause first, no comma", "I'll call you when I get home."],
    ["Negative", "won't … until …", "I won't leave until you arrive."],
    ["Question", "What will you do when …?", "What will you do when you finish school?"],
  ], [
    "Never use will after when, if, before, after, until, as soon as.",
  ]),
  "a2-could-ability": fg([
    ["Past ability", "could + base verb", "I could swim when I was five."],
    ["Negative", "couldn't + base verb", "She couldn't come."],
    ["Question", "Could + subject + base verb?", "Could you read at four?"],
    ["Other tenses", "be able to", "I'll be able to help. | I've been able to rest."],
  ], [
    "For one specific success in the past, use was able to / managed to: I was able to fix it.",
  ]),
  "a2-permission": fg([
    ["Ask", "May I / Could I / Can I + base verb?", "May I come in? | Can I use your phone?"],
    ["Yes", "Yes, of course. / Sure. / Certainly.", "Could I sit here? — Sure."],
    ["No", "I'm sorry, but … / I'm afraid not.", "Can I park here? — I'm afraid not."],
    ["Give / refuse", "You can / can't …", "You can go now. | You can't park here."],
  ], [
    "May I is the most polite; can I is the most informal.",
    "Do not answer Yes, you may in normal conversation; say Sure.",
  ]),
  "a2-had-better-ought": fg([
    ["ought to", "ought to + base verb (= should)", "You ought to apologise."],
    ["had better", "'d better + base verb (warning)", "You'd better hurry or you'll miss it."],
    ["Negative", "ought not to · 'd better not", "You'd better not be late."],
    ["Question", "Should I …? (ought/had better are rare in questions)", "Should I call him?"],
  ], [
    "Had better is about now, not the past, despite had.",
    "Had better + base verb, no to.",
  ]),
  "a2-preferences": fg([
    ["prefer", "prefer A to B / prefer + -ing", "I prefer tea to coffee. | I prefer walking to driving."],
    ["like … better than", "like A better than B", "I like cats better than dogs."],
    ["would rather", "'d rather + base verb (+ than + verb)", "I'd rather stay home than go out."],
    ["Negative", "'d rather not + verb", "I'd rather not say."],
    ["Question", "Would you rather …? / Which do you prefer?", "Would you rather walk or drive?"],
  ], [
    "Prefer … to; like … better than; would rather … than.",
  ]),
  "a2-so-too-either-neither": fg([
    ["Positive agreement", "So + helper + subject / subject + helper + too", "I like it. — So do I. / I do too."],
    ["Negative agreement", "Neither + helper + subject / subject + not + either", "I can't swim. — Neither can I. / I can't either."],
    ["Match the helper", "be → am/is/are, present → do/does, past → did, can, have", "I was tired. — So was I."],
  ], [
    "After so and neither, the helper comes before the subject.",
    "Neither is already negative: Neither do I (not Neither don't I).",
  ]),
  "a2-who-whose": fg([
    ["who", "asks about a person", "Who is your teacher?"],
    ["whose + noun", "asks about the owner", "Whose car is that?"],
    ["whose alone", "Whose is this?", "Whose is this? — It's Ali's."],
    ["who's", "= who is / who has", "Who's coming tonight?"],
  ], [
    "Whose and who's sound the same but mean different things.",
  ]),
  "a2-how-questions": fg([
    ["how far", "distance", "How far is it? — 5 km."],
    ["how long", "duration / length", "How long is the film? — Two hours."],
    ["how often", "frequency", "How often do you swim? — Twice a week."],
    ["how many / much", "number / amount", "How many people? | How much water?"],
    ["how old / big / tall", "age / size / height", "How tall is he?"],
  ], [
    "After the how-phrase, use normal question order: How far is…? How often do you…?",
  ]),
  "a2-which-what-kind": fg([
    ["which", "small, known choice", "Which colour, red or blue?"],
    ["what", "open choice", "What is your favourite food?"],
    ["what kind of", "type", "What kind of music do you like?"],
    ["which one(s)", "choosing from things you can see", "Which one do you want?"],
  ], [
    "What kind of + singular or uncountable noun usually: what kind of car.",
  ]),
  "a2-other-another": fg([
    ["another + singular", "one more / a different one", "another cup | another day"],
    ["other + plural", "different ones", "other people | other ideas"],
    ["the other", "the last one of two", "One is red, the other is blue."],
    ["others / the others", "pronoun (no noun after)", "Some like tea; others prefer coffee."],
  ], [
    "Another is one word and singular: another book (not another books).",
  ]),
  "a2-plural-possessives": fg([
    ["Singular owner", "noun + 's", "my brother's car"],
    ["Plural owner ending in -s", "noun + '", "my brothers' car | the students' books"],
    ["Irregular plural", "noun + 's", "the children's toys | women's clothes"],
  ], [
    "Check where the apostrophe goes: girl's (one girl) / girls' (many girls).",
  ]),
  "a2-subject-verb-agreement": fg([
    ["Singular subject", "singular verb", "The book is good. | Everyone is here."],
    ["Plural subject", "plural verb", "The books are good. | People are kind."],
    ["Negatives / questions", "doesn't/isn't with singular · don't/aren't with plural", "Nobody knows. | Do the children know?"],
  ], [
    "Everyone, someone, nobody, each: singular.",
    "People, police, children, jeans: plural.",
  ]),
  "a2-nouns-as-adjectives": fg([
    ["Noun + noun", "first noun describes the second", "a shoe shop | a bus stop"],
    ["Keep it singular", "first noun is singular", "a shoe shop (not shoes shop)"],
    ["Number + noun", "hyphen, singular", "a ten-minute walk | a three-year-old child"],
  ], [
    "Only the second noun becomes plural: two bus stops.",
  ]),
  "a2-articles-names": fg([
    ["No article", "people, cities, most countries, continents, single lakes/mountains", "Paris | Brazil | Asia | Mount Ararat"],
    ["the", "rivers, seas, oceans, ranges, groups of islands", "the Nile | the Alps | the Atlantic"],
    ["the + plural / union", "countries with States, Kingdom, Republic", "the USA | the UK"],
  ], [
    "Learn the groups; there is no sound rule.",
  ]),
  "a2-go-gerund": fg([
    ["Form", "go + verb-ing", "go shopping | go swimming | go camping"],
    ["Past", "went + -ing", "We went fishing."],
    ["Negative", "don't/didn't go + -ing", "I didn't go skiing."],
    ["Question", "Do you want to go + -ing?", "Do you want to go dancing?"],
  ], [
    "No to after go: go swimming (not go to swimming).",
  ]),
  "a2-not-as-less": fg([
    ["not as … as", "not as + adjective + as", "It's not as big as yours."],
    ["less … than", "less + adjective + than (long adjectives)", "It's less expensive than the other."],
    ["Question", "Is it less + adjective + than …?", "Is the bus less comfortable?"],
  ], [
    "With less, use the plain adjective: less strong (not less stronger).",
  ]),
  "a2-same-similar-different": fg([
    ["the same as", "+ noun", "My bag is the same as yours."],
    ["similar to", "+ noun", "This is similar to that."],
    ["different from", "+ noun", "Life here is different from home."],
    ["At the end", "the same / similar / different", "These two bags are the same."],
    ["Question", "Is it the same as / different from …?", "Is it different from the old one?"],
  ], [
    "Learn the preposition: same as, similar to, different from.",
  ]),
  "a2-parallel-verbs": fg([
    ["Same tense", "verb-ed and verb-ed", "I cooked and cleaned."],
    ["After a helper", "will/can + verb and verb", "I'll cook and clean."],
    ["-ing", "verb-ing and verb-ing", "She's reading and taking notes."],
  ], [
    "Don't repeat the subject or helper when the verbs share them.",
  ]),
  "a2-what-do-meaning": fg([
    ["Meaning", "What does + word + mean?", "What does 'tidy' mean?"],
    ["Spelling", "How do you spell …?", "How do you spell 'friend'?"],
    ["Translation", "How do you say … in English?", "How do you say 'kitap' in English?"],
    ["Pronunciation", "How do you pronounce …?", "How do you pronounce this word?"],
  ], [
    "Use does + base verb mean: What does it mean? (not What means it?).",
  ]),
  "a2-to-for-purpose": fg([
    ["to + verb", "why you do something", "I came to see you."],
    ["for + noun", "what you want", "I went out for some milk."],
    ["Question", "What … for? / Why …?", "What is this for? — For cutting paper."],
  ], [
    "Never for + base verb: to buy (not for buy).",
  ]),
  "a2-why-dont-suggestions": fg([
    ["Let's", "Let's + base verb", "Let's eat out."],
    ["Why don't we/you", "Why don't + subject + base verb?", "Why don't we take a taxi?"],
    ["How/What about", "How about + -ing / noun", "How about going to the park? | What about pizza?"],
    ["Shall we", "Shall we + base verb?", "Shall we start?"],
    ["Replies", "Good idea. / That sounds great. / I'd rather not.", "How about a walk? — Sounds good."],
  ], [
    "How about and What about take -ing, not the base verb.",
  ]),
};
