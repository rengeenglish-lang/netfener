import "server-only";
import { a1b2Content } from "./a1-b2-content";
import { c1c2Content } from "./c1-c2-content";
import { moreStories } from "./stories-more";

export type PracticeLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export type PracticeQuestion = {
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
};

export type PracticeVocabulary = {
  word: string;
  meaning: string;
  example: string;
  /**
   * Kelime Motoru words also carry a part-of-speech code (see POS_LABELS) and, for Turkish-language
   * cards only, the Turkish meaning, the example in Turkish and a usage tip (in Turkish).
   * `meaning` is always English.
   */
  pos?: string;
  meaningTr?: string;
  translation?: string;
  tip?: string;
};

export type PracticeLevelContent = {
  paragraphs: string[];
  vocabulary: PracticeVocabulary[];
  questions: PracticeQuestion[];
  sentences: string[];
};

export type PracticeLesson = {
  id: string;
  title: string;
  topic: string;
  description: string;
  levels: Record<PracticeLevel, PracticeLevelContent>;
};

const q = (prompt: string, options: string[], answer: number, explanation: string): PracticeQuestion => ({ prompt, options, answer, explanation });
const v = (word: string, meaning: string, example: string): PracticeVocabulary => ({ word, meaning, example });

/** Original Netfener lessons, curated into a daily rotation. */
const baseLessons: Array<Omit<PracticeLesson, "levels"> & { levels: Record<"A2" | "B1", PracticeLevelContent> }> = [
  {
    id: "the-blue-shopping-bag",
    title: "The Blue Shopping Bag",
    topic: "Community",
    description: "A small mix-up at the market becomes a chance to meet a neighbour.",
    levels: {
      A2: {
        paragraphs: [
          "On Saturday morning, Mina went to the market. She bought tomatoes, bread, and some cheese. At the last stall, she put her blue shopping bag on a chair. An older man put a blue bag beside it. Mina paid for her cheese and picked up a bag. Then she walked home.",
          "In her kitchen, Mina opened the bag. There were three books and a small green plant inside. This was not her shopping! A name and an address were written in one of the books. The address was on her street. She decided to take the bag there.",
          "Mr Deniz opened the door with a smile. He was holding Mina's tomatoes. They laughed and exchanged their bags. He invited her in for tea. Before she left, he gave her the little plant. Now Mina waters it every morning and sometimes has tea with her new neighbour.",
        ],
        vocabulary: [
          v("stall", "A table or small shop where people sell things, often at a market.", "We bought fresh fruit at a market stall."),
          v("beside", "Next to someone or something.", "My bag is beside the chair."),
          v("address", "The details that tell you where someone lives.", "Please write your address on the form."),
          v("exchanged", "Gave something and received another thing in return.", "The two friends exchanged books."),
          v("neighbour", "A person who lives near you.", "Our neighbour has a friendly dog."),
        ],
        questions: [
          q("When did Mina go to the market?", ["Friday evening", "Saturday morning", "Sunday afternoon", "Monday morning"], 1, "The story begins on Saturday morning."),
          q("What did Mina put on a chair?", ["Her coat", "A green plant", "Her blue shopping bag", "A book"], 2, "She put her blue shopping bag on a chair at the last stall."),
          q("Why did Mina take the wrong bag?", ["Both bags were blue", "She wanted some books", "The man gave it to her", "Her bag was broken"], 0, "The man put another blue bag beside hers, and she picked up the wrong one."),
          q("What was inside the man's bag?", ["Tomatoes and bread", "Cheese and flowers", "A coat and a phone", "Books and a plant"], 3, "Mina found three books and a small green plant."),
          q("How did Mina find the owner?", ["She called the market", "She found an address in a book", "She asked a bus driver", "She saw him in her kitchen"], 1, "A name and an address were written in one of the books."),
          q("What does 'beside' mean?", ["Under", "Far from", "Next to", "Inside"], 2, "Beside means next to someone or something."),
          q("What does 'exchanged their bags' mean?", ["They gave each other the correct bag", "They bought new bags", "They left both bags outside", "They washed their bags"], 0, "Each person returned the bag that belonged to the other person."),
          q("Choose the correct past form: 'Mina ___ home.'", ["walk", "walking", "walks", "walked"], 3, "Walked is the past simple of the regular verb walk."),
          q("Choose the correct phrase: 'There ___ three books inside.'", ["was", "were", "is", "be"], 1, "Use were with a plural noun such as three books in the past."),
          q("What changed for Mina after the mistake?", ["She stopped shopping", "She moved to another street", "She made a new friend", "She opened a bookshop"], 2, "She now sometimes has tea with her new neighbour."),
        ],
        sentences: ["She bought tomatoes, bread, and some cheese.", "This was not her shopping!", "The address was on her street.", "He invited her in for tea.", "Before she left, he gave her the little plant."],
      },
      B1: {
        paragraphs: [
          "Mina usually hurried through the Saturday market, buying whatever she needed before the crowds arrived. That morning, she stopped at a cheese stall and left her blue shopping bag on a chair. An older customer placed an almost identical bag beside it. Distracted by a conversation with the seller, Mina picked up his bag instead of her own.",
          "She did not notice the mistake until she reached her kitchen. Instead of tomatoes, bread, and cheese, she discovered three books and a small green plant. Fortunately, someone had written a name and an address inside one of the books. To her surprise, the address was only a few doors away. She had lived on the street for two years without meeting its owner.",
          "When Mr Deniz opened his door, he was already holding her bag. They both began to laugh. He explained that the books were for a reading group, then invited her in for tea. By the time Mina left, they had arranged to visit the next market together. He insisted that she keep the plant as a reminder of their unusual introduction. A simple mistake had made her street feel a little more like home.",
        ],
        vocabulary: [
          v("identical", "Exactly the same, or looking exactly the same.", "The twins wore identical jackets."),
          v("distracted", "Unable to give something your full attention.", "I was distracted by a loud conversation."),
          v("fortunately", "Used to introduce something lucky or helpful.", "Fortunately, I had saved a copy of the file."),
          v("arranged", "Made plans for something to happen.", "We arranged to meet outside the station."),
          v("reminder", "Something that helps you remember a person or event.", "The photo is a reminder of our holiday."),
        ],
        questions: [
          q("Why did Mina usually visit the market early?", ["To avoid the crowds", "To join a reading group", "To meet Mr Deniz", "To sell plants"], 0, "She tried to finish shopping before the crowds arrived."),
          q("What contributed to Mina taking the wrong bag?", ["The seller moved her bag", "Her own bag was missing", "She was distracted by a conversation", "Mr Deniz asked her to take it"], 2, "She was talking to the seller and picked up an almost identical bag."),
          q("When did Mina realise there had been a mistake?", ["At the cheese stall", "When she reached her kitchen", "During the reading group", "The following morning"], 1, "She did not notice until she reached her kitchen."),
          q("What surprised Mina about the address?", ["It was outside the city", "It was her old address", "It belonged to the seller", "It was very close to her home"], 3, "The address was only a few doors away."),
          q("What were Mr Deniz's books for?", ["A reading group", "A school exam", "A market stall", "Mina's birthday"], 0, "Mr Deniz explained that the books were for a reading group."),
          q("What does 'almost identical' suggest about the bags?", ["They were completely different", "They looked very similar", "They were both empty", "They belonged to Mina"], 1, "Identical means exactly the same; almost identical means very similar."),
          q("Why did Mr Deniz give Mina the plant?", ["He could not water it", "She had paid for it", "As a reminder of their meeting", "To replace the missing cheese"], 2, "He wanted her to keep it as a reminder of their unusual introduction."),
          q("Complete: 'She ___ on the street for two years before she met him.'", ["lives", "is living", "has live", "had lived"], 3, "The past perfect, had lived, describes the period before another event in the past."),
          q("Which phrase can replace 'instead of her own'?", ["Rather than her own bag", "As well as her own bag", "Because of her own bag", "Next to her own home"], 0, "Instead of indicates that one thing replaces another."),
          q("What is the main idea of the ending?", ["Shopping is always stressful", "Mina should move house", "An accident helped create a connection", "Neighbours should use identical bags"], 2, "The mix-up led to friendship and made Mina feel more at home."),
        ],
        sentences: ["She did not notice the mistake until she reached her kitchen.", "To her surprise, the address was only a few doors away.", "They both began to laugh.", "By the time Mina left, they had arranged to visit the next market together.", "A simple mistake had made her street feel a little more like home."],
      },
    },
  },
  {
    id: "a-different-platform",
    title: "A Different Platform",
    topic: "Travel",
    description: "A station announcement changes Leo's journey and his plans for the afternoon.",
    levels: {
      A2: {
        paragraphs: [
          "Leo was going to visit his sister in another town. He arrived at the station early and bought a return ticket. His train was leaving from platform two at eleven o'clock. He sat on a bench and took out his headphones. Then he heard an announcement. The train was now leaving from platform five.",
          "Leo looked around. He did not know the station well. A woman in a yellow jacket was checking the information board. He asked her how to get to platform five. She showed him the footbridge and offered to walk with him. She was taking the same train.",
          "They reached the platform with five minutes to spare. On the train, the woman told Leo about a free photography exhibition near his sister's house. Leo sent his sister a message about it. She loved the idea. That afternoon, they looked at beautiful pictures together. Leo was glad he had asked for help.",
        ],
        vocabulary: [
          v("return ticket", "A ticket for travelling to a place and back again.", "I bought a return ticket to Bristol."),
          v("platform", "The area beside a railway track where passengers wait for a train.", "Our train leaves from platform three."),
          v("announcement", "Information spoken publicly to a group of people.", "We listened to the announcement at the station."),
          v("footbridge", "A bridge that people walk across.", "Use the footbridge to cross the road."),
          v("exhibition", "An event where pictures or other objects are shown to the public.", "The museum has a photography exhibition."),
        ],
        questions: [
          q("Who was Leo going to visit?", ["His teacher", "His sister", "His neighbour", "His manager"], 1, "Leo was travelling to see his sister in another town."),
          q("What kind of ticket did Leo buy?", ["A bus ticket", "A one-way ticket", "A return ticket", "An exhibition ticket"], 2, "He bought a return ticket for the journey there and back."),
          q("Which platform did the train finally leave from?", ["Platform five", "Platform two", "Platform one", "Platform eleven"], 0, "The announcement changed the departure platform from two to five."),
          q("What was the woman wearing?", ["A green coat", "A blue dress", "A red hat", "A yellow jacket"], 3, "The woman was wearing a yellow jacket."),
          q("How did they reach the other platform?", ["By taxi", "Across a footbridge", "Through a shop", "On a bus"], 1, "The woman showed Leo the footbridge and walked with him."),
          q("What does a 'return ticket' let you do?", ["Travel only in the morning", "Visit an exhibition", "Travel there and back", "Use every train for a year"], 2, "A return ticket covers an outward journey and the journey back."),
          q("How much time was left when they reached the platform?", ["Five minutes", "Eleven minutes", "Two hours", "No time at all"], 0, "They arrived with five minutes to spare."),
          q("Choose the correct past form: 'Leo ___ his sister a message.'", ["send", "sending", "sends", "sent"], 3, "Sent is the irregular past simple of send."),
          q("Complete: 'She was taking ___ same train.'", ["a", "the", "an", "some"], 1, "We use the in the expression the same."),
          q("What did Leo and his sister do that afternoon?", ["They bought headphones", "They missed a train", "They visited an exhibition", "They painted the station"], 2, "They went to the photography exhibition and looked at the pictures."),
        ],
        sentences: ["He arrived at the station early and bought a return ticket.", "The train was now leaving from platform five.", "He asked her how to get to platform five.", "She was taking the same train.", "Leo was glad he had asked for help."],
      },
      B1: {
        paragraphs: [
          "Leo had planned every part of his visit to his sister: an early train, lunch at her favourite café, and a quiet afternoon at her flat. After buying a return ticket, he settled on a bench beside platform two. He was about to put on his headphones when an announcement interrupted his thoughts. His eleven o'clock train would now depart from platform five.",
          "Although he had plenty of time, Leo felt uncertain. He had never used this station before, and the signs pointed in several directions. A woman in a yellow jacket noticed him studying the information board. When he asked for directions, she explained that he needed to cross the footbridge. Since she was catching the same train, she offered to show him the way.",
          "They reached the platform five minutes before departure and continued chatting on board. The woman mentioned a free photography exhibition close to his sister's flat. Leo sent his sister the details, and they decided to change their afternoon plans. The photographs sparked a long conversation about places they hoped to visit. On his journey home, Leo reflected that asking a simple question had led to an experience he could never have planned.",
        ],
        vocabulary: [
          v("depart", "To leave a place, especially at the start of a journey.", "The coach will depart at half past nine."),
          v("uncertain", "Not sure about something or about what to do.", "I felt uncertain about which door to use."),
          v("directions", "Instructions explaining how to get somewhere.", "We asked a local person for directions."),
          v("sparked", "Caused something to begin or develop.", "The film sparked an interesting discussion."),
          v("reflected", "Thought carefully about something that happened.", "She reflected on what she had learned."),
        ],
        questions: [
          q("What had Leo originally planned for the afternoon?", ["A photography lesson", "A quiet time at his sister's flat", "A return trip to the station", "A walk with a stranger"], 1, "His original plan included a quiet afternoon at his sister's flat."),
          q("What interrupted Leo before he put on his headphones?", ["A message from his sister", "A café worker", "A platform-change announcement", "A broken ticket machine"], 2, "An announcement said that his train would leave from platform five."),
          q("Why was Leo uncertain about the route?", ["The station was unfamiliar to him", "He had lost his ticket", "The footbridge was closed", "His train was already late"], 0, "He had never used the station, and the signs pointed in several directions."),
          q("Why did the woman walk with Leo?", ["She worked at the station", "She knew his sister", "She wanted to sell him a ticket", "She was catching the same train"], 3, "She offered to show him the way because she was taking the same train."),
          q("How did their afternoon plans change?", ["They cancelled lunch and went home", "They went to a photography exhibition", "They visited the woman's flat", "They left town immediately"], 1, "Leo and his sister chose to visit the exhibition the woman mentioned."),
          q("What does 'the photographs sparked a long conversation' mean?", ["The pictures were damaged", "They talked while taking photos", "The pictures caused a conversation to begin", "The pictures were too difficult to discuss"], 2, "Sparked means caused something to begin."),
          q("Which word is closest in meaning to 'depart'?", ["Leave", "Arrive", "Wait", "Return"], 0, "Depart means leave, especially when beginning a journey."),
          q("Complete: 'He was about to ___ on his headphones.'", ["putting", "puts", "putted", "put"], 3, "Be about to is followed by the base form of the verb."),
          q("What does 'Although he had plenty of time' introduce?", ["A reason for missing the train", "A contrast with feeling uncertain", "A future travel plan", "An instruction from the woman"], 1, "Although introduces a contrast: he was not late, but he still felt uncertain."),
          q("What did Leo learn from the journey?", ["Detailed plans always fail", "He should avoid unfamiliar stations", "Asking for help can lead to unexpected opportunities", "He should stop visiting his sister"], 2, "A simple request for directions led to a conversation and a memorable exhibition visit."),
        ],
        sentences: ["His eleven o'clock train would now depart from platform five.", "Although he had plenty of time, Leo felt uncertain.", "He had never used this station before, and the signs pointed in several directions.", "The woman mentioned a free photography exhibition close to his sister's flat.", "The photographs sparked a long conversation about places they hoped to visit."],
      },
    },
  },
  {
    id: "soup-for-three",
    title: "Soup for Three",
    topic: "Food & friendship",
    description: "An empty fridge inspires a simple meal and an unexpected dinner guest.",
    levels: {
      A2: {
        paragraphs: [
          "Nora wanted to cook dinner for her friend Ali. She opened the fridge, but there was not much food. She found two carrots, an onion, and half a bag of spinach. There were also some lentils in the cupboard. She did not have time to go shopping. She decided to make soup.",
          "First, she washed and chopped the vegetables. Then she put them in a large pot with the lentils and some water. While the soup was cooking, Ali arrived with a loaf of bread. He tasted the soup and added a little lemon juice. It was delicious.",
          "Just then, their neighbour knocked on the door. His kitchen tap was broken, and he could not cook. Nora invited him to join them. There was enough soup for everyone. They ate, talked, and shared the bread. Nora wrote down the recipe afterwards. She called it 'Soup for Three'.",
        ],
        vocabulary: [
          v("lentils", "Small dried seeds that people cook and eat.", "Red lentils cook quickly in soup."),
          v("cupboard", "A piece of furniture with doors and shelves for storing things.", "The plates are in the cupboard."),
          v("chopped", "Cut food into small pieces.", "She chopped an onion for the sauce."),
          v("loaf", "A whole piece of bread that can be cut into slices.", "He bought a fresh loaf of bread."),
          v("recipe", "Instructions for preparing a particular dish.", "This recipe needs two eggs."),
        ],
        questions: [
          q("Who did Nora originally invite to dinner?", ["Her brother", "Her neighbour", "Her friend Ali", "Her teacher"], 2, "Nora wanted to cook for her friend Ali."),
          q("What did she find in the cupboard?", ["Lentils", "Carrots", "Spinach", "Lemon juice"], 0, "There were some lentils in the cupboard."),
          q("Why did Nora decide to make soup?", ["Ali asked for it", "She had no pot", "The neighbour brought it", "She could use the food she already had"], 3, "She used her vegetables and lentils because she had no time to shop."),
          q("What did Ali bring?", ["Some cheese", "A loaf of bread", "A bag of spinach", "A new tap"], 1, "Ali arrived with a loaf of bread."),
          q("What did Ali add to the soup?", ["Milk", "Sugar", "Lemon juice", "Coffee"], 2, "Ali tasted the soup and added a little lemon juice."),
          q("Why could the neighbour not cook?", ["His kitchen tap was broken", "He had lost his recipe", "He had no vegetables", "He arrived too late"], 0, "The neighbour said his kitchen tap was broken."),
          q("What does 'chopped' mean in the story?", ["Washed very slowly", "Cooked in water", "Put in a cupboard", "Cut into small pieces"], 3, "Chopped means cut food into small pieces."),
          q("Complete: 'There ___ enough soup for everyone.'", ["were", "was", "are", "be"], 1, "Soup is an uncountable noun, so we use was in the past."),
          q("Which word completes the order? 'First, wash the vegetables. ___, chop them.'", ["Yesterday", "Never", "Then", "Already"], 2, "Then introduces the next action in a sequence."),
          q("Why did Nora name the recipe 'Soup for Three'?", ["Three people shared the meal", "It took three hours", "It had only three ingredients", "She made it three times"], 0, "Nora, Ali, and their neighbour ate the soup together."),
        ],
        sentences: ["She decided to make soup.", "First, she washed and chopped the vegetables.", "Ali arrived with a loaf of bread.", "Nora invited him to join them.", "There was enough soup for everyone."],
      },
      B1: {
        paragraphs: [
          "Nora had promised to cook dinner for her friend Ali, but a busy afternoon had left her without time to shop. When she opened the fridge, the choices were limited: two carrots, an onion, and half a bag of spinach. There were some lentils in the cupboard, so she decided to turn the leftover vegetables into soup rather than order a takeaway.",
          "She washed and chopped the vegetables, then added them to a large pot with the lentils and water. As the soup simmered, the kitchen began to smell inviting. Ali arrived carrying a fresh loaf of bread. After tasting a spoonful, he suggested adding lemon juice. The small change made the flavours brighter, and Nora was delighted with the result.",
          "A knock at the door interrupted their preparations. Their neighbour explained that his kitchen tap had broken and he was wondering where to eat. Nora immediately invited him to stay. By sharing the bread and soup, they had more than enough for three. After dinner, Nora wrote down what she had used, including Ali's suggestion. She named the recipe 'Soup for Three' to remember an evening that had started with an almost empty fridge and ended with a full table.",
        ],
        vocabulary: [
          v("leftover", "Remaining after the rest has been used or eaten.", "We used leftover rice to make lunch."),
          v("takeaway", "A meal bought from a restaurant to eat somewhere else.", "They ordered a takeaway after work."),
          v("simmered", "Cooked gently in liquid just below boiling.", "The sauce simmered for twenty minutes."),
          v("inviting", "Attractive and making you want to enter or try something.", "The warm kitchen looked inviting."),
          v("delighted", "Very pleased or happy.", "She was delighted with the finished cake."),
        ],
        questions: [
          q("Why had Nora not bought more food?", ["The shops were closed", "Ali had cancelled dinner", "She had been busy all afternoon", "She had already ordered food"], 2, "A busy afternoon had left her without time to shop."),
          q("What did Nora choose instead of ordering a takeaway?", ["Making soup from ingredients at home", "Eating at her neighbour's house", "Buying a large loaf", "Waiting until the next day"], 0, "She used lentils and leftover vegetables to make soup."),
          q("What did Ali suggest?", ["Adding more spinach", "Cooking the soup longer", "Ordering a takeaway", "Adding lemon juice"], 3, "Ali suggested lemon juice after tasting the soup."),
          q("Why did the neighbour come to the door?", ["He wanted the recipe", "He was looking for somewhere to eat", "He was delivering vegetables", "He needed to borrow a book"], 1, "His kitchen tap had broken, and he was wondering where to eat."),
          q("What does 'leftover vegetables' mean?", ["Vegetables growing outside", "Vegetables Ali had bought", "Vegetables remaining from earlier", "Vegetables that cannot be eaten"], 2, "Leftover means remaining after other food has been used."),
          q("How does food cook when it 'simmers'?", ["Gently in hot liquid", "Quickly in a cold pan", "Over a strong flame without water", "Inside a fridge"], 0, "Simmer means cook gently in liquid just below boiling."),
          q("How did Nora feel about Ali's suggestion?", ["Worried", "Disappointed", "Uninterested", "Very pleased"], 3, "She was delighted with the result."),
          q("Complete: 'Ali suggested ___ lemon juice.'", ["add", "adding", "to adding", "added"], 1, "Suggest is followed by an -ing form when proposing an action."),
          q("Complete: 'She had promised to cook, ___ she had not had time to shop.'", ["because", "so", "but", "unless"], 2, "But connects two contrasting facts."),
          q("What does the final sentence emphasise?", ["Simple ingredients became a shared, welcoming meal", "Nora needed a bigger fridge", "The neighbour repaired the tap at dinner", "The recipe was difficult to follow"], 0, "An almost empty fridge contrasts with the full table and the company Nora enjoyed."),
        ],
        sentences: ["As the soup simmered, the kitchen began to smell inviting.", "Ali arrived carrying a fresh loaf of bread.", "After tasting a spoonful, he suggested adding lemon juice.", "Nora immediately invited him to stay.", "By sharing the bread and soup, they had more than enough for three."],
      },
    },
  },
  {
    id: "the-five-minute-fix",
    title: "The Five-Minute Fix",
    topic: "Work & problem-solving",
    description: "A nervous first presentation takes an unexpected turn when the screen goes dark.",
    levels: {
      A2: {
        paragraphs: [
          "It was Sam's first week at a new job. On Thursday, he had to give a short presentation about a new project. He practised at home and made six slides. He felt nervous, but he knew his ideas were good. Before the meeting, he checked his laptop and put his notes on the table.",
          "When everyone sat down, the big screen went dark. Sam tried the button, but nothing happened. His manager asked him to wait. A colleague went to find a different cable. Sam looked at the people in the room and took a deep breath.",
          "He decided to start without the slides. He drew a simple picture on the whiteboard and explained his idea. People asked questions and joined the discussion. Five minutes later, the screen worked again. Sam only used one slide at the end. After the meeting, his manager thanked him for making the idea so clear.",
        ],
        vocabulary: [
          v("presentation", "A talk that gives information to a group of people.", "I gave a short presentation to my team."),
          v("slides", "Individual pages of information shown on a screen during a talk.", "Her presentation has five slides."),
          v("colleague", "A person you work with.", "My colleague helped me with the report."),
          v("cable", "A wire used to connect electrical equipment.", "Connect the screen with this cable."),
          v("discussion", "A conversation in which people share ideas about a subject.", "We had a useful discussion about the plan."),
        ],
        questions: [
          q("When did Sam give the presentation?", ["Monday", "Tuesday", "Wednesday", "Thursday"], 3, "The presentation was on Thursday in his first week."),
          q("How many slides did Sam prepare?", ["One", "Six", "Five", "Ten"], 1, "Sam made six slides before the meeting."),
          q("What went wrong at the meeting?", ["Sam lost his notes", "Nobody arrived", "The big screen went dark", "The manager left"], 2, "The screen stopped working when everyone sat down."),
          q("What did a colleague go to find?", ["A different cable", "A new table", "Sam's notebook", "A glass of water"], 0, "A colleague went to find a different cable for the screen."),
          q("How did Sam explain his idea without slides?", ["He sent an email", "He played a video", "He asked everyone to leave", "He drew on the whiteboard"], 3, "He drew a simple picture on the whiteboard and explained it."),
          q("Who is a 'colleague'?", ["A person who lives next door", "A person you work with", "A person who sells tickets", "A person in your family"], 1, "A colleague is someone you work with."),
          q("How many slides did Sam actually use?", ["All six", "Five", "One", "None"], 2, "He used only one slide at the end."),
          q("Choose the correct past form: 'Sam ___ a picture.'", ["drew", "draw", "drawed", "drawing"], 0, "Drew is the irregular past simple of draw."),
          q("Complete: 'He felt nervous, ___ his ideas were good.'", ["because", "or", "if", "but"], 3, "But connects contrasting ideas: nervous feelings and confidence in his ideas."),
          q("Why did Sam's manager thank him?", ["He repaired the screen", "He explained the idea clearly", "He bought a new laptop", "He ended the meeting early"], 1, "The manager thanked him for making the idea so clear."),
        ],
        sentences: ["It was Sam's first week at a new job.", "He practised at home and made six slides.", "He decided to start without the slides.", "People asked questions and joined the discussion.", "Sam only used one slide at the end."],
      },
      B1: {
        paragraphs: [
          "During his first week at a new company, Sam was asked to present an idea for a project. He spent Wednesday evening preparing six slides and rehearsing what he wanted to say. Although he felt nervous about speaking to unfamiliar colleagues, he was confident that the idea would be useful. Before Thursday's meeting, he checked his laptop carefully and arranged his notes on the table.",
          "Just as he was about to begin, the main screen went dark. His manager suggested waiting while a colleague searched for a replacement cable. For a moment, Sam considered postponing the talk. Then he realised that everyone was already there and that he did not need a screen to explain a simple idea.",
          "He took a deep breath, walked to the whiteboard, and drew a rough diagram. Without a list of bullet points to read, he spoke more naturally. His colleagues began asking questions, and the presentation turned into a lively discussion. When the screen came back on five minutes later, Sam barely noticed. He showed a single slide at the end to summarise the next steps. Afterwards, his manager praised the clarity of his explanation. Sam left feeling more confident about both his idea and his place in the team.",
        ],
        vocabulary: [
          v("rehearsing", "Practising something before performing or presenting it.", "She spent an hour rehearsing her speech."),
          v("replacement", "Something used instead of another thing that is missing or broken.", "We ordered a replacement part for the printer."),
          v("postponing", "Arranging for an event to happen later than planned.", "They are postponing the meeting until Friday."),
          v("diagram", "A simple drawing that explains how something works or is organised.", "The diagram shows the main steps."),
          v("clarity", "The quality of being easy to understand.", "The teacher explained the rule with great clarity."),
        ],
        questions: [
          q("What did Sam do on Wednesday evening?", ["Repaired the screen", "Met his new manager", "Attended the meeting", "Prepared and rehearsed his presentation"], 3, "He prepared six slides and rehearsed what he wanted to say."),
          q("What was Sam confident about before the talk?", ["Knowing all his colleagues", "The usefulness of his idea", "The screen never failing", "Finishing in five minutes"], 1, "He was nervous about speaking but confident that his idea would be useful."),
          q("What did his manager first suggest after the screen failed?", ["Cancelling the project", "Reading all six slides aloud", "Waiting for a replacement cable", "Going to another company"], 2, "The manager suggested waiting while a colleague found another cable."),
          q("Why did Sam decide to continue?", ["Everyone was there and the idea could be explained simply", "He had already repaired the equipment", "His manager refused to wait", "He had no slides prepared"], 0, "He realised he could explain the idea without a screen to the people already present."),
          q("How did the equipment problem affect the presentation?", ["Nobody understood the project", "It became a written test", "It prevented questions", "It encouraged a more natural discussion"], 3, "Sam spoke more naturally, and his colleagues joined a lively discussion."),
          q("What does 'postponing the talk' mean?", ["Making the talk shorter", "Moving the talk to a later time", "Giving the talk without notes", "Repeating the talk immediately"], 1, "Postpone means arrange for something to happen later than planned."),
          q("What did the final slide do?", ["Introduce every colleague", "Explain the cable problem", "Summarise the next steps", "Display all six diagrams"], 2, "He used one slide at the end to summarise what should happen next."),
          q("Complete: 'Without bullet points to read, he spoke more ___. ' ", ["naturally", "natural", "nature", "naturalness"], 0, "The adverb naturally describes how he spoke."),
          q("Complete: 'He considered ___ the talk.'", ["postpone", "to postpone", "postponed", "postponing"], 3, "Consider is followed by an -ing form when discussing a possible action."),
          q("What changed for Sam by the end?", ["He wanted to leave the company", "He felt more confident in the team", "He decided never to prepare slides", "He stopped believing in his idea"], 1, "Sam left feeling more confident about his idea and his place in the team."),
        ],
        sentences: ["He took a deep breath, walked to the whiteboard, and drew a rough diagram.", "Without a list of bullet points to read, he spoke more naturally.", "His colleagues began asking questions, and the presentation turned into a lively discussion.", "He showed a single slide at the end to summarise the next steps.", "Afterwards, his manager praised the clarity of his explanation."],
      },
    },
  },
  {
    id: "the-balcony-garden",
    title: "The Balcony Garden",
    topic: "Nature & new habits",
    description: "Two small pots help Elif discover a quieter way to start the day.",
    levels: {
      A2: {
        paragraphs: [
          "Elif lived in a small flat with a sunny balcony. She used the balcony to dry her clothes, but she wanted to make it nicer. One Sunday, she bought two pots and a packet of basil seeds. The shop assistant told her to use good soil and give the seeds a little water each day.",
          "At first, Elif checked the pots every hour. Nothing happened. After a week, she saw tiny green leaves. She was excited and sent a photo to her father. He had a garden and knew a lot about plants. He told her to be patient and not to give them too much water.",
          "A month later, the basil was big enough to use. Elif picked a few leaves for her lunch. Now she drinks her morning tea on the balcony and checks her plants. She still dries her clothes there, but the space feels different. Her little garden has become her favourite part of the flat.",
        ],
        vocabulary: [
          v("balcony", "A small outdoor area connected to a room above ground level.", "We can sit on the balcony in the sunshine."),
          v("seeds", "Small parts of plants that can grow into new plants.", "I planted some tomato seeds."),
          v("soil", "The earth in which plants grow.", "The soil in this pot is dry."),
          v("tiny", "Very small.", "A tiny bird landed on the wall."),
          v("patient", "Able to wait calmly without becoming annoyed.", "Be patient; the cake needs more time."),
        ],
        questions: [
          q("What was Elif's balcony like?", ["Sunny", "Dark", "Underground", "Very cold all year"], 0, "Her flat had a sunny balcony."),
          q("What did Elif buy?", ["A large tree", "A new chair", "A washing machine", "Two pots and basil seeds"], 3, "She bought two pots and a packet of basil seeds."),
          q("What did the shop assistant recommend?", ["No water", "Good soil and a little water each day", "Keeping the pots in a cupboard", "Picking the leaves immediately"], 1, "The assistant told her to use good soil and water the seeds a little each day."),
          q("When did Elif first see green leaves?", ["After an hour", "After a month", "After a week", "After a year"], 2, "Tiny green leaves appeared after a week."),
          q("Who gave Elif advice about the plants?", ["Her father", "Her landlord", "Her doctor", "Her colleague"], 0, "Her father had a garden and knew a lot about plants."),
          q("What does 'tiny' mean?", ["Very old", "Very loud", "Very expensive", "Very small"], 3, "Tiny means very small."),
          q("What did her father tell her not to do?", ["Take photos", "Give the plants too much water", "Sit on the balcony", "Use basil in her lunch"], 1, "He advised her to be patient and avoid giving them too much water."),
          q("Complete: 'She bought a packet ___ basil seeds.'", ["at", "in", "of", "from"], 2, "A packet of is the correct expression for the contents of a packet."),
          q("Choose the correct sentence.", ["She drinks tea every morning.", "She drink tea every morning.", "She drinking tea every morning.", "She to drink tea every morning."], 0, "Use drinks with she in the present simple for a regular habit."),
          q("What has become Elif's favourite part of her flat?", ["The cupboard", "The bathroom", "The kitchen table", "Her little garden"], 3, "The final sentence says her little garden is her favourite part of the flat."),
        ],
        sentences: ["Elif lived in a small flat with a sunny balcony.", "Nothing happened.", "After a week, she saw tiny green leaves.", "Elif picked a few leaves for her lunch.", "Her little garden has become her favourite part of the flat."],
      },
      B1: {
        paragraphs: [
          "For months, Elif had thought of her sunny balcony as little more than a place to dry clothes. She liked the idea of growing food, but assumed she needed a proper garden. One Sunday, a shop assistant explained that basil could grow perfectly well in a pot. Elif went home with two pots, some soil, and a packet of seeds.",
          "She followed the instructions carefully, then checked the pots far too often. After several days with no visible change, she began to wonder whether she had done something wrong. When tiny green leaves finally appeared a week after planting, she proudly sent a photograph to her father. An experienced gardener, he reminded her that plants needed patience as much as water. He also warned her that too much water could damage the roots.",
          "Within a month, she was picking fresh leaves to add to her lunch. More surprisingly, the plants had changed her morning routine. Instead of looking at her phone over breakfast, she took her tea outside and spent a few quiet minutes checking the soil. The balcony still had to hold the washing, but now it offered something more. Elif had discovered that a garden did not need to be large to make a difference.",
        ],
        vocabulary: [
          v("assumed", "Accepted something as true without checking it.", "I assumed the shop was open on Sunday."),
          v("visible", "Able to be seen.", "There was no visible damage to the bicycle."),
          v("patience", "The ability to wait calmly for something.", "Learning a new skill takes patience."),
          v("roots", "The parts of a plant under the soil that take in water.", "The roots need space to grow."),
          v("routine", "The usual order in which you regularly do things.", "Walking to work is part of my daily routine."),
        ],
        questions: [
          q("What had stopped Elif from growing food before?", ["She thought she needed a proper garden", "Her balcony had no sunshine", "She disliked fresh herbs", "The shop had no seeds"], 0, "She assumed that growing food required a proper garden."),
          q("What made her try growing basil?", ["Her father planted it for her", "She bought a larger flat", "Her phone reminded her", "A shop assistant explained it could grow in a pot"], 3, "The assistant explained that basil would grow perfectly well in a pot."),
          q("Why did she worry during the first few days?", ["The leaves were too large", "There was no visible change", "She had already used all the basil", "She had forgotten where the balcony was"], 1, "With no visible change, she wondered whether she had done something wrong."),
          q("What did her father warn her about?", ["Taking photographs", "Keeping basil outside", "Damaging the roots with too much water", "Picking any leaves after a month"], 2, "He warned that too much water could damage the roots."),
          q("How did her mornings change?", ["She spent quiet time with the plants instead of checking her phone", "She stopped eating breakfast", "She began shopping every morning", "She washed clothes before sunrise"], 0, "She took her tea outside and checked the soil instead of looking at her phone."),
          q("What does 'assumed' mean?", ["Proved through an experiment", "Asked for instructions", "Forgot completely", "Believed without checking"], 3, "Assume means accept something as true without verifying it."),
          q("Which is closest in meaning to 'routine'?", ["An unusual surprise", "A regular pattern of activities", "A gardening tool", "A difficult decision"], 1, "A routine is the usual way or order in which you regularly do things."),
          q("Complete: 'She wondered whether she ___ something wrong.'", ["does", "is doing", "had done", "will do"], 2, "Had done describes a possible earlier action before she began to wonder."),
          q("Complete: 'Instead of ___ at her phone, she went outside.'", ["looking", "look", "to look", "looked"], 0, "Instead of is followed by a noun or an -ing form."),
          q("What did Elif discover?", ["Balconies should only hold washing", "Growing plants always needs a large space", "Basil grows without care", "A small garden can improve daily life"], 3, "Her small balcony garden brought fresh food and a calmer routine."),
        ],
        sentences: ["Elif went home with two pots, some soil, and a packet of seeds.", "She followed the instructions carefully, then checked the pots far too often.", "He also warned her that too much water could damage the roots.", "Within a month, she was picking fresh leaves to add to her lunch.", "Elif had discovered that a garden did not need to be large to make a difference."],
      },
    },
  },
  {
    id: "a-second-life-for-a-bicycle",
    title: "A Second Life for a Bicycle",
    topic: "Practical skills",
    description: "A repair workshop gives Tom more than a working bicycle.",
    levels: {
      A2: {
        paragraphs: [
          "Tom's bicycle had a flat tyre. It stood in the hall for three weeks because he did not know how to repair it. One afternoon, he saw a poster at the library. A free repair workshop was taking place there on Saturday. People could bring small broken things and learn to fix them.",
          "Tom took his bicycle to the workshop. A volunteer called Rosa gave him a pump and showed him how to find the hole in the inner tube. They put the tube in a bowl of water and watched for bubbles. Tom found a small hole near the valve. Rosa helped him clean it and put on a patch.",
          "Soon, the tyre held air again. Tom rode home feeling proud. The next weekend, his young cousin arrived with another flat tyre. This time, Tom knew what to do. He found his tools and showed his cousin each step. Learning one small skill had already helped two people.",
        ],
        vocabulary: [
          v("flat tyre", "A tyre with too little air inside it.", "I could not ride home because I had a flat tyre."),
          v("workshop", "A practical session where people learn and practise a skill.", "We learned to make bread at a workshop."),
          v("volunteer", "Someone who chooses to help without being paid.", "A volunteer showed us around the library."),
          v("bubbles", "Small round pockets of air in a liquid.", "Bubbles rose to the surface of the water."),
          v("patch", "A small piece of material used to cover a hole.", "He put a patch over the hole in the tyre's inner tube."),
        ],
        questions: [
          q("Why had Tom not used his bicycle for three weeks?", ["He had sold it", "It was at school", "It had a flat tyre", "He had lost the key"], 2, "His bicycle had a flat tyre, and he did not know how to repair it."),
          q("Where did Tom see the workshop poster?", ["At a café", "At the library", "On a train", "At his cousin's house"], 1, "He saw the poster at the library."),
          q("When was the repair workshop?", ["Monday", "Wednesday", "Friday", "Saturday"], 3, "The free workshop was taking place on Saturday."),
          q("Who helped Tom repair his bicycle?", ["A volunteer called Rosa", "His cousin", "His manager", "A bus driver"], 0, "Rosa was the volunteer who showed him what to do."),
          q("How did they find the hole?", ["They painted the wheel", "They listened to a recording", "They looked for bubbles in water", "They read a label"], 2, "They put the inner tube in water and watched for bubbles."),
          q("What is a 'volunteer'?", ["A person who repairs only cars", "Someone who helps without being paid", "A person who buys a ticket", "Someone who lives alone"], 1, "A volunteer freely helps without payment."),
          q("What did Tom use to cover the hole?", ["A book", "A bowl", "A poster", "A patch"], 3, "Rosa helped him clean the hole and put on a patch."),
          q("Choose the correct past form: 'Tom ___ home.'", ["rode", "ride", "rided", "riding"], 0, "Rode is the irregular past simple of ride."),
          q("Complete: 'Rosa showed him how ___ the hole.'", ["finds", "found", "to find", "finding"], 2, "Use how to followed by a base verb when describing a skill or method."),
          q("What did Tom do the next weekend?", ["Bought a new bicycle", "Helped his cousin repair a flat tyre", "Threw away his tools", "Paid Rosa for the workshop"], 1, "Tom used his new skill to show his cousin how to repair another flat tyre."),
        ],
        sentences: ["Tom's bicycle had a flat tyre.", "Tom took his bicycle to the workshop.", "Soon, the tyre held air again.", "Tom rode home feeling proud.", "This time, Tom knew what to do."],
      },
      B1: {
        paragraphs: [
          "For three weeks, Tom had walked past the bicycle standing in his hall without doing anything about its flat tyre. He assumed repairing it would require expensive tools or specialist knowledge. Then a poster at the library caught his attention: a free Saturday workshop where volunteers helped people repair everyday objects. Instead of doing the work for visitors, the volunteers taught them how to do it themselves.",
          "Tom arrived with his bicycle and met Rosa, who handed him a pump and asked him to remove the inner tube. Together, they lowered it into a bowl of water. A stream of tiny bubbles revealed a hole near the valve. Rosa explained how to prepare the surface before applying a patch. She encouraged Tom to carry out each step while she checked his work.",
          "When the tyre finally held air, Tom felt a satisfaction he had not expected from such a small repair. He rode home rather than pushing the bicycle beside him. The following weekend, his cousin arrived with the same problem. Tom found his tools and patiently passed on what Rosa had taught him. The workshop had given him a useful skill, but it had also changed his first reaction to something broken: now he wondered whether he could fix it.",
        ],
        vocabulary: [
          v("specialist", "Having detailed knowledge or skill in a particular subject.", "The repair needed specialist equipment."),
          v("revealed", "Made something that was hidden become visible or known.", "The light revealed a crack in the glass."),
          v("applying", "Putting a substance or material onto a surface.", "Let the wood dry before applying paint."),
          v("satisfaction", "A pleased feeling after doing or achieving something.", "She felt satisfaction when she finished the difficult task."),
          v("passed on", "Shared knowledge or information with another person.", "My grandmother passed on her cooking skills to me."),
        ],
        questions: [
          q("What had stopped Tom from attempting the repair?", ["He disliked cycling", "His cousin had borrowed the bicycle", "He thought it needed costly tools or special knowledge", "The library was closed"], 2, "He assumed that repairing the tyre required expensive tools or specialist knowledge."),
          q("What was special about the workshop's approach?", ["Visitors had to pay for a repair", "Visitors learned to carry out the repairs themselves", "Only new bicycles were accepted", "Volunteers worked without speaking"], 1, "The volunteers taught visitors instead of simply doing the repairs for them."),
          q("What revealed the hole in the inner tube?", ["A bright light", "A loud noise", "A mark on the poster", "A stream of bubbles in water"], 3, "Air escaping through the hole produced tiny bubbles in the bowl of water."),
          q("How did Rosa support Tom?", ["She explained and checked while he did the work", "She repaired it while he waited outside", "She sold him a different bicycle", "She told him to leave the tyre flat"], 0, "Rosa encouraged him to carry out each step and checked his work."),
          q("What did Tom do with his new knowledge?", ["Kept it a secret", "Wrote a complaint", "Shared it with his cousin", "Used it to repair a train"], 2, "The next weekend he showed his cousin how to repair a flat tyre."),
          q("What does 'passed on' mean in this story?", ["Walked past without stopping", "Shared knowledge with someone else", "Refused to help", "Bought a new tool"], 1, "Tom passed on the skills Rosa had taught him."),
          q("Which word is closest in meaning to 'revealed'?", ["Covered", "Broke", "Removed", "Showed"], 3, "Reveal means make something visible or known."),
          q("Complete: 'Rosa encouraged Tom ___ each step.'", ["to carry out", "carrying out", "carried out", "carry out"], 0, "Encourage someone is followed by to and the base form of a verb."),
          q("Complete: 'He rode home rather than ___ the bicycle.'", ["pushes", "pushed", "pushing", "to pushing"], 2, "Pushing fits the activity contrasted with riding home."),
          q("How had Tom's attitude changed by the end?", ["He avoided learning practical skills", "He was more willing to try repairing things", "He thought every repair needed a professional", "He wanted to stop cycling"], 1, "Instead of assuming he could not repair something, he now considered trying."),
        ],
        sentences: ["Together, they lowered it into a bowl of water.", "A stream of tiny bubbles revealed a hole near the valve.", "She encouraged Tom to carry out each step while she checked his work.", "He rode home rather than pushing the bicycle beside him.", "Tom found his tools and patiently passed on what Rosa had taught him."],
      },
    },
  },
  {
    id: "the-rainy-day-picnic",
    title: "The Rainy-Day Picnic",
    topic: "Plans & everyday life",
    description: "When rain changes the forecast, Maya finds a new place for her picnic.",
    levels: {
      A2: {
        paragraphs: [
          "Maya planned a picnic for Sunday afternoon. She invited four friends to the park and made sandwiches in the morning. She packed apples, juice, and a red blanket. At twelve o'clock, she looked out of the window. Dark clouds covered the sky. A few minutes later, heavy rain began to fall.",
          "Her friends sent messages. Should they cancel the picnic? Maya looked around her living room. It was small, but there was space beside the sofa. She moved a table, spread the blanket on the floor, and put the food in the middle. Then she told everyone to come to her flat instead.",
          "Her friends arrived with wet shoes and big smiles. They sat on the blanket and listened to the rain against the windows. After lunch, they played a word game. Nobody missed the park very much. Before they left, they agreed to try another outdoor picnic next month. Maya kept the red blanket ready.",
        ],
        vocabulary: [
          v("picnic", "A meal eaten outdoors, often in a park or the countryside.", "We took sandwiches to the park for a picnic."),
          v("blanket", "A large piece of warm fabric used as a cover.", "We spread a blanket on the grass."),
          v("cancel", "Decide that a planned event will not happen.", "We had to cancel the trip because of the weather."),
          v("spread", "Opened something out so that it covers an area.", "She spread a cloth on the table."),
          v("instead", "In place of something else.", "It was cold, so we stayed inside instead."),
        ],
        questions: [
          q("When was Maya's picnic planned for?", ["Saturday morning", "Friday evening", "Monday afternoon", "Sunday afternoon"], 3, "She planned the picnic for Sunday afternoon."),
          q("How many friends did Maya invite?", ["Four", "Two", "Six", "Three"], 0, "Maya invited four friends."),
          q("What changed Maya's plans?", ["She forgot the sandwiches", "The park was closed", "Heavy rain began", "Her sofa broke"], 2, "Dark clouds appeared, and heavy rain began to fall."),
          q("Where did Maya put the blanket?", ["On her bed", "On the living-room floor", "Outside the window", "In the kitchen sink"], 1, "She spread the blanket on the floor beside the sofa."),
          q("What did the friends do after lunch?", ["Watched a film", "Went shopping", "Cleaned the park", "Played a word game"], 3, "They played a word game after lunch."),
          q("What does 'cancel' mean?", ["Decide a planned event will not happen", "Invite more people", "Prepare food early", "Move a table"], 0, "Cancel means decide that a planned event will not take place."),
          q("What does 'instead' mean in 'come to her flat instead'?", ["As quickly as possible", "At the same time", "In place of going to the park", "Without any food"], 2, "Instead shows that the flat replaced the park as the place to meet."),
          q("Complete: 'They listened ___ the rain.'", ["at", "to", "on", "for"], 1, "Listen is followed by to when naming the sound you hear."),
          q("Choose the correct past form: 'Her friends ___ with wet shoes.'", ["arrive", "arrives", "arriving", "arrived"], 3, "Arrived is the regular past simple of arrive."),
          q("What did the friends agree to do next month?", ["Try another outdoor picnic", "Buy a new sofa", "Cancel every picnic", "Move to another flat"], 0, "They agreed to try an outdoor picnic again the following month."),
        ],
        sentences: ["Maya planned a picnic for Sunday afternoon.", "Dark clouds covered the sky.", "Should they cancel the picnic?", "Then she told everyone to come to her flat instead.", "After lunch, they played a word game."],
      },
      B1: {
        paragraphs: [
          "Maya had been looking forward to Sunday's picnic all week. She invited four friends to the park and spent the morning preparing sandwiches, apples, and juice. A red blanket waited beside the door. At midday, however, the bright sky disappeared behind dark clouds. Within minutes, rain was falling so heavily that an afternoon outdoors seemed impossible.",
          "As messages arrived asking whether they should cancel, Maya considered an alternative. Her living room was small, but there would be enough space if she moved the coffee table. She spread the blanket beside the sofa, arranged the food in the middle, and sent everyone a new address. The picnic was still happening; it had simply moved indoors.",
          "Her friends arrived shaking rain from their coats and laughing at the unexpected arrangement. Soon they were eating sandwiches on the floor while the rain tapped against the windows. After lunch, a word game kept them talking long past the time they had expected to leave. Before going home, they agreed to attempt an outdoor picnic the following month. Maya realised that she had worried too much about creating a perfect afternoon. What mattered was making time for her friends, and the weather had not stopped her doing that.",
        ],
        vocabulary: [
          v("alternative", "Another choice or possible way of doing something.", "The train was cancelled, so we looked for an alternative."),
          v("arrangement", "The way things are organised or placed.", "The new seating arrangement made conversation easier."),
          v("indoors", "Inside a building.", "We stayed indoors during the storm."),
          v("attempt", "Try to do something.", "We will attempt the walk again in better weather."),
          v("mattered", "Was important or made a difference.", "Finishing together mattered more than winning."),
        ],
        questions: [
          q("What had Maya been looking forward to?", ["A new job", "A quiet day alone", "A visit to a museum", "A picnic with four friends"], 3, "She had been looking forward to Sunday's picnic with her friends."),
          q("Why did an afternoon outdoors seem impossible?", ["The rain was very heavy", "The park was too far away", "Her friends had no tickets", "The blanket was missing"], 0, "It began raining so heavily that they could not comfortably have the picnic outdoors."),
          q("How did Maya make room for the picnic?", ["She borrowed a larger flat", "She moved the sofa outside", "She moved the coffee table", "She removed the windows"], 2, "Moving the coffee table created enough space in her living room."),
          q("What did she send her friends?", ["A weather report", "A new address", "A shopping list", "A train ticket"], 1, "She sent everyone a new address so they could come to her flat."),
          q("What kept the friends together longer than expected?", ["A broken door", "A television programme", "A delayed bus", "A word game"], 3, "The word game kept them talking long past their expected departure time."),
          q("What does 'alternative' mean in the story?", ["Another possible plan", "An exact copy of the park", "A disappointing result", "An outdoor table"], 0, "An alternative is another option, here moving the picnic indoors."),
          q("What does 'attempt an outdoor picnic' mean?", ["Remember an old picnic", "Cancel a future picnic", "Try to have a picnic outdoors", "Invite strangers to lunch"], 2, "Attempt means try to do something."),
          q("Complete: 'There would be enough space if she ___ the table.'", ["moves", "moved", "will move", "moving"], 1, "Moved fits this conditional reported from a past point of view."),
          q("Complete: 'She had been looking forward to ___ her friends.'", ["see", "saw", "seen", "seeing"], 3, "Look forward to is followed by a noun or an -ing form."),
          q("What did Maya realise was most important?", ["Making time for her friends", "Having perfect weather", "Owning a bigger living room", "Leaving exactly on time"], 0, "She realised that time with her friends mattered more than a perfect plan."),
        ],
        sentences: ["Maya had been looking forward to Sunday's picnic all week.", "The picnic was still happening; it had simply moved indoors.", "Her friends arrived shaking rain from their coats and laughing at the unexpected arrangement.", "Before going home, they agreed to attempt an outdoor picnic the following month.", "Maya realised that she had worried too much about creating a perfect afternoon."],
      },
    },
  },
];

export const practiceLessons: PracticeLesson[] = [
  ...baseLessons.map((lesson) => ({
    ...lesson,
    levels: { ...lesson.levels, ...a1b2Content[lesson.id], ...c1c2Content[lesson.id] },
  })),
  ...moreStories,
];
