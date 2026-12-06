import type { Paper } from "./types";
import { colour, lines, listening, tick, write } from "./yle-listening-kit";

/** Pre A1 Starters Listening for tests 6–15. Original Netfener content following the real paper. */
export const STARTERS_LISTENING_6_15: Record<number, Paper> = {
  // ── Test 6 ──────────────────────────────────────────────
  6: listening("starters-6", [
    lines("park",
      [["👦", 10, 62, "🪁"], ["👧", 24, 74, "🐕"], ["👨", 38, 56, "🍌"], ["👵", 52, 68, "🌸"], ["👦", 66, 76, "⚽"], ["👩", 80, 58, "📖"], ["👧", 90, 80, "🚲"]],
      [
        ["Matt", 0, "Who's the boy with the kite?", "That's Matt. He loves flying his kite."],
        ["Eva", 6, "And the girl on the bike?", "Her name's Eva. She's my cousin."],
        ["Mark", 2, "Who's the man with the banana?", "That's Mark. He's eating his lunch."],
        ["Anna", 5, "Who's the woman with the book?", "That's Anna. She's reading a story about a fish."],
        ["Hugo", 4, "And the boy with the ball?", "That's Hugo. He's very good at football."],
      ],
      [["🌳", 60, 30, 3.4], ["🦆", 30, 88, 1.4]]),
    write(
      [["W", "Hello! What's your name?"], ["G", "I'm Sue. And this is my brother. His name's Hugo."], ["W", "How do you spell Hugo?"], ["G", "H, U, G, O.", 3],
        ["W", "And how old is Hugo?"], ["G", "He's seven.", 3], ["W", "What's the name of your street?"], ["G", "Park Street. P, A, R, K.", 3],
        ["W", "And what number is your house?"], ["G", "It's number fourteen.", 3], ["W", "How many birds have you got?"], ["G", "We've got three birds. They're blue!", 3]],
      [["👦", "What is Sue's brother's name?", ["hugo"]], ["🎂", "How old is he?", ["7", "seven"]], ["🛣️", "What is the name of their street? … Street", ["park", "park street"]],
        ["🏠", "What number is their house?", ["14", "fourteen"]], ["🐦", "How many birds have they got?", ["3", "three"]]]),
    tick([
      ["What is Tom eating?", "Are you eating an apple, Tom?", "No, it's a pear. I love pears!", ["🍎", "🍐", "🍌"], 1],
      ["Where is Tom's hat?", "Where's your hat, Tom? Is it on the table?", "No. Look! It's on the dog's head!", ["🐕", "🪑", "🛏️"], 0],
      ["What is Tom's favourite toy?", "Is your favourite toy your train?", "No, my robot. It can walk and talk.", ["🚂", "🧸", "🤖"], 2],
      ["Which animal has Tom got?", "Have you got a cat, Tom?", "No, but I've got a fish. It's orange.", ["🐈", "🐟", "🐢"], 1],
      ["What is Tom's mum doing?", "Is your mum in the garden?", "Yes, she's sitting under a tree and reading.", ["📖", "🍳", "🚗"], 0],
    ]),
    colour("garden", [["🌳", 18, 46, 5], ["🏠", 78, 36, 4]],
      [["🐈", 22, 80], ["🐈", 60, 74], ["⚽", 40, 88], ["🌸", 86, 82], ["🐦", 20, 26], ["🪁", 52, 16, 2], ["🦆", 70, 90]],
      [
        [1, "grey", "Can you see the two cats? Colour the cat next to the ball grey.", "OK. A grey cat."],
        [4, "yellow", "Now find the bird in the tree. Colour it yellow.", "The bird in the tree. Yellow. Good!"],
        [5, "red", "Look at the kite in the sky. Make it red, please.", "A red kite. I love kites!"],
        [3, "purple", "Can you see the flower next to the house? Colour it purple.", "Purple. That's a nice flower."],
        [6, "brown", "And the duck. Colour the duck brown.", "Brown? OK!"],
      ]),
  ]),

  // ── Test 7 ──────────────────────────────────────────────
  7: listening("starters-7", [
    lines("beach",
      [["👩", 10, 58, "⛱️"], ["👦", 22, 74, "🏐"], ["👴", 36, 60, "🐟"], ["👧", 48, 78, "🍦"], ["👨", 62, 56, "⛵"], ["👧", 76, 70, "🐚"], ["👦", 90, 80, "🦀"]],
      [
        ["Kim", 3, "Who's the girl with the ice cream?", "That's Kim. She's my friend from school."],
        ["Bill", 2, "And the old man with the fish?", "That's Bill. He's my grandpa."],
        ["Nick", 6, "Who's that boy? The boy with the crab?", "That's Nick. He likes the sea."],
        ["Pat", 0, "Who's the woman under the umbrella?", "Her name's Pat. She's sleeping."],
        ["Dan", 4, "And the man with the boat?", "That's Dan. He's got a red boat."],
      ],
      [["☀️", 86, 12, 2.4]]),
    write(
      [["M", "Hello. Is this your new classroom?"], ["G", "Yes! My name's Lucy."], ["M", "What's your teacher's name?"], ["G", "Miss Bell. B, E, double L.", 3],
        ["M", "How many children are in your class?"], ["G", "Nineteen.", 3], ["M", "And who's your friend?"], ["G", "That's Alex. A, L, E, X.", 3],
        ["M", "How old is Alex?"], ["G", "He's nine. I'm eight.", 3], ["M", "How many pens are in your bag?"], ["G", "Let me look. Six pens!", 3]],
      [["👩‍🏫", "What is Lucy's teacher's name? Miss …", ["bell", "miss bell"]], ["🏫", "How many children are in the class?", ["19", "nineteen"]],
        ["👦", "What is Lucy's friend's name?", ["alex"]], ["🎂", "How old is Alex?", ["9", "nine"]], ["🖊️", "How many pens are in Lucy's bag?", ["6", "six"]]],
      ),
    tick([
      ["What is Ann drinking?", "Do you want some water, Ann?", "No, thank you. I've got some milk.", ["💧", "🥛", "🧃"], 1],
      ["Where is Ann's ball?", "Where's your ball? Is it in the box?", "No, it's under the car.", ["📦", "🚗", "🛏️"], 1],
      ["What can Ann do?", "Can you swim, Ann?", "Not very well. But I can ride a horse!", ["🐴", "🏊", "🎸"], 0],
      ["Which is Ann's bag?", "Is this your bag, Ann? The one with the flowers?", "No, mine has got a cat on it.", ["🌸", "🐈", "🐶"], 1],
      ["What is Ann's brother doing?", "Where's your brother? Is he playing tennis?", "No, he's in the bath!", ["🎾", "🛏️", "🛁"], 2],
    ]),
    colour("classroom", [["🪑", 30, 74], ["🪑", 70, 74], ["🖼️", 50, 22, 3]],
      [["📕", 26, 60], ["📕", 66, 60], ["✏️", 14, 88], ["🎒", 86, 86, 1.8], ["🖍️", 48, 86], ["🕷️", 82, 20], ["🍎", 72, 92]],
      [
        [0, "green", "There are two books on the chairs. Colour the book on the left chair green.", "A green book. OK."],
        [2, "orange", "Can you see the pencil on the floor? Colour it orange.", "Orange. Yes!"],
        [5, "black", "Now find the spider on the wall. Colour the spider black.", "Ooh, a black spider. OK."],
        [3, "blue", "Look at the bag next to the chair. Make it blue.", "A blue bag. Good."],
        [6, "red", "And the apple under the chair. Colour it red.", "A red apple. Easy!"],
      ]),
  ]),

  // ── Test 8 ──────────────────────────────────────────────
  8: listening("starters-8", [
    lines("street",
      [["👨", 10, 60, "🚗"], ["👧", 22, 76, "🐈"], ["👩", 36, 58, "🛍️"], ["👦", 50, 74, "🛹"], ["👴", 64, 62, "🐕"], ["👧", 78, 78, "🎈"], ["👦", 90, 62, "🍎"]],
      [
        ["Tony", 3, "Who's the boy with the skateboard?", "That's Tony. He goes to my school."],
        ["Sue", 1, "And who's that girl? The girl with the cat?", "Her name's Sue. It's her new cat."],
        ["Mark", 0, "Who's the man next to the car?", "That's Mark. He's my dad's friend."],
        ["Grace", 5, "And the girl with the balloon?", "That's Grace. It's her birthday today!"],
        ["Ben", 6, "Who's the boy with the apple?", "That's Ben. He's eating his apple."],
      ],
      [["🏠", 30, 22, 3.6], ["🏪", 72, 22, 3.6]],
      ["B", "W"]),
    write(
      [["W", "Hello. What's your name?"], ["B", "My name's Dan."], ["W", "And what's your best friend's name?"], ["B", "Matt. M, A, double T.", 3],
        ["W", "How old are you, Dan?"], ["B", "I'm ten.", 3], ["W", "What's the name of your dog?"], ["B", "Spot. S, P, O, T.", 3],
        ["W", "How many brothers have you got?"], ["B", "Two brothers.", 3], ["W", "And how many goals can you score?"], ["B", "Ha! Yesterday I scored eleven!", 3]],
      [["👦", "What is Dan's best friend's name?", ["matt"]], ["🎂", "How old is Dan?", ["10", "ten"]], ["🐕", "What is the dog's name?", ["spot"]],
        ["👬", "How many brothers has Dan got?", ["2", "two"]], ["⚽", "How many goals did Dan score yesterday?", ["11", "eleven"]]]),
    tick([
      ["What is May's favourite fruit?", "Do you like bananas, May?", "Yes, but I love mangoes!", ["🍌", "🥭", "🍇"], 1],
      ["Where is May's dad?", "Where's your dad? In the garden?", "No, he's in the living room. He's watching TV.", ["🌳", "📺", "🛁"], 1],
      ["What's May drawing?", "What are you drawing, May? A house?", "No, it's a monkey. Look at its long tail!", ["🏠", "🐒", "🐘"], 1],
      ["How does May go to school?", "Do you go to school by bus?", "No, I walk with my mum.", ["🚌", "🚲", "🚶"], 2],
      ["What does May want for her birthday?", "What do you want for your birthday? A doll?", "No. I want a guitar!", ["🎸", "🪆", "⚽"], 0],
    ]),
    colour("street", [["🏠", 20, 30, 4.4], ["🏫", 76, 30, 4.4]],
      [["🚗", 22, 80, 2], ["🚗", 62, 84, 2], ["🚌", 44, 68, 2.4], ["🐕", 84, 82], ["🐦", 42, 14], ["🚲", 8, 70, 1.8], ["🎈", 90, 56]],
      [
        [1, "yellow", "Can you see the two cars? Colour the car next to the dog yellow.", "A yellow car. OK."],
        [2, "red", "Now the bus. Colour the bus red.", "A red bus. Like in London!"],
        [6, "pink", "Can you see the balloon? Make it pink.", "OK. Pink."],
        [4, "brown", "Now find the bird in the sky. Colour it brown.", "A brown bird. Good."],
        [5, "green", "And the bike next to the house. Colour the bike green.", "Green. I've done it!"],
      ]),
  ]),

  // ── Test 9 ──────────────────────────────────────────────
  9: listening("starters-9", [
    lines("farm",
      [["👨", 10, 60, "🐄"], ["👧", 24, 78, "🐥"], ["👦", 38, 64, "🐴"], ["👩", 52, 56, "🥚"], ["👧", 66, 76, "🐑"], ["👴", 80, 60, "🍅"], ["👦", 92, 80, "🐐"]],
      [
        ["Alex", 2, "Who's that boy with the horse?", "That's Alex. He's my brother."],
        ["Lucy", 4, "And the girl with the sheep?", "That's Lucy. She loves animals."],
        ["Bill", 5, "Who's the old man with the tomatoes?", "That's Bill. He's got a big garden."],
        ["Jill", 1, "Who's the girl with the baby chicken?", "That's Jill. She's holding it in her hands."],
        ["Pat", 3, "And who's the woman with the eggs?", "Her name's Pat. She's going to make a cake."],
      ],
      [["🏠", 70, 22, 3.8], ["🌳", 22, 28, 3.4]]),
    write(
      [["W", "Hi! Is this your farm?"], ["G", "Yes! It's my grandma's farm. Her name's Mrs Hall."], ["W", "How do you spell Hall?"], ["G", "H, A, double L.", 3],
        ["W", "How many cows are on the farm?"], ["G", "Seventeen.", 3], ["W", "What's the name of that horse?"], ["G", "That's Rose. R, O, S, E.", 3],
        ["W", "How old is Rose?"], ["G", "She's twelve.", 3], ["W", "And how many ducks are there?"], ["G", "Four ducks. They're on the water.", 3]],
      [["👵", "What is grandma's name? Mrs …", ["hall", "mrs hall"]], ["🐄", "How many cows are on the farm?", ["17", "seventeen"]], ["🐴", "What is the horse's name?", ["rose"]],
        ["🎂", "How old is the horse?", ["12", "twelve"]], ["🦆", "How many ducks are there?", ["4", "four"]]]),
    tick([
      ["Where is Nick?", "Where's Nick? In the kitchen?", "No, he's in the garden with the dog.", ["🌳", "🍳", "🛏️"], 0],
      ["What is Nick's sister eating?", "Is your sister eating chicken?", "No, she's eating fish and chips.", ["🍗", "🐟", "🥚"], 1],
      ["Which is Nick's T-shirt?", "Is this your T-shirt, Nick? The one with the car?", "No, my T-shirt has got a big star on it.", ["🚗", "⭐", "🐶"], 1],
      ["What's Nick's favourite game?", "Do you like tennis, Nick?", "It's OK. But my favourite game is basketball.", ["🎾", "🏓", "🏀"], 2],
      ["What is on Nick's bed?", "What's that on your bed? Is it a bag?", "No, it's my teddy bear.", ["🎒", "🧸", "📚"], 1],
    ]),
    colour("farm", [["🏠", 76, 30, 4.4], ["🌳", 16, 34, 4.4]],
      [["🐄", 30, 70, 2.2], ["🐄", 60, 74, 2.2], ["🐔", 44, 88], ["🐑", 84, 80, 1.8], ["🚜", 12, 76, 2.2], ["🐦", 18, 18], ["🐐", 70, 54]],
      [
        [0, "brown", "Can you see the two cows? Colour the cow next to the chicken brown.", "Brown. OK."],
        [4, "red", "Now look at the tractor. Colour the tractor red.", "A red tractor. Cool!"],
        [2, "yellow", "Find the chicken. Make it yellow.", "A yellow chicken. That's funny."],
        [5, "blue", "Can you see the bird in the tree? Colour it blue.", "A blue bird. OK."],
        [6, "grey", "And the goat. Colour the goat grey.", "Grey. Finished!"],
      ]),
  ]),

  // ── Test 10 ─────────────────────────────────────────────
  10: listening("starters-10", [
    lines("classroom",
      [["👩", 10, 54, "📚"], ["👦", 24, 74, "🖍️"], ["👧", 38, 66, "🎸"], ["👦", 52, 78, "💻"], ["👧", 66, 62, "🧩"], ["👦", 80, 76, "📏"], ["👨", 92, 56, "🧹"]],
      [
        ["Sam", 3, "Who's the boy with the computer?", "That's Sam. He's playing a game."],
        ["May", 2, "And the girl with the guitar?", "That's May. She can play really well!"],
        ["Tom", 5, "Who's the boy with the ruler?", "His name's Tom. He's drawing a line."],
        ["Kim", 0, "Who's that woman with the books?", "That's Kim. She's our English teacher."],
        ["Anna", 4, "And the girl with the puzzle?", "That's Anna. She's very clever."],
      ],
      [["🕐", 50, 14, 2]]),
    write(
      [["M", "Hello. Are you in the swimming class?"], ["G", "Yes. My name's Eva Long."], ["M", "How do you spell Long?"], ["G", "L, O, N, G.", 3],
        ["M", "How old are you, Eva?"], ["G", "I'm eleven.", 3], ["M", "And who's your friend?"], ["G", "That's Kim. K, I, M.", 3],
        ["M", "How many lessons do you have?"], ["G", "We have two lessons every week.", 3], ["M", "What number is on your swimming bag?"], ["G", "Number fifteen.", 3]],
      [["👧", "What is Eva's family name?", ["long"]], ["🎂", "How old is Eva?", ["11", "eleven"]], ["👭", "What is Eva's friend's name?", ["kim"]],
        ["🏊", "How many lessons a week?", ["2", "two"]], ["🎒", "What number is on Eva's bag?", ["15", "fifteen"]]]),
    tick([
      ["What does Ben have for breakfast?", "Do you have eggs for breakfast, Ben?", "No. I have bread and juice.", ["🥚", "🍞", "🥞"], 1],
      ["Where are Ben's shoes?", "Where are your shoes? Under the bed?", "No, they're next to the door.", ["🚪", "🛏️", "🪑"], 0],
      ["What is Ben's sister holding?", "Look at your sister. Has she got a phone?", "No, it's her camera.", ["📱", "📷", "📕"], 1],
      ["Which animal is Ben's favourite?", "Do you like lizards, Ben?", "No! I love crocodiles!", ["🦎", "🐊", "🐍"], 1],
      ["What is Ben doing now?", "What are you doing now, Ben? Reading?", "No, I'm painting a picture.", ["📖", "⚽", "🎨"], 2],
    ]),
    colour("kitchen", [["🪑", 30, 76], ["🍽️", 56, 62, 3.4]],
      [["🍎", 50, 56], ["🍎", 80, 86], ["🥛", 64, 58], ["🐈", 14, 86, 1.8], ["🍋", 40, 90], ["🧢", 30, 62], ["🐟", 88, 60]],
      [
        [1, "green", "Can you see the two apples? Colour the apple on the floor green.", "OK. A green apple."],
        [3, "orange", "Now find the cat. Colour it orange.", "An orange cat. Nice."],
        [5, "blue", "Look at the hat on the chair. Make it blue.", "A blue hat. OK."],
        [4, "yellow", "Can you see the lemon? Colour it yellow.", "Yellow. Of course!"],
        [6, "pink", "And the fish. Colour the fish pink.", "A pink fish? OK!"],
      ]),
  ]),

  // ── Test 11 ─────────────────────────────────────────────
  11: listening("starters-11", [
    lines("park",
      [["👧", 10, 72, "🍦"], ["👨", 24, 56, "🐕"], ["👦", 38, 76, "🪀"], ["👩", 52, 58, "🍎"], ["👦", 66, 74, "🛴"], ["👵", 80, 60, "🦆"], ["👧", 92, 78, "🐱"]],
      [
        ["Dan", 1, "Who's the man with the dog?", "That's Dan. He walks his dog every day."],
        ["Grace", 6, "And the girl with the cat?", "That's Grace. Her cat's name is Tiger."],
        ["Alex", 4, "Who's the boy with the scooter?", "That's Alex. He's my cousin."],
        ["Sue", 5, "Who's the old woman with the duck?", "That's Sue. She gives the ducks bread."],
        ["Lucy", 0, "And who's that girl with the ice cream?", "That's Lucy. It's a chocolate ice cream."],
      ],
      [["🌳", 50, 24, 3.6], ["⛲", 30, 30, 2.4]]),
    write(
      [["W", "Hello. What's your name?"], ["B", "I'm Ben. Ben White."], ["W", "How do you spell White?"], ["B", "W, H, I, T, E.", 3],
        ["W", "How old are you?"], ["B", "I'm eight.", 3], ["W", "What's your favourite toy?"], ["B", "My robot. His name's Zed. Z, E, D.", 3],
        ["W", "How many toys have you got?"], ["B", "Twenty! I've got twenty toys.", 3], ["W", "And how many people are in your family?"], ["B", "Five.", 3]],
      [["👦", "What is Ben's family name?", ["white"]], ["🎂", "How old is Ben?", ["8", "eight"]], ["🤖", "What is the robot's name?", ["zed"]],
        ["🧸", "How many toys has Ben got?", ["20", "twenty"]], ["👨‍👩‍👧‍👦", "How many people are in Ben's family?", ["5", "five"]]]),
    tick([
      ["What is Pat wearing?", "Are you wearing your new skirt, Pat?", "No, I'm wearing my new jeans.", ["👖", "👗", "🩳"], 0],
      ["Where is Pat's mum?", "Where's your mum? Is she at the shop?", "No, she's at home. She's in the garden.", ["🏪", "🌳", "🚗"], 1],
      ["Which animal is under the table?", "What's under the table? A dog?", "No, it's a mouse! Look!", ["🐕", "🐁", "🐈"], 1],
      ["What does Pat want to eat?", "Do you want some rice, Pat?", "No, thank you. Can I have some chips?", ["🍚", "🍝", "🍟"], 2],
      ["What is Pat's dad playing?", "Is your dad playing the guitar?", "No, he's playing the piano.", ["🎸", "🎹", "🥁"], 1],
    ]),
    colour("beach", [["⛱️", 24, 60, 4], ["🌴", 84, 40, 4]],
      [["🐚", 40, 86], ["🐚", 70, 88], ["🦀", 14, 86], ["⛵", 60, 40, 2.2], ["🐟", 40, 50], ["🧢", 24, 82], ["🪣", 88, 82, 1.8]],
      [
        [1, "pink", "There are two shells. Colour the shell next to the bucket pink.", "A pink shell. OK."],
        [2, "red", "Can you see the crab? Colour the crab red.", "A red crab. Yes!"],
        [3, "purple", "Now find the boat. Make the boat purple.", "Purple. OK."],
        [6, "yellow", "Look at the bucket under the tree. Colour it yellow.", "A yellow bucket. Good."],
        [5, "black", "And the hat under the umbrella. Colour it black.", "Black. Finished!"],
      ]),
  ]),

  // ── Test 12 ─────────────────────────────────────────────
  12: listening("starters-12", [
    lines("garden",
      [["👴", 10, 58, "🌻"], ["👧", 24, 76, "🐰"], ["👦", 38, 60, "🍉"], ["👩", 52, 74, "🧺"], ["👦", 66, 58, "🐢"], ["👧", 80, 76, "🦋"], ["👨", 92, 56, "🔨"]],
      [
        ["Nick", 4, "Who's that boy? The boy with the tortoise?", "That's Nick. His tortoise is very old."],
        ["Eva", 1, "Who's the girl with the rabbit?", "That's Eva. She loves her rabbit."],
        ["Tom", 0, "And the old man with the flower?", "That's Tom. He's my grandfather."],
        ["May", 5, "Who's the girl with the butterfly?", "That's May. She's looking at the butterfly."],
        ["Matt", 2, "And who's the boy with the watermelon?", "That's Matt. He's very hungry!"],
      ],
      [["🏠", 50, 22, 3.8]]),
    write(
      [["W", "Hello. What's your name?"], ["G", "My name's Ann. I've got a new pet."], ["W", "What's its name?"], ["G", "Lily. L, I, L, Y. She's a rabbit.", 3],
        ["W", "How old is Lily?"], ["G", "She's one.", 3], ["W", "And who's your best friend?"], ["G", "Pat. P, A, T. She lives next to me.", 3],
        ["W", "What number is Pat's house?"], ["G", "Thirteen.", 3], ["W", "How many carrots does Lily eat?"], ["G", "She eats four carrots every day!", 3]],
      [["🐰", "What is the rabbit's name?", ["lily"]], ["🎂", "How old is the rabbit?", ["1", "one"]], ["👭", "What is Ann's best friend's name?", ["pat"]],
        ["🏠", "What number is Pat's house?", ["13", "thirteen"]], ["🥕", "How many carrots does Lily eat every day?", ["4", "four"]]]),
    tick([
      ["What is Bill reading?", "What are you reading, Bill? A comic?", "No, it's a book about fish.", ["🦸", "🐟", "🦁"], 1],
      ["Where is Bill's cat?", "Where's your cat? Is it on the sofa?", "No, it's in the box.", ["📦", "🛋️", "🧺"], 0],
      ["Who is Bill playing with?", "Are you playing with your brother?", "No, with my friend Tony.", ["👦", "👨", "👧"], 0],
      ["What colour is Bill's bike?", "Is your new bike red?", "No, it's black.", ["🔴", "🔵", "⚫"], 2],
      ["What is Bill's mum making?", "What's your mum making? Is it a cake?", "No, she's making burgers.", ["🍰", "🍔", "🍕"], 1],
    ]),
    colour("room", [["🛏️", 22, 70, 5], ["🪟", 60, 22, 3], ["🪑", 76, 76]],
      [["🧸", 16, 62], ["🧸", 74, 66], ["📕", 50, 88], ["👟", 88, 90], ["🦆", 30, 60], ["⚽", 40, 84], ["🐟", 60, 20, 1.4]],
      [
        [1, "brown", "There are two bears. Colour the bear on the chair brown.", "A brown bear. OK."],
        [5, "orange", "Now find the ball under the bed. Make it orange.", "Orange. Good."],
        [3, "blue", "Can you see the shoe? Colour the shoe blue.", "A blue shoe."],
        [4, "green", "Now look at the duck on the bed. Colour it green.", "A green duck! Ha!"],
        [2, "red", "And the book on the floor. Colour it red.", "Red. I've done it."],
      ]),
  ]),

  // ── Test 13 ─────────────────────────────────────────────
  13: listening("starters-13", [
    lines("street",
      [["👩", 10, 56, "🍌"], ["👦", 22, 76, "🚲"], ["👴", 36, 58, "🧢"], ["👧", 50, 76, "🐕"], ["👨", 64, 58, "📱"], ["👧", 78, 74, "🍭"], ["👦", 92, 78, "🚂"]],
      [
        ["Hugo", 1, "Who's the boy on the bike?", "That's Hugo. He's going to the park."],
        ["Kim", 3, "And the girl with the dog?", "That's Kim. It's her grandma's dog."],
        ["Mark", 4, "Who's that man with the phone?", "That's Mark. He's talking to his friend."],
        ["Jill", 5, "Who's the girl with the lolly?", "That's Jill. She's my sister."],
        ["Bill", 2, "And the old man with the cap?", "His name's Bill. He works in the shop."],
      ],
      [["🏪", 30, 22, 3.6], ["🏠", 76, 22, 3.6]]),
    write(
      [["M", "Good morning! Are you in the football team?"], ["B", "Yes. I'm Tony."], ["M", "And what's your family name, Tony?"], ["B", "Fox. F, O, X.", 3],
        ["M", "How old are you?"], ["B", "I'm nine.", 3], ["M", "What number is on your T-shirt?"], ["B", "Number sixteen.", 3],
        ["M", "Who's your teacher?"], ["B", "Mr Day. D, A, Y.", 3], ["M", "How many children are in the team?"], ["B", "There are eleven children.", 3]],
      [["👦", "What is Tony's family name?", ["fox"]], ["🎂", "How old is Tony?", ["9", "nine"]], ["👕", "What number is on Tony's T-shirt?", ["16", "sixteen"]],
        ["👨‍🏫", "What is the teacher's name? Mr …", ["day", "mr day"]], ["⚽", "How many children are in the team?", ["11", "eleven"]]]),
    tick([
      ["What is Grace's favourite animal?", "Do you like giraffes, Grace?", "Yes, but my favourite animals are hippos!", ["🦒", "🦛", "🐻"], 1],
      ["Where is Grace's sister?", "Where's your sister? Is she at school?", "No, she's in her bedroom.", ["🏫", "🛏️", "🏊"], 1],
      ["What is Grace eating?", "What are you eating, Grace? Grapes?", "No, they're small tomatoes.", ["🍅", "🍇", "🍒"], 0],
      ["What is Grace's dad doing?", "Is your dad sleeping?", "No, he's swimming in the sea.", ["😴", "🏊", "🎣"], 1],
      ["What does Grace want?", "Do you want a new pen, Grace?", "No, I want a new bag.", ["🖊️", "📏", "🎒"], 2],
    ]),
    colour("park", [["🌳", 18, 38, 5], ["🌳", 80, 38, 5]],
      [["🦆", 40, 80], ["🦆", 60, 82], ["🪁", 50, 18, 2], ["🐕", 20, 82], ["🚲", 84, 80, 1.8], ["🐦", 82, 24], ["⚽", 34, 92]],
      [
        [0, "yellow", "Can you see the two ducks? Colour the duck next to the ball yellow.", "OK. Yellow."],
        [2, "purple", "Now find the kite. Colour the kite purple.", "A purple kite. Nice!"],
        [5, "red", "Look at the bird in the tree. Make it red.", "A red bird. OK."],
        [4, "blue", "Can you see the bike? Colour the bike blue.", "A blue bike. Good."],
        [3, "grey", "And the dog. Colour it grey.", "Grey. That's it."],
      ]),
  ]),

  // ── Test 14 ─────────────────────────────────────────────
  14: listening("starters-14", [
    lines("beach",
      [["👦", 10, 76, "🏰"], ["👩", 24, 56, "📖"], ["👧", 38, 74, "🐠"], ["👨", 52, 58, "🏐"], ["👴", 66, 60, "🎣"], ["👧", 80, 78, "🪣"], ["👦", 92, 58, "🏄"]],
      [
        ["Sam", 0, "Who's the boy with the sand castle?", "That's Sam. It's a big castle!"],
        ["Pat", 5, "And the girl with the bucket?", "That's Pat. She's looking for shells."],
        ["Tony", 3, "Who's the man with the ball?", "That's Tony. He's playing with his friends."],
        ["Ann", 1, "Who's the woman with the book?", "That's Ann. She's my aunt."],
        ["Alex", 6, "And who's the boy on the board?", "That's Alex. He's very good in the water."],
      ],
      [["☀️", 50, 12, 2.4]]),
    write(
      [["W", "Hello. What's your name?"], ["G", "I'm Lucy. Lucy Green."], ["W", "And who's this?"], ["G", "My baby brother. His name's Leo. L, E, O.", 3],
        ["W", "How old is Leo?"], ["G", "He's two.", 3], ["W", "What's your favourite fruit, Lucy?"], ["G", "Lemons!", 3],
        ["W", "Where do you live?"], ["G", "In Hill Street. H, I, double L.", 3], ["W", "And how many windows has your house got?"], ["G", "Eighteen!", 3]],
      [["👶", "What is Lucy's brother's name?", ["leo"]], ["🎂", "How old is Leo?", ["2", "two"]], ["🍋", "What is Lucy's favourite fruit?", ["lemons", "lemon"]],
        ["🛣️", "Lucy lives in … Street.", ["hill", "hill street"]], ["🪟", "How many windows has the house got?", ["18", "eighteen"]]]),
    tick([
      ["What is Dan's favourite sport?", "Do you like football, Dan?", "It's OK. I love table tennis.", ["🏓", "⚽", "🏀"], 0],
      ["Where is Dan's book?", "Where's your book? Is it in your bag?", "No, it's on my desk.", ["🎒", "🪑", "🛏️"], 1],
      ["Which is Dan's pet?", "Is that your dog, Dan?", "No, my pet is a lizard.", ["🐕", "🐈", "🦎"], 2],
      ["What is Dan's grandma doing?", "Is your grandma cooking?", "No, she's in the garden. She's sleeping.", ["🍳", "😴", "📺"], 1],
      ["What does Dan want to drink?", "Do you want some milk, Dan?", "No, I'd like some orange juice, please.", ["🥛", "🧃", "💧"], 1],
    ]),
    colour("classroom", [["🖼️", 30, 20, 3], ["🪑", 70, 74]],
      [["🎒", 18, 82, 1.8], ["🎒", 70, 64, 1.8], ["📏", 42, 86], ["🐟", 86, 30], ["⚽", 88, 88], ["🖊️", 54, 90], ["🌼", 30, 40, 1.4]],
      [
        [1, "orange", "There are two bags. Colour the bag on the chair orange.", "An orange bag."],
        [3, "green", "Can you see the fish on the wall? Make it green.", "A green fish. OK."],
        [5, "black", "Now look at the pen on the floor. Colour it black.", "A black pen. Yes."],
        [4, "brown", "Find the ball. Colour the ball brown.", "A brown ball. OK!"],
        [2, "pink", "And the ruler. Colour the ruler pink.", "Pink. Done!"],
      ]),
  ]),

  // ── Test 15 ─────────────────────────────────────────────
  15: listening("starters-15", [
    lines("farm",
      [["👧", 10, 76, "🐶"], ["👨", 24, 58, "🍎"], ["👦", 38, 76, "🐔"], ["👵", 52, 58, "🐈"], ["👦", 66, 74, "🐷"], ["👩", 80, 56, "🥛"], ["👧", 92, 78, "🦆"]],
      [
        ["Grace", 6, "Who's the girl with the duck?", "That's Grace. She's taking it to the water."],
        ["Ben", 4, "And who's that boy with the pig?", "That's Ben. The pig's name is Pinky!"],
        ["Sue", 3, "Who's the old woman with the cat?", "That's Sue. She lives on the farm."],
        ["Mark", 1, "And the man with the apple?", "That's Mark. He's eating his apple."],
        ["Anna", 5, "Who's the woman with the milk?", "That's Anna. She's got milk from the cows."],
      ],
      [["🏠", 30, 22, 3.6], ["🌳", 76, 24, 3.6]]),
    write(
      [["M", "Hi! Is this your bedroom?"], ["G", "Yes! I'm Jill."], ["M", "What's your doll's name?"], ["G", "Molly. M, O, double L, Y.", 3],
        ["M", "How many dolls have you got?"], ["G", "Seven.", 3], ["M", "And who's your best friend?"], ["G", "Eva. E, V, A.", 3],
        ["M", "How old is Eva?"], ["G", "She's ten. I'm ten too!", 3], ["M", "What number is your bus to school?"], ["G", "Number twelve.", 3]],
      [["🪆", "What is the doll's name?", ["molly"]], ["🧸", "How many dolls has Jill got?", ["7", "seven"]], ["👭", "What is Jill's best friend's name?", ["eva"]],
        ["🎂", "How old is Eva?", ["10", "ten"]], ["🚌", "What number is the bus?", ["12", "twelve"]]]),
    tick([
      ["What is Sam playing?", "Are you playing the drums, Sam?", "No, I'm playing the guitar.", ["🥁", "🎸", "🎹"], 1],
      ["Where are Sam's glasses?", "Where are your glasses? On the table?", "No, they're on my head!", ["🙂", "🪑", "🛏️"], 0],
      ["What is Sam's brother eating?", "Is your brother eating an orange?", "No, a banana.", ["🍊", "🍌", "🍎"], 1],
      ["Which is Sam's sock?", "Is this your sock? The one with the spots?", "No, mine has got stripes.", ["🔵", "🦓", "⭐"], 1],
      ["What animal can Sam see?", "What can you see? A bird?", "No, it's a frog. In the water!", ["🐦", "🐟", "🐸"], 2],
    ]),
    colour("garden", [["🏠", 74, 30, 4.4], ["🌳", 20, 36, 4.6]],
      [["🌸", 36, 84], ["🌸", 86, 84], ["🐢", 50, 90], ["🐈", 20, 80], ["🦋", 46, 50], ["🐦", 20, 22], ["⚽", 64, 84]],
      [
        [0, "red", "Can you see the two flowers? Colour the flower next to the tortoise red.", "A red flower. OK."],
        [2, "green", "Now the tortoise. Colour it green.", "A green tortoise. Good."],
        [4, "purple", "Look at the butterfly. Make it purple.", "A purple butterfly! Pretty."],
        [5, "blue", "Can you see the bird in the tree? Colour it blue.", "Blue. OK."],
        [3, "black", "And the cat. Colour the cat black.", "A black cat. Finished."],
      ]),
  ]),
};
