import type { Paper } from "./types";
import { colour, lines, listening, tick, write } from "./yle-listening-kit";

/** Pre A1 Starters Listening for tests 16–25. Original Netfener content following the real paper. */
export const STARTERS_LISTENING_16_25: Record<number, Paper> = {
  // ── Test 16 ─────────────────────────────────────────────
  16: listening("starters-16", [
    lines("park",
      [["👨", 10, 58, "🎸"], ["👧", 24, 76, "🐦"], ["👦", 38, 62, "🍔"], ["👵", 52, 74, "🧶"], ["👦", 66, 58, "🪁"], ["👩", 80, 76, "🐕"], ["👧", 92, 58, "🎾"]],
      [
        ["Nick", 2, "Who's the boy with the burger?", "That's Nick. He's having lunch."],
        ["Kim", 6, "And the girl with the tennis ball?", "That's Kim. She plays tennis every day."],
        ["Tom", 0, "Who's the man with the guitar?", "That's Tom. He's singing a song."],
        ["Eva", 1, "Who's the girl with the bird?", "That's Eva. The bird is sitting on her hand!"],
        ["Pat", 5, "And who's the woman with the dog?", "That's Pat. She's my mum's friend."],
      ],
      [["🌳", 30, 24, 3.6], ["🌳", 74, 24, 3.6]]),
    write(
      [["W", "Hello! What's your name?"], ["B", "My name's Alex. Alex Brown."], ["W", "How do you spell Brown?"], ["B", "B, R, O, W, N.", 3],
        ["W", "How old are you, Alex?"], ["B", "I'm seven.", 3], ["W", "What's your sister's name?"], ["B", "Jane. J, A, N, E.", 3],
        ["W", "How many books have you got?"], ["B", "Fourteen books!", 3], ["W", "What number is your classroom?"], ["B", "Number three.", 3]],
      [["👦", "What is Alex's family name?", ["brown"]], ["🎂", "How old is Alex?", ["7", "seven"]], ["👧", "What is Alex's sister's name?", ["jane"]],
        ["📚", "How many books has Alex got?", ["14", "fourteen"]], ["🏫", "What number is Alex's classroom?", ["3", "three"]]]),
    tick([
      ["What is May's favourite food?", "Do you like fish, May?", "No. I love chicken!", ["🐟", "🍗", "🥚"], 1],
      ["Where is May's kite?", "Where's your kite? Is it in the tree?", "Yes! Look! It's in the tree.", ["🌳", "🏠", "🚗"], 0],
      ["Which is May's brother?", "Is that your brother? The boy with the glasses?", "No, my brother's the boy with the hat.", ["🤓", "👦", "🧢"], 2],
      ["What is May doing?", "Are you watching TV, May?", "No, I'm drawing a picture of my cat.", ["📺", "🖍️", "⚽"], 1],
      ["What does May want?", "Do you want a ball for your birthday?", "No, I want a camera.", ["📷", "⚽", "🧸"], 0],
    ]),
    colour("room", [["🛏️", 24, 72, 5], ["🪟", 52, 20, 3], ["🪑", 76, 76]],
      [["🐈", 18, 62], ["🐈", 76, 64], ["⚽", 50, 88], ["🎈", 90, 46], ["👕", 32, 60], ["🚂", 62, 90, 1.8], ["🕷️", 14, 20]],
      [
        [0, "grey", "Can you see the two cats? Colour the cat on the bed grey.", "A grey cat. OK."],
        [3, "red", "Now the balloon. Make the balloon red.", "Red. Good!"],
        [6, "black", "Can you see the spider on the wall? Colour it black.", "A black spider. Oh no!"],
        [5, "blue", "Look at the train on the floor. Colour it blue.", "A blue train. OK."],
        [4, "yellow", "And the T-shirt on the bed. Colour it yellow.", "Yellow. Finished!"],
      ]),
  ]),

  // ── Test 17 ─────────────────────────────────────────────
  17: listening("starters-17", [
    lines("kitchen",
      [["👩", 10, 56, "🍳"], ["👦", 24, 76, "🥛"], ["👴", 38, 58, "☕"], ["👧", 52, 76, "🍰"], ["👨", 66, 56, "🍞"], ["👧", 80, 76, "🍊"], ["👦", 92, 58, "🍉"]],
      [
        ["Sue", 3, "Who's the girl with the cake?", "That's Sue. It's her birthday cake."],
        ["Ben", 1, "And the boy with the milk?", "That's Ben. He's drinking milk."],
        ["Mark", 4, "Who's the man with the bread?", "That's Mark. He's my uncle."],
        ["Anna", 0, "Who's that woman? The woman with the egg?", "That's Anna. She's cooking breakfast."],
        ["Lucy", 5, "And the girl with the orange?", "That's Lucy. She loves oranges."],
      ],
      [["🪟", 50, 18, 2.6]],
      ["B", "W"]),
    write(
      [["M", "Hello. Are you in the art class?"], ["G", "Yes. My name's Grace."], ["M", "Who's your art teacher, Grace?"], ["G", "Mr Ball. B, A, double L.", 3],
        ["M", "How many children are in the class?"], ["G", "Ten.", 3], ["M", "What are you painting?"], ["G", "My dog. His name's Rex. R, E, X.", 3],
        ["M", "How old is Rex?"], ["G", "He's six.", 3], ["M", "And how many colours are you using?"], ["G", "Lots! Nine colours.", 3]],
      [["👨‍🎨", "What is the art teacher's name? Mr …", ["ball", "mr ball"]], ["🏫", "How many children are in the class?", ["10", "ten"]], ["🐕", "What is the dog's name?", ["rex"]],
        ["🎂", "How old is the dog?", ["6", "six"]], ["🎨", "How many colours is Grace using?", ["9", "nine"]]]),
    tick([
      ["Where is Hugo's bag?", "Where's your bag, Hugo? Under the table?", "No, it's behind the door.", ["🪑", "🚪", "🛏️"], 1],
      ["What is Hugo's favourite animal?", "Do you like snakes, Hugo?", "No! I like elephants.", ["🐍", "🦒", "🐘"], 2],
      ["What is Hugo's dad doing?", "Is your dad reading the newspaper?", "No, he's washing the car.", ["🚗", "📰", "🍳"], 0],
      ["What is Hugo eating?", "Are you eating a pear, Hugo?", "No, it's an apple.", ["🍐", "🍎", "🍋"], 1],
      ["Which is Hugo's T-shirt?", "Is this your T-shirt, Hugo? With the monkey?", "No, mine has got a ball on it.", ["🐒", "🚗", "⚽"], 2],
    ]),
    colour("kitchen", [["🍽️", 50, 60, 4], ["🪑", 18, 76]],
      [["🥚", 40, 54], ["🥚", 60, 54], ["🍋", 82, 88], ["🐁", 30, 92], ["🍌", 50, 52], ["🧃", 18, 62], ["🍪", 86, 20, 1.4]],
      [
        [1, "brown", "There are two eggs on the table. Colour the egg next to the banana brown.", "A brown egg. OK."],
        [3, "grey", "Can you see the mouse? Colour the mouse grey.", "A grey mouse. Yes."],
        [4, "yellow", "Now the banana. Colour it yellow.", "Yellow. Easy!"],
        [5, "orange", "Look at the juice on the chair. Make it orange.", "Orange juice! Good."],
        [2, "green", "And the lemon on the floor. Colour it green.", "A green lemon. OK."],
      ]),
  ]),

  // ── Test 18 ─────────────────────────────────────────────
  18: listening("starters-18", [
    lines("classroom",
      [["👦", 10, 74, "⚽"], ["👩", 24, 54, "📏"], ["👧", 38, 74, "🐹"], ["👦", 52, 60, "🎒"], ["👧", 66, 76, "🖊️"], ["👨", 80, 54, "📚"], ["👦", 92, 76, "🍎"]],
      [
        ["Dan", 3, "Who's the boy with the bag?", "That's Dan. He's going home."],
        ["Jill", 2, "And the girl with the hamster?", "That's Jill. It's the class pet."],
        ["Tony", 6, "Who's the boy with the apple?", "That's Tony. He's my best friend."],
        ["Kim", 4, "Who's that girl with the pen?", "That's Kim. She's writing a story."],
        ["Bill", 5, "And who's the man with the books?", "That's Bill. He's our teacher."],
      ],
      [["🕐", 50, 14, 2]]),
    write(
      [["W", "Hi. What's your name?"], ["G", "I'm May. May Cook."], ["W", "How do you spell Cook?"], ["G", "C, double O, K.", 3],
        ["W", "How old are you, May?"], ["G", "I'm nine.", 3], ["W", "What's your cat's name?"], ["G", "Tiger. T, I, G, E, R.", 3],
        ["W", "How many cats have you got?"], ["G", "Two cats.", 3], ["W", "And what number is your flat?"], ["G", "It's twenty.", 3]],
      [["👧", "What is May's family name?", ["cook"]], ["🎂", "How old is May?", ["9", "nine"]], ["🐈", "What is the cat's name?", ["tiger"]],
        ["🐱", "How many cats has May got?", ["2", "two"]], ["🏢", "What number is May's flat?", ["20", "twenty"]]]),
    tick([
      ["What is Matt holding?", "What have you got in your hand, Matt? A pencil?", "No, it's a crayon.", ["✏️", "🖍️", "🖊️"], 1],
      ["Where is Matt's dog?", "Where's your dog? In the garden?", "No, he's sleeping on my bed.", ["🛏️", "🌳", "🛋️"], 0],
      ["What does Matt's mum like?", "Does your mum like coffee?", "No, she likes tea.", ["☕", "🧃", "🍵"], 2],
      ["What is Matt playing?", "Are you playing football, Matt?", "No, I'm playing basketball with my dad.", ["⚽", "🏀", "🎾"], 1],
      ["Which animal does Matt like?", "Do you like tigers, Matt?", "They're OK, but I love bears.", ["🐯", "🦁", "🐻"], 2],
    ]),
    colour("beach", [["⛱️", 20, 62, 4], ["🌴", 82, 42, 4]],
      [["⛵", 50, 40, 2.2], ["⛵", 74, 50, 2.2], ["🐟", 40, 54], ["🦀", 60, 88], ["🐚", 30, 90], ["🏐", 84, 86], ["🐦", 30, 14]],
      [
        [1, "purple", "Can you see the two boats? Colour the boat next to the tree purple.", "A purple boat."],
        [3, "orange", "Now the crab. Make it orange.", "An orange crab. OK."],
        [5, "pink", "Look at the ball. Colour the ball pink.", "A pink ball. Good."],
        [6, "grey", "Can you see the bird in the sky? Colour it grey.", "Grey. Yes."],
        [2, "blue", "And the fish in the water. Colour the fish blue.", "A blue fish. Done!"],
      ]),
  ]),

  // ── Test 19 ─────────────────────────────────────────────
  19: listening("starters-19", [
    lines("street",
      [["👴", 10, 58, "🐕"], ["👦", 22, 76, "⚽"], ["👩", 36, 58, "🌸"], ["👧", 50, 76, "🛴"], ["👨", 64, 60, "📦"], ["👦", 78, 76, "🍦"], ["👧", 92, 60, "🎒"]],
      [
        ["Alex", 5, "Who's the boy with the ice cream?", "That's Alex. He's walking to the park."],
        ["Grace", 3, "And the girl on the scooter?", "That's Grace. She goes very fast!"],
        ["Mark", 4, "Who's the man with the box?", "That's Mark. There are books in the box."],
        ["Ann", 2, "Who's the woman with the flowers?", "That's Ann. They're for her mum."],
        ["Nick", 1, "And who's that boy with the ball?", "That's Nick. He's my brother."],
      ],
      [["🏠", 30, 22, 3.6], ["🏪", 76, 22, 3.6]]),
    write(
      [["M", "Hello. Is this your bike?"], ["B", "Yes. My name's Sam."], ["M", "And who's your friend, Sam?"], ["B", "That's Pete. P, E, T, E.", 3],
        ["M", "How old is Pete?"], ["B", "He's eight.", 3], ["M", "Where do you live?"], ["B", "In Lake Street. L, A, K, E.", 3],
        ["M", "What number is your house?"], ["B", "Number seventeen.", 3], ["M", "And how many bikes have you got?"], ["B", "We've got four bikes in our family.", 3]],
      [["👦", "What is Sam's friend's name?", ["pete"]], ["🎂", "How old is Pete?", ["8", "eight"]], ["🛣️", "Sam lives in … Street.", ["lake", "lake street"]],
        ["🏠", "What number is Sam's house?", ["17", "seventeen"]], ["🚲", "How many bikes has Sam's family got?", ["4", "four"]]]),
    tick([
      ["What is Lucy drinking?", "Is that juice, Lucy?", "No, it's water. I'm very thirsty!", ["🧃", "💧", "🥛"], 1],
      ["Where is Lucy's grandpa?", "Where's your grandpa? In the kitchen?", "No, he's in the garden.", ["🍳", "🛏️", "🌳"], 2],
      ["What is Lucy reading?", "What are you reading, Lucy? A book about horses?", "Yes! It's about a white horse.", ["🐴", "🐶", "🐈"], 0],
      ["What can Lucy's brother do?", "Can your brother play the piano?", "No, but he can play the drums.", ["🎹", "🥁", "🎸"], 1],
      ["What does Lucy want to eat?", "Do you want some chips, Lucy?", "No, thank you. Can I have some rice?", ["🍟", "🍝", "🍚"], 2],
    ]),
    colour("garden", [["🌳", 20, 36, 4.6], ["🏠", 78, 32, 4.4]],
      [["🐦", 20, 20], ["🐦", 64, 14], ["🐸", 44, 88], ["🌻", 88, 82], ["🐕", 26, 80, 1.8], ["🦋", 52, 52], ["🧢", 66, 88]],
      [
        [1, "red", "Can you see the two birds? Colour the bird in the sky red.", "A red bird. OK."],
        [2, "green", "Now find the frog. Colour the frog green.", "A green frog. Good."],
        [4, "brown", "Look at the dog. Make it brown.", "Brown. OK."],
        [6, "purple", "Can you see the hat? Colour the hat purple.", "A purple hat. Ha!"],
        [3, "orange", "And the flower next to the house. Colour it orange.", "Orange. Finished!"],
      ]),
  ]),

  // ── Test 20 ─────────────────────────────────────────────
  20: listening("starters-20", [
    lines("farm",
      [["👦", 10, 76, "🐑"], ["👩", 24, 58, "🌽"], ["👨", 38, 58, "🚜"], ["👧", 52, 76, "🐰"], ["👴", 66, 60, "🐴"], ["👧", 80, 76, "🐥"], ["👦", 92, 58, "🥕"]],
      [
        ["Pat", 1, "Who's the woman with the corn?", "That's Pat. She's my aunt."],
        ["Tom", 6, "And the boy with the carrot?", "That's Tom. He's giving it to the horse."],
        ["May", 3, "Who's the girl with the rabbit?", "That's May. Her rabbit's name is Snow."],
        ["Dan", 2, "Who's the man next to the tractor?", "That's Dan. He works on the farm."],
        ["Lucy", 5, "And who's the girl with the baby chicken?", "That's Lucy. She's my cousin."],
      ],
      [["🏠", 50, 22, 3.6]]),
    write(
      [["W", "Hello. What's your name?"], ["G", "My name's Kim. Kim Lee."], ["W", "How do you spell Lee?"], ["G", "L, double E.", 3],
        ["W", "How old are you, Kim?"], ["G", "I'm ten.", 3], ["W", "What's your favourite animal?"], ["G", "Giraffes!", 3],
        ["W", "And what's your friend's name?"], ["G", "Nina. N, I, N, A.", 3], ["W", "How many sweets have you got?"], ["G", "Eight sweets. Do you want one?", 3]],
      [["👧", "What is Kim's family name?", ["lee"]], ["🎂", "How old is Kim?", ["10", "ten"]], ["🦒", "What is Kim's favourite animal?", ["giraffes", "giraffe", "a giraffe"]],
        ["👭", "What is Kim's friend's name?", ["nina"]], ["🍬", "How many sweets has Kim got?", ["8", "eight"]]]),
    tick([
      ["Where is Ben's ball?", "Where's your ball, Ben? In the box?", "No, it's in the tree!", ["📦", "🌳", "🚗"], 1],
      ["What is Ben's sister doing?", "Is your sister playing the piano?", "No, she's singing.", ["🎹", "🎤", "📖"], 1],
      ["What is Ben eating?", "Are you eating a burger, Ben?", "No, it's a sausage.", ["🍔", "🍕", "🌭"], 2],
      ["Which is Ben's favourite toy?", "Is your favourite toy your car?", "Yes! It's a fast car.", ["🚗", "🚂", "🤖"], 0],
      ["What is Ben's dad wearing?", "Is your dad wearing a hat?", "No, he's wearing his new glasses.", ["🎩", "👓", "🧣"], 1],
    ]),
    colour("street", [["🏫", 22, 30, 4.4], ["🏪", 78, 30, 4.4]],
      [["🚌", 40, 70, 2.4], ["🚗", 70, 84, 2], ["🚲", 16, 82, 1.8], ["🐈", 88, 82], ["🛴", 52, 90], ["🪁", 56, 14, 2], ["🐕", 30, 92]],
      [
        [0, "yellow", "Can you see the bus? Colour the bus yellow.", "A yellow bus. Like a school bus!"],
        [3, "black", "Now find the cat. Colour it black.", "A black cat. OK."],
        [5, "green", "Look at the kite. Make it green.", "Green. Good."],
        [1, "blue", "Can you see the car next to the cat? Colour it blue.", "A blue car. OK."],
        [4, "pink", "And the scooter. Colour the scooter pink.", "Pink. Done!"],
      ]),
  ]),

  // ── Test 21 ─────────────────────────────────────────────
  21: listening("starters-21", [
    lines("park",
      [["👧", 10, 76, "⚽"], ["👨", 24, 58, "📰"], ["👦", 38, 76, "🦆"], ["👩", 52, 58, "👶"], ["👦", 66, 76, "🚁"], ["👴", 80, 58, "🐕"], ["👧", 92, 76, "🍫"]],
      [
        ["Anna", 3, "Who's the woman with the baby?", "That's Anna. Her baby is very small."],
        ["Hugo", 4, "And the boy with the helicopter?", "That's Hugo. It's a toy helicopter."],
        ["Jill", 0, "Who's the girl with the football?", "That's Jill. She plays in a team."],
        ["Bill", 5, "Who's that old man with the dog?", "That's Bill. He's my neighbour."],
        ["Eva", 6, "And the girl with the chocolate?", "That's Eva. She's eating it now!"],
      ],
      [["🌳", 50, 24, 3.6]]),
    write(
      [["M", "Hello. Is this your school?"], ["G", "Yes! My name's Sue."], ["M", "What's your school's name?"], ["G", "Star School. S, T, A, R.", 3],
        ["M", "How many children are there?"], ["G", "Fifty. Lots of children!", 3], ["M", "Who's your teacher?"], ["G", "Mrs Wood. W, double O, D.", 3],
        ["M", "How old are you, Sue?"], ["G", "I'm seven.", 3], ["M", "What's your favourite lesson?"], ["G", "English!", 3]],
      [["🏫", "What is the school's name? … School", ["star", "star school"]], ["👧", "How many children are at the school?", ["50", "fifty"]], ["👩‍🏫", "What is Sue's teacher's name? Mrs …", ["wood", "mrs wood"]],
        ["🎂", "How old is Sue?", ["7", "seven"]], ["📚", "What is Sue's favourite lesson?", ["english"]]]),
    tick([
      ["What is Tony's favourite food?", "Do you like pasta, Tony?", "It's OK. But I love fish!", ["🐟", "🍝", "🥕"], 0],
      ["Where is Tony's mum?", "Is your mum at home?", "No, she's at the shop.", ["🏠", "🏪", "🏫"], 1],
      ["What is Tony doing?", "Are you doing your homework, Tony?", "No, I'm playing a computer game.", ["📝", "💻", "⚽"], 1],
      ["Which animal has Tony got?", "Have you got a dog?", "No, a parrot. It can talk!", ["🐕", "🐈", "🦜"], 2],
      ["What is on Tony's desk?", "What's on your desk? Is it a lamp?", "No, it's a clock.", ["💡", "🕐", "📕"], 1],
    ]),
    colour("room", [["🛏️", 76, 70, 5], ["🪑", 24, 76], ["🪟", 40, 20, 3]],
      [["⚽", 70, 62], ["⚽", 24, 92], ["🧸", 84, 60], ["📕", 22, 64], ["🦆", 50, 88], ["🎒", 92, 88, 1.8], ["🐢", 10, 90]],
      [
        [1, "red", "There are two balls. Colour the ball under the chair red.", "A red ball. OK."],
        [2, "brown", "Can you see the bear on the bed? Make it brown.", "A brown bear. Good."],
        [3, "blue", "Now the book on the chair. Colour it blue.", "Blue. OK."],
        [6, "green", "Look at the tortoise. Colour the tortoise green.", "A green tortoise. Yes!"],
        [5, "purple", "And the bag next to the bed. Colour it purple.", "Purple. Finished."],
      ]),
  ]),

  // ── Test 22 ─────────────────────────────────────────────
  22: listening("starters-22", [
    lines("beach",
      [["👨", 10, 58, "🏊"], ["👧", 24, 78, "🦀"], ["👵", 38, 58, "🕶️"], ["👦", 52, 78, "🪣"], ["👩", 66, 58, "🍉"], ["👦", 80, 76, "⚽"], ["👧", 92, 58, "🐚"]],
      [
        ["Sam", 3, "Who's the boy with the bucket?", "That's Sam. He's making a sand castle."],
        ["Kim", 6, "And the girl with the shell?", "That's Kim. It's a very big shell."],
        ["Mark", 0, "Who's the man in the water?", "That's Mark. He loves swimming."],
        ["Grace", 1, "Who's the girl with the crab?", "That's Grace. She isn't scared of crabs!"],
        ["Pat", 4, "And who's the woman with the watermelon?", "That's Pat. It's her lunch."],
      ],
      [["☀️", 50, 12, 2.4]],
      ["B", "W"]),
    write(
      [["W", "Hello. What's your name?"], ["B", "I'm Tom. Tom Hill."], ["W", "How do you spell Hill?"], ["B", "H, I, double L.", 3],
        ["W", "What's your brother's name, Tom?"], ["B", "Max. M, A, X.", 3], ["W", "How old is Max?"], ["B", "He's twelve.", 3],
        ["W", "And how many fish have you got?"], ["B", "Fifteen fish!", 3], ["W", "What number is your bus?"], ["B", "Number nineteen.", 3]],
      [["👦", "What is Tom's family name?", ["hill"]], ["👬", "What is Tom's brother's name?", ["max"]], ["🎂", "How old is Max?", ["12", "twelve"]],
        ["🐟", "How many fish has Tom got?", ["15", "fifteen"]], ["🚌", "What number is Tom's bus?", ["19", "nineteen"]]]),
    tick([
      ["What is Ann wearing?", "Are you wearing a dress, Ann?", "No, I'm wearing a skirt and a T-shirt.", ["👗", "👕", "🧥"], 1],
      ["Where is Ann's phone?", "Where's your phone? In your bag?", "No, it's on the sofa.", ["🎒", "🛋️", "🛏️"], 1],
      ["What is Ann's dad cooking?", "Is your dad cooking eggs?", "No, he's cooking chicken.", ["🍗", "🥚", "🐟"], 0],
      ["Which animal can Ann see?", "Look! Can you see the monkey?", "No, I can see a zebra!", ["🐒", "🦁", "🦓"], 2],
      ["What does Ann want?", "Do you want some cake, Ann?", "No, thank you. I want an ice cream.", ["🍰", "🍦", "🍪"], 1],
    ]),
    colour("park", [["🌳", 20, 36, 4.6], ["⛲", 76, 50, 3]],
      [["🐿️", 20, 70], ["🐦", 18, 22], ["🐦", 80, 18], ["🚲", 46, 82, 1.8], ["🎈", 62, 34], ["🐕", 86, 84], ["⚽", 34, 92]],
      [
        [1, "yellow", "Can you see the two birds? Colour the bird in the tree yellow.", "A yellow bird. OK."],
        [4, "red", "Now find the balloon. Make it red.", "A red balloon. Good."],
        [0, "brown", "Can you see the squirrel? Colour it brown.", "Brown. OK."],
        [3, "black", "Look at the bike. Colour the bike black.", "A black bike."],
        [6, "orange", "And the ball. Colour the ball orange.", "Orange. Done!"],
      ]),
  ]),

  // ── Test 23 ─────────────────────────────────────────────
  23: listening("starters-23", [
    lines("garden",
      [["👦", 10, 76, "🐕"], ["👩", 24, 56, "🌹"], ["👧", 38, 74, "🐞"], ["👨", 52, 56, "🍎"], ["👧", 66, 76, "🪀"], ["👴", 80, 58, "🪴"], ["👦", 92, 78, "🐛"]],
      [
        ["Ben", 6, "Who's the boy with the caterpillar?", "That's Ben. He likes small animals."],
        ["Sue", 2, "And the girl with the ladybird?", "That's Sue. It's on her hand."],
        ["Tony", 3, "Who's the man with the apple?", "That's Tony. He's my dad."],
        ["Lucy", 1, "Who's the woman with the rose?", "That's Lucy. She loves her garden."],
        ["Nick", 0, "And who's that boy with the dog?", "That's Nick. The dog is very big!"],
      ],
      [["🏠", 50, 22, 3.6]]),
    write(
      [["M", "Hi! What's your name?"], ["G", "I'm Eva. Eva King."], ["M", "How do you spell King?"], ["G", "K, I, N, G.", 3],
        ["M", "How old are you, Eva?"], ["G", "I'm eight.", 3], ["M", "What's your horse's name?"], ["G", "Daisy. D, A, I, S, Y.", 3],
        ["M", "How many apples does Daisy eat?"], ["G", "She eats five apples every day.", 3], ["M", "And what number is your bedroom?"], ["G", "Ha! Number two.", 3]],
      [["👧", "What is Eva's family name?", ["king"]], ["🎂", "How old is Eva?", ["8", "eight"]], ["🐴", "What is the horse's name?", ["daisy"]],
        ["🍎", "How many apples does the horse eat every day?", ["5", "five"]], ["🛏️", "What number is Eva's bedroom?", ["2", "two"]]]),
    tick([
      ["What is Kim's favourite fruit?", "Do you like grapes, Kim?", "No. Watermelon is my favourite!", ["🍇", "🍉", "🍌"], 1],
      ["Where is Kim's cat?", "Where's your cat? Under the table?", "No, it's on the bookcase.", ["🪑", "📚", "🛏️"], 1],
      ["What is Kim doing?", "Are you singing, Kim?", "No, I'm reading a comic.", ["🎤", "⚽", "📖"], 2],
      ["Which is Kim's mum?", "Is that your mum? The woman with the hat?", "Yes, that's my mum.", ["👒", "👓", "🧣"], 0],
      ["What has Kim got in her bag?", "What's in your bag, Kim? A ruler?", "No, my lunch. Bread and a lemon!", ["📏", "🍞", "📕"], 1],
    ]),
    colour("classroom", [["🪑", 20, 74], ["🪑", 60, 74], ["🖼️", 80, 18, 3]],
      [["📕", 16, 60], ["🖍️", 56, 60], ["🎒", 34, 88, 1.8], ["🌼", 80, 40], ["🍌", 74, 90], ["⚽", 90, 72], ["🐟", 40, 18]],
      [
        [0, "orange", "Can you see the book on the chair? Colour it orange.", "An orange book. OK."],
        [2, "pink", "Now the bag on the floor. Make it pink.", "A pink bag. Good."],
        [6, "blue", "Can you see the fish on the wall? Colour it blue.", "A blue fish. Yes!"],
        [5, "grey", "Look at the ball. Colour the ball grey.", "Grey. OK."],
        [3, "yellow", "And the flower in the picture. Colour the flower yellow.", "Yellow. Finished!"],
      ]),
  ]),

  // ── Test 24 ─────────────────────────────────────────────
  24: listening("starters-24", [
    lines("kitchen",
      [["👧", 10, 76, "🍪"], ["👨", 24, 56, "🥘"], ["👦", 38, 76, "🧃"], ["👩", 52, 56, "🍌"], ["👦", 66, 76, "🐈"], ["👵", 80, 58, "🍵"], ["👧", 92, 76, "🍕"]],
      [
        ["Matt", 4, "Who's the boy with the cat?", "That's Matt. He's giving the cat some milk."],
        ["Anna", 6, "And the girl with the pizza?", "That's Anna. She made it!"],
        ["Dan", 1, "Who's the man who's cooking?", "That's Dan. He's making dinner."],
        ["May", 0, "Who's the girl with the cookie?", "That's May. She's my little sister."],
        ["Alex", 2, "And who's the boy with the juice?", "That's Alex. He's my friend."],
      ],
      [["🪟", 50, 18, 2.6]]),
    write(
      [["W", "Hello. Are you in the music class?"], ["B", "Yes. My name's Hugo."], ["W", "Who's your music teacher?"], ["B", "Mr Moon. M, double O, N.", 3],
        ["W", "How many children are in the class?"], ["B", "Thirteen.", 3], ["W", "What do you play?"], ["B", "The piano.", 3],
        ["W", "And what's your friend's name?"], ["B", "Ella. E, double L, A.", 3], ["W", "How old is Ella?"], ["B", "She's eleven.", 3]],
      [["👨‍🏫", "What is the music teacher's name? Mr …", ["moon", "mr moon"]], ["🏫", "How many children are in the class?", ["13", "thirteen"]], ["🎵", "What does Hugo play?", ["piano", "the piano"]],
        ["👧", "What is Hugo's friend's name?", ["ella"]], ["🎂", "How old is Ella?", ["11", "eleven"]]]),
    tick([
      ["What is Jill's favourite colour?", "Is your favourite colour blue, Jill?", "No, it's green.", ["🔵", "🟢", "🔴"], 1],
      ["Where is Jill's dad?", "Where's your dad? In the garden?", "No, he's in the bathroom.", ["🌳", "🍳", "🛁"], 2],
      ["What is Jill holding?", "What's that? Is it a doll?", "No, it's my new robot.", ["🪆", "🤖", "🧸"], 1],
      ["What does Jill have for lunch?", "Do you have pasta for lunch?", "Yes, I have pasta every day!", ["🍝", "🍔", "🥪"], 0],
      ["What can Jill do?", "Can you ride a bike, Jill?", "No, but I can swim!", ["🚲", "🐴", "🏊"], 2],
    ]),
    colour("farm", [["🏠", 20, 30, 4.4], ["🌳", 80, 34, 4.6]],
      [["🐷", 30, 76, 2], ["🐷", 60, 80, 2], ["🐴", 46, 58, 2.4], ["🐔", 84, 84], ["🚜", 12, 82, 2.2], ["🐦", 80, 18], ["🐶", 68, 60]],
      [
        [1, "pink", "There are two pigs. Colour the pig next to the chicken pink.", "A pink pig. OK."],
        [2, "brown", "Now the horse. Make the horse brown.", "A brown horse. Good."],
        [4, "green", "Can you see the tractor? Colour it green.", "A green tractor. OK."],
        [5, "blue", "Look at the bird in the tree. Colour it blue.", "Blue. Yes!"],
        [3, "red", "And the chicken. Colour the chicken red.", "A red chicken! Done."],
      ]),
  ]),

  // ── Test 25 ─────────────────────────────────────────────
  25: listening("starters-25", [
    lines("street",
      [["👦", 10, 76, "🚲"], ["👩", 24, 58, "🛍️"], ["👧", 38, 76, "🐕"], ["👨", 52, 58, "🎸"], ["👴", 66, 60, "🧢"], ["👧", 80, 76, "🛴"], ["👦", 92, 58, "🍌"]],
      [
        ["Tom", 6, "Who's the boy with the banana?", "That's Tom. He's very hungry."],
        ["Kim", 5, "And the girl on the scooter?", "That's Kim. It's her new scooter."],
        ["Pat", 1, "Who's the woman with the bag?", "That's Pat. She's going to the shop."],
        ["Mark", 3, "Who's the man with the guitar?", "That's Mark. He plays music in the street."],
        ["Grace", 2, "And who's the girl with the dog?", "That's Grace. Her dog's name is Max."],
      ],
      [["🏪", 30, 22, 3.6], ["🏠", 76, 22, 3.6]]),
    write(
      [["M", "Hello. What's your name?"], ["G", "My name's Lucy. Lucy Snow."], ["M", "How do you spell Snow?"], ["G", "S, N, O, W.", 3],
        ["M", "How old are you, Lucy?"], ["G", "I'm nine.", 3], ["M", "What's the name of your dog?"], ["G", "Bob. B, O, B.", 3],
        ["M", "How many people are in your family?"], ["G", "Six. My mum, my dad, my brothers and me.", 3], ["M", "And what number is your house?"], ["G", "Eighteen.", 3]],
      [["👧", "What is Lucy's family name?", ["snow"]], ["🎂", "How old is Lucy?", ["9", "nine"]], ["🐕", "What is the dog's name?", ["bob"]],
        ["👨‍👩‍👧‍👦", "How many people are in Lucy's family?", ["6", "six"]], ["🏠", "What number is Lucy's house?", ["18", "eighteen"]]]),
    tick([
      ["What is Nick drinking?", "Are you drinking milk, Nick?", "No, it's apple juice.", ["🥛", "💧", "🧃"], 2],
      ["Where is Nick's book?", "Where's your book? Is it on the table?", "Yes, it's on the table.", ["🪑", "🛏️", "🎒"], 0],
      ["What is Nick's sister doing?", "Is your sister swimming?", "No, she's playing hockey.", ["🏊", "🏑", "🎾"], 1],
      ["Which animal does Nick want?", "Do you want a cat, Nick?", "No, I want a dog.", ["🐈", "🐕", "🐟"], 1],
      ["What is Nick's grandma making?", "Is your grandma making a cake?", "No, she's making soup.", ["🍰", "🍲", "🍕"], 1],
    ]),
    colour("beach", [["⛱️", 24, 60, 4], ["🌴", 84, 40, 4]],
      [["🐟", 40, 52], ["🐟", 64, 46], ["🦀", 14, 88], ["🐚", 50, 88], ["⛵", 74, 30, 2.2], ["🪣", 88, 84, 1.8], ["🐦", 40, 14]],
      [
        [1, "yellow", "Can you see the two fish? Colour the fish next to the boat yellow.", "A yellow fish."],
        [2, "orange", "Now the crab. Make it orange.", "An orange crab. OK."],
        [4, "red", "Look at the boat. Colour the boat red.", "A red boat. Good."],
        [5, "green", "Can you see the bucket? Colour the bucket green.", "Green. OK."],
        [6, "purple", "And the bird in the sky. Colour it purple.", "A purple bird! Finished."],
      ]),
  ]),
};
