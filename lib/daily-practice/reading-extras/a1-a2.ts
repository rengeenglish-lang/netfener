import { rx, type ReadingExtras } from "./helpers";

export const a1A2ReadingExtras: Record<string, ReadingExtras> = {
  "a1-reading-library-notice": rx("📚🏛️☕", [
    ["📚🕙", "Book morning on Saturday at ten"],
    ["👜📖🪑", "Take two books and sit by the window"],
    ["🙋‍♀️💚🚲", "Ask Nila — she has a green name card"],
  ], [
    "Do you go to a library? Why or why not?",
    "What kind of books do you like?",
    "Where do you like to read: at home, in a café or in a park?",
    "Is free tea or a café a good idea in a library? Why?",
  ]),
  "a1-reading-guest-message": rx("🏠🔑📝", [
    ["🛏️💙🧺", "Your room: blue blanket, clean towels"],
    ["🥛🟡☕🍎", "Milk, the yellow cup and apples"],
    ["🕐🍽️📱", "Lunch at two — call if you need help"],
  ], [
    "Do you stay with friends when you travel?",
    "What do you need in a guest room?",
    "Do you like to write notes or send messages?",
    "What do you do when a friend visits your home?",
  ]),
  "a1-reading-cafe-menu": rx("☀️🥪🍲", [
    ["🧀🥪🍅🥗", "Sandwiches with a small salad"],
    ["☕🧃💧", "Tea, coffee, juice — water is free"],
    ["💳🔢🌳", "Order, pay, take a number, sit outside"],
  ], [
    "What do you usually eat for lunch?",
    "Which food on this menu do you want? Why?",
    "Do you like to eat inside or outside?",
    "How much is a sandwich in your town?",
  ]),
  "a1-reading-class-instructions": rx("🎨✏️📓", [
    ["🕕⬆️🪪", "Wednesday at six, upstairs, with a name card"],
    ["✏️📓📄👥", "Bring a pencil and a notebook; work with a partner"],
    ["🖼️🧼🙌", "Leave your picture and wash your hands"],
  ], [
    "Do you like drawing or painting?",
    "What new class do you want to try?",
    "Do you like to work alone or with a partner?",
    "What do you bring to a class?",
  ]),
  "a1-reading-new-neighbour": rx("🏢4️⃣👋", [
    ["👩‍⚕️🇵🇹🏥", "Sara: a nurse from Portugal"],
    ["🧑‍🎓🎸🕓", "Her brother Leo plays guitar from four to six"],
    ["🎉🫖🧃", "A party on Sunday at five — please come!"],
  ], [
    "Do you know your neighbours?",
    "What do you say to a new neighbour?",
    "Is music from a neighbour a problem for you?",
    "Do you want to go to Sara's party? Why?",
  ]),
  "a1-reading-bus-timetable": rx("🚌7️⃣🏖️", [
    ["🏙️🛒🏛️🏖️", "Town centre to the beach in thirty minutes"],
    ["🕖🔁🕙", "Every twenty minutes from seven to ten"],
    ["🎟️🪙🏪", "Two euros — bring coins"],
  ], [
    "How do you go to work or school?",
    "Do you like buses? Why or why not?",
    "Where do you go at the weekend?",
    "Is public transport cheap in your town?",
  ]),
  "a1-reading-weekend-email": rx("🏔️🏨📧", [
    ["🏨🪟🏔️", "A small old hotel with a big window"],
    ["🍳☕🥾", "Breakfast at eight, then a long walk"],
    ["😋💶❓", "Forty euros a night — come next month?"],
  ], [
    "Do you like the mountains or the beach?",
    "What do you like to eat for breakfast on holiday?",
    "Do you like walking? How long can you walk?",
    "Where do you want to go next month?",
  ]),
  "a1-reading-supermarket-job": rx("🛒🍎💼", [
    ["🍎🥕🧹🗣️", "Fruit, customers and English"],
    ["📅🕗🕑🥪", "Thursday to Saturday, eight to two, free lunch"],
    ["🤝👨‍💼📄", "Talk to Mr Ali, the manager"],
  ], [
    "Do you want this job? Why or why not?",
    "What jobs do young people do in your town?",
    "Do you like to work in a team?",
    "What languages do you speak at work?",
  ]),
  "a1-reading-school-timetable": rx("🏫📅🇬🇧", [
    ["👩‍🏫🕡📆", "A1 Blue with Ms Kim — Mon, Wed, Fri"],
    ["🚪💻☕", "Room 12, the computer room and a break"],
    ["📘✏️📓", "Bring your book, notebook and pen"],
  ], [
    "When do you study English?",
    "Do you like evening classes?",
    "What do you bring to class?",
    "Do you like using computers in class?",
  ]),
  "a1-reading-postcard-city": rx("🇮🇹🏛️💌", [
    ["🏛️☀️🏨", "Rome is beautiful, old and sunny"],
    ["⛲📸🍕", "Walking, photos and pizza every day"],
    ["🖼️🛍️🎁", "A museum, shopping and a present for you"],
  ], [
    "Do you want to visit Rome? Why?",
    "What do you like to do on holiday?",
    "Do you send postcards or photos to friends?",
    "Do you like books or T-shirts as a present?",
  ]),
  "a2-reading-pool-notice": rx("🏊🔧📋", [
    ["🏊🚫🔧", "The main pool is closed for repairs"],
    ["📅↔️💶", "Move your lesson or get your money back"],
    ["🌳🏊🪪", "Use the West Park pool for free"],
  ], [
    "How often do you do sport? Which sports?",
    "Have you ever learned to swim? How?",
    "What would you do if your gym closed for a week?",
    "Do you prefer indoor or outdoor pools? Why?",
  ]),
  "a2-reading-moving-messages": rx("📦🚚🏠", [
    ["🚚🕘🛗", "The van is booked for Saturday morning"],
    ["🧑‍🔧🛋️🧰", "Alex helps until twelve and brings blankets"],
    ["📦✅🍕", "Enough boxes — the new flat is close"],
  ], [
    "Have you ever moved house? Was it difficult?",
    "How do you ask friends for help?",
    "What is the hardest thing to move?",
    "Do you prefer a big group chat or private messages for planning?",
  ]),
  "a2-reading-two-classes": rx("📸🏺🗓️", [
    ["📸☕🕙", "Saturday: photography, ten to one"],
    ["🏺👐🕚", "Sunday: pottery, eleven to two"],
    ["🔟👥💻", "Ten people maximum — book by Thursday"],
  ], [
    "Which workshop would you choose? Why?",
    "Have you ever made something with your hands?",
    "Do you take photos with your phone? Of what?",
    "What new hobby would you like to try?",
  ]),
  "a2-reading-salad-instructions": rx("🥗🫘🍋", [
    ["🫘🥒🍅🧅", "Beans, vegetables and a lemon sauce"],
    ["🔪🥣🥄", "Wash, chop and mix"],
    ["🧀🥣❄️", "Cheese in a separate bowl"],
  ], [
    "Can you cook? What is your best dish?",
    "Do you know people who don't eat some foods?",
    "What do you cook for a group of friends?",
    "Do you like to follow recipes or invent your own?",
  ]),
  "a2-reading-lost-phone": rx("🚕📱😟", [
    ["🌧️🚕😴", "A tired, rainy ride home"],
    ["👜❌📱😰", "No phone in my bag!"],
    ["🧑‍✈️📱🎁", "Marco brought it back"],
  ], [
    "Have you ever lost something important? What happened?",
    "What would you do if you found a phone?",
    "What is most important on your phone?",
    "How do you say thank you to a stranger who helps you?",
  ]),
  "a2-reading-gym-rules": rx("🏋️📄👟", [
    ["👨‍🏫🏋️⏱️", "Book a free forty-minute introduction"],
    ["🧺👟🚫🥾", "Bring a towel and clean shoes"],
    ["🌆👥🌅", "Busy evenings, quiet mornings"],
  ], [
    "Do you go to a gym? Why or why not?",
    "Which rule is the most important? Why?",
    "When do you prefer to exercise?",
    "Is it better to exercise alone or with a trainer?",
  ]),
  "a2-reading-recipe-pancakes": rx("🥞🍳☀️", [
    ["🌾🥚🥛🧈", "Flour, egg, milk and butter"],
    ["🥣🍴", "Mix slowly until smooth"],
    ["🍳🔄🥞", "Cook, turn and keep warm"],
  ], [
    "What do you eat on a slow Sunday morning?",
    "Have you ever made pancakes? How did they go?",
    "Sweet or salty breakfast — which do you prefer?",
    "Who cooks in your family?",
  ]),
  "a2-reading-flat-advert": rx("🏠🛏️🔑", [
    ["👥🏠🚶", "Three friendly flatmates near the university"],
    ["🛏️🪟🛁", "A big room, a shared bathroom"],
    ["🍝🧹🤫", "Cooking together and quiet weekdays"],
  ], [
    "Would you like to live with flatmates? Why?",
    "What is important in a shared flat?",
    "Which is better: a big room or your own bathroom?",
    "What house rules would you have?",
  ]),
  "a2-reading-volunteer-day": rx("🏞️🧹♻️", [
    ["🏞️👥🗑️", "Last year forty people collected sixty bags"],
    ["🌉🕘🥾", "Meet at the old bridge at nine"],
    ["🍲🍞☕", "Free soup and bread after twelve"],
  ], [
    "Have you ever volunteered? What did you do?",
    "Is there a place in your town that needs cleaning?",
    "Why do people leave rubbish outside?",
    "What would make you join an event like this?",
  ]),
  "a2-reading-doctor-message": rx("🏥🩺📅", [
    ["👨‍⚕️📅🕙", "Dr Evans on Tuesday at 10.15"],
    ["😷💧💊", "Drink water, rest and get cough medicine"],
    ["🪪📋☎️", "Bring your card — call if you can't come"],
  ], [
    "What do you do when you have a cold?",
    "Is it easy to see a doctor where you live?",
    "Do you prefer phone calls or messages from services?",
    "What home remedies do people use in your country?",
  ]),
};
