import type { FormGuide } from "../../learning-types";
import { fg } from "./helpers";

export const a1Guides: Record<string, FormGuide> = {
  be: fg([
    ["Positive", "subject + am / is / are + …", "I am a student. | She is from Spain. | They are at home."],
    ["Negative", "subject + am not / is not (isn't) / are not (aren't)", "I am not (I'm not) tired. | He isn't a doctor. | We aren't ready."],
    ["Yes/no question", "Am / Is / Are + subject + …?", "Am I late? | Is she your sister? | Are you from Turkey?"],
    ["Short answers", "Yes, subject + am/is/are. / No, subject + 'm not / isn't / aren't.", "Are you hungry? — Yes, I am. / No, I'm not. | Is it cold? — Yes, it is. / No, it isn't."],
    ["Wh-question", "Wh-word + am / is / are + subject?", "Where are you from? | How old is he? | What is your name?"],
  ], [
    "I always takes am. Never say I is or I are.",
    "He, she, it, and one person or thing (my brother, the car) take is.",
    "You, we, they, and two or more people or things (my parents, the keys) take are. You takes are even for one person.",
    "In questions, am/is/are moves in front of the subject. Do not use do: say Are you happy?, not Do you are happy?",
    "In a positive short answer, do not contract: Yes, I am (not Yes, I'm).",
  ], [
    ["Subject", "Positive", "Short form", "Negative", "Question"],
    ["I", "I am", "I'm", "I'm not", "Am I…?"],
    ["he / she / it", "he is", "he's", "he isn't", "Is he…?"],
    ["you / we / they", "you are", "you're", "you aren't", "Are you…?"],
  ]),
  routines: fg([
    ["Positive (I/you/we/they)", "subject + base verb", "I work in a bank. | They live in Ankara."],
    ["Positive (he/she/it)", "subject + verb + -s / -es", "She works in a bank. | He watches TV."],
    ["Negative", "subject + don't / doesn't + base verb", "I don't eat meat. | She doesn't drive."],
    ["Yes/no question", "Do / Does + subject + base verb?", "Do you like tea? | Does he play football?"],
    ["Short answers", "Yes, subject + do/does. / No, subject + don't/doesn't.", "Do they work here? — Yes, they do. | Does she smoke? — No, she doesn't."],
    ["Wh-question", "Wh-word + do / does + subject + base verb?", "Where do you live? | What time does the shop open?"],
  ], [
    "I, you, we, they use do / don't. He, she, it use does / doesn't.",
    "The -s goes on the verb only in positive he/she/it sentences. After does or doesn't the verb has no -s: Does she work? She doesn't work.",
    "Use the present simple for habits, routines and facts.",
  ], [
    ["Subject", "Positive", "Negative", "Question"],
    ["I / you / we / they", "I work", "I don't work", "Do I work?"],
    ["he / she / it", "she works", "she doesn't work", "Does she work?"],
  ]),
  articles: fg([
    ["a", "a + consonant sound + singular noun", "a book | a university (you-sound) | a car"],
    ["an", "an + vowel sound + singular noun", "an apple | an hour (h is silent) | an engineer"],
    ["the", "the + noun the listener knows", "I bought a car. The car is red. | Close the door, please."],
    ["No article", "plural or uncountable noun in general", "I like dogs. | Water is important."],
    ["In questions and negatives", "same rules as positive", "Do you have a pen? | I don't have an umbrella."],
  ], [
    "Use a/an only with one countable thing. Never say a water or an books.",
    "Choose a or an by the first sound, not the first letter: an hour, a university.",
    "First mention: a/an. Second mention, or only one exists: the (the sun, the moon).",
  ]),
  "a1-subject-pronouns": fg([
    ["Pronoun as subject", "pronoun + verb", "I am Ali. | She lives here. | They play tennis."],
    ["Replace a name", "name first, then pronoun", "Tom is my friend. He is funny. | My keys? They are here."],
    ["In questions", "verb + pronoun", "Is he here? | Do they know?"],
  ], [
    "Men and boys: he. Women and girls: she. Things and animals: it. Two or more: they.",
    "Use you for one person or many people.",
    "Every English sentence needs a subject: It is raining (not Is raining).",
  ], [
    ["Singular", "Plural"], ["I", "we"], ["you", "you"], ["he / she / it", "they"],
  ]),
  "a1-possessive-adjectives": fg([
    ["Form", "possessive adjective + noun", "my phone | her car | their house"],
    ["In questions", "Is this + possessive + noun?", "Is this your bag? | What's his name?"],
    ["In negatives", "It isn't + possessive + noun", "It isn't my coat. | That's not our teacher."],
  ], [
    "I → my, you → your, he → his, she → her, it → its, we → our, they → their.",
    "The possessive adjective does not change for plural nouns: my books (not mys books).",
    "Its (belongs to it) has no apostrophe. It's means it is.",
  ], [
    ["Subject", "Possessive"], ["I", "my"], ["you", "your"], ["he", "his"], ["she", "her"], ["it", "its"], ["we", "our"], ["they", "their"],
  ]),
  "a1-possessive-s": fg([
    ["One owner", "name / noun + 's + thing", "Lina's coat | my brother's car"],
    ["Question", "Whose + noun + is this? / Whose is this?", "Whose bag is this? — It's Tom's."],
    ["Negative", "It isn't + name's", "It isn't Sara's phone."],
  ], [
    "The owner comes first, then 's, then the thing: Ali's bike (not the bike Ali's).",
    "Whose asks about the owner. Who's means who is.",
    "For two or more owners ending in -s, add only ': my parents' house (see A2).",
  ]),
  "a1-plural-nouns": fg([
    ["Most nouns", "noun + -s", "book → books | car → cars"],
    ["-s, -sh, -ch, -x", "noun + -es", "bus → buses | box → boxes | watch → watches"],
    ["Consonant + y", "y → ies", "baby → babies | city → cities"],
    ["Vowel + y", "add -s", "day → days | boy → boys"],
    ["Irregular", "learn them", "man → men | woman → women | child → children | person → people | foot → feet"],
  ], [
    "Use a plural noun after numbers above one: two cats.",
    "Plural nouns take plural verbs: The children are here.",
    "Some nouns ending in -f / -fe change to -ves: knife → knives, leaf → leaves.",
  ]),
  "a1-demonstratives": fg([
    ["Near, one", "this + singular noun", "This book is good."],
    ["Near, more", "these + plural noun", "These shoes are new."],
    ["Far, one", "that + singular noun", "That house is old."],
    ["Far, more", "those + plural noun", "Those birds are loud."],
    ["Question", "Is this / Are these …?", "Is that your car? | Are these your keys?"],
  ], [
    "Singular: this/that + is. Plural: these/those + are.",
    "You can use them alone: This is my sister. Those are mine.",
  ], [
    ["", "Near", "Far"], ["one", "this", "that"], ["more than one", "these", "those"],
  ]),
  "a1-have-got": fg([
    ["Positive", "I/you/we/they have got · he/she/it has got", "I've got a sister. | She's got a cat."],
    ["Negative", "haven't got / hasn't got", "We haven't got a car. | He hasn't got a phone."],
    ["Yes/no question", "Have / Has + subject + got …?", "Have you got a pen? | Has she got a bike?"],
    ["Short answers", "Yes, subject + have/has. / No, subject + haven't/hasn't.", "Have they got kids? — Yes, they have. | Has he got time? — No, he hasn't."],
    ["Wh-question", "Wh-word + have/has + subject + got?", "How many brothers have you got?"],
  ], [
    "I, you, we, they: have got. He, she, it: has got.",
    "Do not use do with have got: Have you got…? (not Do you have got…?).",
    "Short answers drop got: Yes, I have.",
  ], [
    ["Subject", "Positive", "Negative", "Question"],
    ["I / you / we / they", "have got ('ve got)", "haven't got", "Have you got…?"],
    ["he / she / it", "has got ('s got)", "hasn't got", "Has she got…?"],
  ]),
  "a1-there-is-are": fg([
    ["Positive", "There is + singular / uncountable · There are + plural", "There is a bank. | There are two parks."],
    ["Negative", "There isn't a/any … · There aren't any …", "There isn't a lift. | There aren't any shops."],
    ["Yes/no question", "Is there a …? · Are there any …?", "Is there a café near here? | Are there any eggs?"],
    ["Short answers", "Yes, there is/are. / No, there isn't/aren't.", "Is there a toilet? — Yes, there is. | Are there any seats? — No, there aren't."],
    ["How many", "How many + plural + are there?", "How many students are there in your class?"],
  ], [
    "Choose is or are by the noun after it: There is one chair. There are three chairs.",
    "Use any in negatives and questions with plurals.",
    "There is says something exists; it is describes something already mentioned.",
  ]),
  "a1-place-prepositions": fg([
    ["in", "inside a space", "in the box | in the kitchen | in Ankara"],
    ["on", "on a surface", "on the table | on the wall | on the floor"],
    ["under", "below", "under the bed | under the chair"],
    ["next to / between", "beside / in the middle of two things", "next to the bank | between the café and the shop"],
    ["in front of / behind", "before / at the back of", "in front of the school | behind the door"],
    ["Question", "Where is / are …?", "Where are my keys? — They're on the table."],
  ], [
    "Say next to, not next: The bank is next to the park.",
    "Between needs two things: between A and B.",
  ]),
  "a1-time-prepositions": fg([
    ["at", "clock times, night, the weekend (UK)", "at 6 o'clock | at night | at the weekend"],
    ["on", "days and dates", "on Monday | on 5 May | on my birthday"],
    ["in", "months, years, seasons, parts of the day", "in June | in 2024 | in winter | in the morning"],
    ["No preposition", "with this / next / last / every", "next week | last Monday | every day"],
    ["Question", "What time …? / When …?", "What time does it start? — At eight."],
  ], [
    "Times → at; days → on; months/years → in.",
    "Say in the morning but at night.",
  ]),
  "a1-can-ability": fg([
    ["Positive", "subject + can + base verb", "I can swim. | She can speak French."],
    ["Negative", "subject + can't (cannot) + base verb", "He can't drive. | We can't come today."],
    ["Yes/no question", "Can + subject + base verb?", "Can you cook? | Can they hear me?"],
    ["Short answers", "Yes, subject + can. / No, subject + can't.", "Can she ski? — Yes, she can. / No, she can't."],
    ["Wh-question", "Wh-word + can + subject + base verb?", "What languages can you speak? | Where can I park?"],
  ], [
    "Can is the same for every subject: I can, he can, they can. No -s.",
    "After can, use the base verb without to: can swim (not can to swim, not can swims).",
    "Do not use do with can: Can you swim? (not Do you can swim?).",
  ], [
    ["Subject", "Positive", "Negative", "Question"],
    ["all subjects", "I / she / they can swim", "can't swim", "Can you swim?"],
  ]),
  "a1-imperatives": fg([
    ["Positive", "base verb + …", "Open the window. | Sit down, please."],
    ["Negative", "Don't + base verb", "Don't touch it. | Don't be late."],
    ["Polite", "please + imperative / imperative + please", "Please wait here. | Close the door, please."],
    ["With let's", "Let's + base verb (you and me)", "Let's go."],
  ], [
    "There is no subject: the subject you is understood.",
    "The form is the same for one person or many.",
    "For be: Be quiet. Don't be shy.",
  ]),
  "a1-continuous-now": fg([
    ["Positive", "subject + am/is/are + verb-ing", "I am reading. | She is cooking. | They are playing."],
    ["Negative", "subject + am not / isn't / aren't + verb-ing", "I'm not working. | He isn't listening."],
    ["Spelling: -e", "drop e + ing", "write → writing | make → making"],
    ["Spelling: double", "short verb, consonant-vowel-consonant → double", "sit → sitting | run → running | swim → swimming"],
    ["Time words", "now, right now, at the moment, Look!, Listen!", "Look! It's snowing."],
  ], [
    "I → am, he/she/it → is, you/we/they → are, then the -ing verb.",
    "Use it for actions happening now, around now, or temporary situations.",
    "State verbs (know, like, want) don't normally use -ing.",
  ], [
    ["Subject", "Positive", "Negative"],
    ["I", "I'm working", "I'm not working"],
    ["he / she / it", "she's working", "she isn't working"],
    ["you / we / they", "they're working", "they aren't working"],
  ]),
  "a1-continuous-questions": fg([
    ["Yes/no question", "Am / Is / Are + subject + verb-ing?", "Are you listening? | Is he sleeping?"],
    ["Short answers", "Yes, subject + am/is/are. / No, subject + 'm not / isn't / aren't.", "Is it raining? — Yes, it is. / No, it isn't."],
    ["Wh-question", "Wh-word + am/is/are + subject + verb-ing?", "What are you doing? | Where is she going?"],
    ["Negative", "subject + am not / isn't / aren't + verb-ing", "We aren't waiting."],
  ], [
    "Move am/is/are in front of the subject. Do not use do: What are you doing? (not What do you doing?).",
    "Short answers use be only, not the -ing verb: Yes, I am.",
  ]),
  "a1-object-pronouns": fg([
    ["After a verb", "verb + object pronoun", "I know him. | Call me later."],
    ["After a preposition", "preposition + object pronoun", "with us | for her | to them"],
    ["In questions", "… + object pronoun?", "Can you help me? | Do you like it?"],
  ], [
    "Subject pronouns come before the verb; object pronouns come after.",
    "You and it are the same in both positions.",
  ], [
    ["Subject", "Object"], ["I", "me"], ["you", "you"], ["he", "him"], ["she", "her"], ["it", "it"], ["we", "us"], ["they", "them"],
  ]),
  "a1-like-ing": fg([
    ["Positive", "like / love / enjoy / hate + verb-ing", "I like swimming. | She loves dancing."],
    ["Negative", "don't / doesn't like + verb-ing", "I don't like cooking. | He doesn't like flying."],
    ["Yes/no question", "Do / Does + subject + like + verb-ing?", "Do you like reading? | Does she like running?"],
    ["Short answers", "Yes, subject + do/does. / No, subject + don't/doesn't.", "Do you like singing? — Yes, I do."],
    ["Wh-question", "What do you like + verb-ing?", "What do you like doing at weekends?"],
  ], [
    "He/she/it: likes, loves, enjoys. After doesn't: like (no -s).",
    "Would like is different: I'd like to go = I want to go now.",
  ]),
  "a1-frequency": fg([
    ["Before the main verb", "subject + adverb + verb", "I always walk to work. | She never eats meat."],
    ["After be", "subject + be + adverb", "He is often late. | They are usually happy."],
    ["In negatives", "don't / doesn't + usually/often + verb", "I don't usually drink coffee."],
    ["In questions", "Do you + adverb + verb? / How often …?", "Do you often go out? | How often do you exercise?"],
  ], [
    "Order from most to least: always, usually, often, sometimes, rarely, never.",
    "Never is already negative: I never eat fish (not I don't never eat fish).",
    "Sometimes can also go at the start: Sometimes I walk.",
  ]),
  "a1-question-words": fg([
    ["Who / What", "person / thing", "Who is she? | What do you do?"],
    ["Where / When", "place / time", "Where do you live? | When is the party?"],
    ["How / How old / How many", "way / age / number", "How are you? | How old is he? | How many brothers have you got?"],
    ["With be", "Wh-word + is/are + subject?", "Where is the station?"],
    ["With other verbs", "Wh-word + do/does + subject + base verb?", "What time does the film start?"],
  ], [
    "With be: no do. With other verbs: add do or does.",
    "Why asks for a reason; answer with because.",
  ]),
  "a1-prices": fg([
    ["One thing", "How much is + singular?", "How much is this hat? — It's 15 euros."],
    ["Two or more", "How much are + plural?", "How much are these shoes? — They're 40 euros."],
    ["Asking to buy", "Can I have … , please?", "Can I have two tickets, please?"],
    ["Negative", "It isn't / They aren't + price", "It isn't expensive."],
  ], [
    "Price questions use How much, not How many.",
    "Answer singular with It's and plural with They're.",
  ]),
  "a1-some-any": fg([
    ["Positive", "some + plural / uncountable", "I've got some apples. | There's some milk."],
    ["Negative", "not … any + plural / uncountable", "We haven't got any bread. | There aren't any chairs."],
    ["Question", "any + plural / uncountable", "Have you got any money? | Are there any shops?"],
    ["Offers and requests", "some in questions", "Would you like some tea? | Can I have some water?"],
  ], [
    "Some: positive sentences. Any: negatives and most questions.",
    "Use some in a question when you offer or ask for something.",
  ]),
  "a1-and-but": fg([
    ["and", "adds a similar idea", "I like tea and coffee. | She's tall and she has long hair."],
    ["but", "shows a difference", "It's small but nice. | I like tea, but I don't like coffee."],
    ["or", "gives a choice (also in negatives and questions)", "Tea or coffee? | I don't eat meat or fish."],
  ], [
    "Use a comma before but when it joins two full sentences.",
    "Don't start every sentence with and.",
  ]),
  "a1-lets-suggestions": fg([
    ["Positive", "Let's + base verb", "Let's go to the cinema."],
    ["Negative", "Let's not + base verb", "Let's not take the bus."],
    ["Agree / disagree", "Good idea! / OK. / Sorry, I can't.", "Let's eat out. — Good idea!"],
    ["Question form", "Shall we …? / Why don't we …?", "Shall we dance?"],
  ], [
    "Let's = let us. It includes you and the listener.",
    "Use the base verb: Let's go (not Let's to go, not Let's going).",
  ]),
  "a1-was-were": fg([
    ["Positive", "I/he/she/it was · you/we/they were", "I was at home. | They were tired."],
    ["Negative", "wasn't / weren't", "She wasn't there. | We weren't late."],
    ["Yes/no question", "Was / Were + subject …?", "Was it good? | Were you at school?"],
    ["Short answers", "Yes, subject + was/were. / No, subject + wasn't/weren't.", "Were they happy? — Yes, they were. | Was he ill? — No, he wasn't."],
    ["Wh-question", "Wh-word + was/were + subject?", "Where were you yesterday? | How was the film?"],
  ], [
    "I, he, she, it: was. You, we, they: were.",
    "No did with was/were: Were you there? (not Did you were there?).",
  ], [
    ["Subject", "Positive", "Negative", "Question"],
    ["I / he / she / it", "was", "wasn't", "Was he…?"],
    ["you / we / they", "were", "weren't", "Were you…?"],
  ]),
  "a1-would-like": fg([
    ["+ noun", "subject + would like ('d like) + noun", "I'd like a coffee, please."],
    ["+ verb", "subject + would like + to + base verb", "She'd like to go home."],
    ["Negative", "wouldn't like + to …", "I wouldn't like to live there."],
    ["Question / offer", "Would you like + noun / to + verb?", "Would you like some tea? | Would you like to come?"],
    ["Short answers", "Yes, please. / No, thank you. / Yes, I would.", "Would you like a drink? — Yes, please."],
  ], [
    "Would like is the same for all subjects: I'd like, he'd like.",
    "Would like is more polite than want.",
  ]),
  "a1-adjectives-very": fg([
    ["Before a noun", "a/an + adjective + noun", "a big house | an old car"],
    ["After be", "be + adjective", "The house is big."],
    ["With very", "very + adjective", "It's very cold. | a very nice man"],
    ["Negative", "not very + adjective", "It isn't very expensive."],
    ["Question", "Is it + adjective? / How + adjective?", "Is it far? | How big is it?"],
  ], [
    "Adjectives never take -s: two big dogs (not bigs).",
    "The adjective comes before the noun: a red car (not a car red).",
  ]),
  "a1-final-s-es": fg([
    ["Most verbs", "verb + -s", "work → works | play → plays"],
    ["-sh, -ch, -ss, -x, -o", "verb + -es", "watch → watches | go → goes | fix → fixes"],
    ["Consonant + y", "y → ies", "study → studies | cry → cries"],
    ["Irregular", "have → has, do → does", "She has a car. | He does his homework."],
    ["Sounds", "/s/ after p,t,k,f · /z/ after voiced sounds · /ɪz/ after s,sh,ch,x,z", "works /s/ | plays /z/ | watches /ɪz/"],
  ], [
    "Only he, she, it (or one name) take -s in positive sentences.",
    "No -s after does or doesn't: Does he work? He doesn't work.",
  ]),
  "a1-short-answers": fg([
    ["be", "Yes, I am. / No, she isn't.", "Are you ready? — Yes, I am. | Is he here? — No, he isn't."],
    ["do / does", "Yes, I do. / No, he doesn't.", "Do you smoke? — No, I don't. | Does it work? — Yes, it does."],
    ["can", "Yes, they can. / No, I can't.", "Can you swim? — Yes, I can."],
    ["have got", "Yes, I have. / No, she hasn't.", "Have you got a car? — No, I haven't."],
    ["did (past)", "Yes, I did. / No, we didn't.", "Did you go? — Yes, I did."],
  ], [
    "Use the same helping verb as the question.",
    "Use a pronoun, not the name: Is Tom here? — Yes, he is.",
    "Positive short answers are not contracted: Yes, I am (not Yes, I'm).",
  ]),
  "a1-capital-letters": fg([
    ["Sentence start", "capital first word", "My name is Ana."],
    ["I", "always capital", "Tom and I are friends."],
    ["Names and places", "people, cities, countries", "Ali | London | Turkey"],
    ["Languages and nationalities", "capital", "English | Turkish | Japanese"],
    ["Days and months", "capital", "Monday | March"],
  ], [
    "Seasons are not capitalised: summer, winter.",
    "School subjects are lower case except languages: maths, English.",
  ]),
  "a1-word-order": fg([
    ["Statement", "subject + verb + object + place + time", "I play football in the park on Sundays."],
    ["Negative", "subject + don't/doesn't + verb + object", "She doesn't like coffee."],
    ["Question", "(Wh-word) + do/does/be + subject + verb …?", "Where do you work? | Are you OK?"],
    ["Adverbs of frequency", "before the main verb, after be", "I often go. | He is often late."],
  ], [
    "Do not put anything between the verb and its object: I like coffee very much (not I like very much coffee).",
    "Place usually comes before time.",
  ]),
  "a1-lists-and": fg([
    ["Two items", "A and B (no comma)", "tea and coffee"],
    ["Three or more", "A, B and C", "eggs, milk and bread"],
    ["Two sentences", "sentence, and sentence", "I cook, and my sister cleans."],
    ["Negative lists", "not A or B", "I don't eat meat or fish."],
  ], [
    "Put commas between items, and before the last item.",
    "In negatives, use or instead of and.",
  ]),
};
