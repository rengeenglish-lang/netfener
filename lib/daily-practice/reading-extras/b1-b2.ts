import { rx, type ReadingExtras } from "./helpers";

export const b1B2ReadingExtras: Record<string, ReadingExtras> = {
  "b1-read-coastal-route": rx("🚆🚌🌊", [
    ["🚌❌🗺️", "The direct coach was cancelled"],
    ["🚆🧍🚏", "A train, a crowded start and a hidden bus stop"],
    ["📵💵🗒️", "Download the timetable and carry some cash"],
  ], [
    "Have you ever had to change your travel plans at the last minute? What happened?",
    "Do you prefer the fastest route or the most interesting one?",
    "What practical advice would you give someone travelling without a car in your area?",
    "How much do you rely on your phone when you travel?",
  ]),
  "b1-read-repair-table": rx("🛠️☕🪑", [
    ["☕🪑🛠️", "A repair table in the café once a month"],
    ["🎒🪑📻", "A backpack, a chair and a radio"],
    ["📅👥🤝", "Book a place — volunteers work beside you"],
  ], [
    "What was the last thing you repaired, or tried to repair?",
    "Why do people throw things away instead of fixing them?",
    "Would you rather learn to repair something or pay someone else? Why?",
    "What skill could you teach at a community event?",
  ]),
  "b1-read-shared-guide": rx("💻📘👥", [
    ["🎓🍜🚌", "A guide to the questions official pages miss"],
    ["🧩👤💬", "Each section had one owner"],
    ["🔄🐞📬", "Never finished — readers report mistakes"],
  ], [
    "What information did you need most when you started a new school or job?",
    "What are the advantages of giving each person one clear responsibility?",
    "How do you handle disagreements in group projects?",
    "Which online guides or forums do you find most useful?",
  ]),
  "b1-read-photo-exhibition": rx("🪟📷🏘️", [
    ["🪟📷🏡", "Photos taken from inside people's homes"],
    ["👧🚌👵", "Many different voices and stories"],
    ["⏳🖼️🗺️", "Small, but worth a longer visit"],
  ], [
    "What can you see from your window, and how would you describe it?",
    "Why might ordinary views be more interesting than tourist photos?",
    "Do you prefer exhibitions about local life or famous art?",
    "If you took one photo of your town, what would it show?",
  ]),
  "b1-reading-phone-free-evenings": rx("📱📦🌙", [
    ["📦📱🕖", "Phones in a box from seven o'clock"],
    ["😬🤳☁️", "The first week was harder than expected"],
    ["💬⏰🎉", "Missed messages and a missed party"],
  ], [
    "Could you leave your phone in a box every evening? Why or why not?",
    "What would you do with the extra time?",
    "Is it rude not to answer messages until the next day?",
    "What rules about phones do families or friends have where you live?",
  ]),
  "b1-reading-train-delay-email": rx("🚆🚧📧", [
    ["🚆🛠️📅", "Engineering work on the line"],
    ["🚆➡️🚌➡️🚆", "Train, replacement bus, then train again"],
    ["📆🔁💶", "Travel another day or get a refund"],
  ], [
    "Have you ever had a journey changed or cancelled? How did you react?",
    "Which option in the email would you choose? Why?",
    "How should companies tell customers about problems?",
    "Do you prefer trains, buses or planes for long journeys?",
  ]),
  "b1-reading-language-exchange": rx("🗣️🇪🇸☕", [
    ["📝✅☕😰", "Perfect in tests, panic in a café"],
    ["🤝🗣️🔁", "A partner who wants to learn your language"],
    ["📈🙂🗣️", "Still mistakes — but finally speaking"],
  ], [
    "Have you ever panicked when speaking a foreign language? What happened?",
    "Would you join a language exchange? What would you want to talk about?",
    "Why is grammar in tests different from real conversation?",
    "What helps you most to speak more confidently?",
  ]),
  "b1-reading-repair-cafe-review": rx("💡🔧🍰", [
    ["💡🔧🙋", "Volunteers help you fix your own things"],
    ["🪑🧵🚲🍰", "A friendly room with cake and tea"],
    ["⏰👥🔩", "Arrive early — some parts may be missing"],
  ], [
    "What object would you take to a Repair Café?",
    "Do you write online reviews? When?",
    "What makes a review helpful for you?",
    "Why might volunteers enjoy doing this?",
  ]),
  "b1-reading-team-update": rx("📘💻✉️", [
    ["📄➡️💻", "From a printed handbook to an online one"],
    ["⏰💶📝", "Hours, expenses and forms are done"],
    ["👋❓🆘", "Help needed with the welcome section"],
  ], [
    "What should a welcome guide for new employees include?",
    "Do you prefer printed or online information? Why?",
    "How do you like to receive updates at work or school?",
    "What was confusing on your first day somewhere new?",
  ]),
  "b1-reading-town-festival": rx("🎪🌾🎃", [
    ["👨‍🌾🌾1️⃣9️⃣3️⃣4️⃣", "Farmers started sharing their harvest in 1934"],
    ["🎶💃🌳", "Music, dancing and a move to the park"],
    ["🎃🏆🧺", "Old traditions return this year"],
  ], [
    "What festivals are celebrated in your town or country?",
    "Should festivals keep old traditions or change with the times?",
    "What would you enter in a pumpkin competition — or another contest?",
    "Do big events bring more benefits or problems to a town?",
  ]),
  "b2-read-hybrid-trial": rx("🏢🏠📊", [
    ["🏢🏠📅", "Two office days, three flexible days"],
    ["📅🤝🔒", "Predictability helped people plan"],
    ["🔁🧑‍🏫⚖️", "Continue, with better support and exceptions"],
  ], [
    "What would your ideal working or study week look like?",
    "What are the hidden costs of working from home?",
    "How should new employees be supported in a flexible system?",
    "Is it fair for some people to have more flexibility than others?",
  ]),
  "b2-read-searchable-archive": rx("🗞️🔍🗄️", [
    ["🗞️💻🔍", "Thirty years of news, searchable in seconds"],
    ["🔍❌📆", "No results is not the same as no coverage"],
    ["🧭🔀📚", "Search is one route through the evidence"],
  ], [
    "Have you ever trusted a search result that turned out to be incomplete?",
    "What can old local newspapers teach us that history books can't?",
    "How do you check whether information is complete?",
    "Should students still learn to use physical archives?",
  ]),
  "b2-read-street-pilot": rx("🚗🚫🚶", [
    ["🚗🚫🛍️", "Three months without private cars"],
    ["🚚📦🕗", "Deliveries need a practical answer"],
    ["📊❓✅", "What would count as success?"],
  ], [
    "Would you support a car-free main street in your town? Why?",
    "Who might lose out from this kind of change?",
    "How would you measure whether the trial worked?",
    "Why do people make confident predictions before the evidence exists?",
  ]),
  "b2-read-voices-museum": rx("🏭🎙️🖼️", [
    ["🏭🎧📷", "Factory history through workers' voices"],
    ["🍽️🎉😶", "Celebration and exclusion side by side"],
    ["🏗️🗳️📝", "Visitors decide what the building should become"],
  ], [
    "Should museums show disagreement rather than one clear story?",
    "Whose voices are missing from the history of your town?",
    "What should happen to empty factory buildings?",
    "Have you ever left feedback at an exhibition or event?",
  ]),
  "b2-reading-four-day-week-bakery": rx("🥖📅4️⃣", [
    ["🥖📅💶", "A four-day week without lower wages"],
    ["📉🔄📊", "Fewer people leaving — but a mixed picture"],
    ["🌅👩‍🍳⚖️", "Not everyone benefits equally"],
  ], [
    "Would you choose a four-day week if it meant longer days?",
    "Which jobs could not easily move to a four-day week?",
    "Why do headlines often make results sound simpler than they are?",
    "What matters more to you: free time, pay or stability?",
  ]),
  "b2-reading-noise-complaint-reply": rx("🏗️🔊✉️", [
    ["🙇✉️🏠", "An apology for noise and a late reply"],
    ["📒🕖⚠️", "Work started fifteen minutes too early"],
    ["🧱📅🔊", "An honest warning about the next stage"],
  ], [
    "Have you ever complained to a company? What happened?",
    "What makes an apology letter convincing?",
    "Is honesty about future problems better than a promise that can't be kept?",
    "How should neighbours deal with noisy building work?",
  ]),
  "b2-reading-online-reviews-trust": rx("⭐🔍🤔", [
    ["⭐🏨🍽️", "We check reviews before almost everything"],
    ["💸⭐🎭", "Fake and manipulated reviews"],
    ["🧠🔍📊", "Read reviews as evidence, not a verdict"],
  ], [
    "Do you trust online reviews? Which ones?",
    "Have you ever been misled by reviews?",
    "What signs suggest a review might be fake?",
    "Should platforms be punished for fake reviews?",
  ]),
  "b2-reading-museum-volunteer-guide": rx("🏛️🧭🗣️", [
    ["👑🔥🏛️", "Expecting stories of kings and fires"],
    ["🧑‍🤝‍🧑❓⚖️", "Visitors arrive with different expectations"],
    ["⚓👴💬", "Visitors want to keep talking"],
  ], [
    "How should museums present painful parts of history?",
    "Would you like to work as a guide? What would you find difficult?",
    "Do you prefer guided tours or exploring alone?",
    "Has a conversation with a stranger ever changed how you saw history?",
  ]),
  "b2-reading-cycle-lane-consultation": rx("🚲🛣️🏛️", [
    ["🚉🚲🎓", "A protected route from the station to the campus"],
    ["🅰️🅱️🚗", "Two options — one removes parking"],
    ["🏪♿🗣️", "Businesses and disabled residents raise concerns"],
  ], [
    "Is your town safe for cyclists? Why or why not?",
    "Which option would you vote for? Why?",
    "How should councils balance different groups' needs?",
    "Have you ever taken part in a public consultation?",
  ]),
  "b2-reading-data-app-privacy": rx("⌚❤️🔐", [
    ["📍❤️😴⚖️", "Apps collect location, heart rate and sleep"],
    ["📜🧑‍⚖️😵", "Long policies that few people read"],
    ["⚙️🚫📍", "Practical steps to protect your data"],
  ], [
    "What personal data are you happy to share with apps?",
    "Do you read privacy policies? Why or why not?",
    "Should health data have stronger protection than other data?",
    "Is it worth giving up some privacy for useful features?",
  ]),
};
