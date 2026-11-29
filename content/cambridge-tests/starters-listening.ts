import { startersPicture } from "./starters-complete-artwork";
import { starterFourArtwork } from "./starters-4-artwork";
import { starterThreeArtwork } from "./starters-3-artwork";
import { starterTwoArtwork } from "./starters-2-artwork";
import { starterArtwork } from "./starters-artwork";
import type { Line, Paper } from "./types";

/**
 * Pre A1 Starters Listening for tests 1–5. Original Netfener content following the real paper:
 * Part 1 listen and match names, Part 2 listen and write, Part 3 listen and tick, Part 4 listen and colour.
 * Audio is built with Azure neural voices by scripts/build-ielts-audio.mts (the scripts are kept short,
 * because SSML markup counts towards the monthly character allowance).
 */

const CAST = { W: "en-GB-LibbyNeural", G: "en-GB-MaisieNeural" };
const COLOURS = ["red", "blue", "green", "yellow", "orange", "purple", "pink", "brown", "grey", "black"];
const GAP = 3; // seconds of silence after each question, as in the exam

const audio = (n: number, part: number) => `/audio/cambridge/starters-${n}/part-${part}.mp3`;
const intro = (text: string): Line => ({ who: "N", text, pause: 1.5 });
/** A two-line exchange; the answer line is followed by time to write. */
const ex = (w: string, g: string, wFirst = true): Line[] =>
  wFirst ? [{ who: "W", text: w }, { who: "G", text: g, pause: GAP }] : [{ who: "G", text: g }, { who: "W", text: w, pause: GAP }];
const q = (n: string, text: string): Line => ({ who: "N", text: `${n}. ${text}`, pause: 0.6 });

const P1 = "Listen and draw lines. Drag a name to a person, or tap a name and then the person in the picture. There are two extra people.";
const P2 = "Listen and write a name or a number.";
const P3 = "Listen and choose the right picture.";
const P4 = "Listen and colour. Choose the object and the colour.";

export const STARTERS_LISTENING: Paper[] = [
  // ── Test 1 ──────────────────────────────────────────────
  {
    id: "listening",
    name: "Listening",
    minutes: 20,
    parts: [
      {
        title: "Part 1",
        audio: audio(1, 1),
        cast: CAST,
        script: [
          intro("Part 1. Look at the picture. Listen and match the names to the people."),
          ...ex("That's Ann. She's my friend's daughter.", "Who's the girl with the kite?", false),
          ...ex("His name is Ben. He loves ice cream!", "And the boy with the ice cream?", false),
          ...ex("That's May. She's reading a story.", "Who's the woman with the book?", false),
          ...ex("That's Tom. He's playing football.", "Who's the boy with the ball?", false),
          ...ex("That's Grace. She's very good at riding her bike.", "Who's the girl on the bike?", false),
        ],
        task: {
          kind: "listen-lines",
          instruction: P1,
          scene: {
            bg: "park",
            artwork: { src: "/images/cambridge/starters/park-matching.png", alt: "Seven people enjoying a park: flying a kite, eating ice cream, reading, walking a dog, standing, cycling and playing football.", width: 1536, height: 1024 },
            items: [
              { e: "👧", x: 11, y: 35, tag: "A", description: "Girl in red flying a kite" },
              { e: "👦", x: 28, y: 34, tag: "B", description: "Boy in blue holding an ice cream" },
              { e: "👩", x: 47, y: 34, tag: "C", description: "Woman reading on the bench" },
              { e: "👴", x: 67, y: 30, tag: "D", description: "Older man walking a dog" },
              { e: "👦", x: 70, y: 68, tag: "E", description: "Boy in orange playing football" },
              { e: "👨", x: 91, y: 28, tag: "F", description: "Man in green standing" },
              { e: "👧", x: 28, y: 67, tag: "G", description: "Girl in yellow riding a bicycle" },
            ],
          },
          items: [
            { name: "Ann", answer: "A" },
            { name: "Ben", answer: "B" },
            { name: "May", answer: "C" },
            { name: "Tom", answer: "E" },
            { name: "Grace", answer: "G" },
          ],
        },
      },
      {
        title: "Part 2",
        audio: audio(1, 2),
        cast: CAST,
        script: [
          intro("Part 2. Listen and write a name or a number."),
          { who: "W", text: "Hello. What's your name?" },
          { who: "G", text: "My name's Jill." },
          ...ex("How do you spell Jill?", "J, I, double L."),
          ...ex("How old are you, Jill?", "I'm eight."),
          ...ex("What's your teacher's name?", "Mrs Kim. K, I, M."),
          ...ex("How many children are in your class?", "Twelve. There are twelve children."),
          ...ex("And what's your cat's name?", "Sam. S, A, M. He's black!"),
        ],
        task: {
          kind: "short-answer",
          instruction: P2,
          items: [
            { pic: { e: "👧", artwork: starterArtwork("👧") }, question: "What is the girl's name?", answers: ["jill"] },
            { pic: { e: "🎂", artwork: starterArtwork("🎂") }, question: "How old is Jill?", answers: ["8", "eight"] },
            { pic: { e: "👩‍🏫", artwork: starterArtwork("👩‍🏫") }, question: "What is her teacher's name? Mrs …", answers: ["kim", "mrs kim"] },
            { pic: { e: "🏫", artwork: starterArtwork("🏫") }, question: "How many children are in Jill's class?", answers: ["12", "twelve"] },
            { pic: { e: "🐈‍⬛", artwork: starterArtwork("🐈‍⬛") }, question: "What is her cat's name?", answers: ["sam"] },
          ],
        },
      },
      {
        title: "Part 3",
        audio: audio(1, 3),
        cast: CAST,
        script: [
          intro("Part 3. Listen and choose the right picture."),
          q("One", "What is Lucy's favourite food?"),
          ...ex("Lucy, do you like burgers?", "They're OK, but I love pizza!"),
          q("Two", "Where is Lucy's cat?"),
          ...ex("Where's your cat, Lucy? Is it on the chair?", "No, it's under my bed."),
          q("Three", "What has Lucy got in her bag?"),
          ...ex("What's in your bag, Lucy? Your books?", "No, my books are at school. I've got a ball."),
          q("Four", "Which animal does Lucy want to see?"),
          ...ex("Let's go to the zoo! Do you want to see the giraffes?", "No, I want to see the monkeys!"),
          q("Five", "What is Lucy's dad doing?"),
          ...ex("Where's your dad? Is he reading?", "No, he's in the kitchen. He's cooking our lunch."),
        ],
        task: {
          kind: "listen-tick",
          instruction: P3,
          items: [
            { question: "What is Lucy's favourite food?", pics: [{ e: "🍕", artwork: starterArtwork("🍕") }, { e: "🍌", artwork: starterArtwork("🍌") }, { e: "🍔", artwork: starterArtwork("🍔") }], answer: 0 },
            { question: "Where is Lucy's cat?", pics: [{ e: "🪑", artwork: starterArtwork("cat-chair") }, { e: "🛏️", artwork: starterArtwork("cat-bed") }, { e: "🛁", artwork: starterArtwork("cat-bath") }], answer: 1 },
            { question: "What has Lucy got in her bag?", pics: [{ e: "📚", artwork: starterArtwork("bag-books") }, { e: "🍎", artwork: starterArtwork("bag-apples") }, { e: "⚽", artwork: starterArtwork("bag-ball") }], answer: 2 },
            { question: "Which animal does Lucy want to see?", pics: [{ e: "🦒", artwork: starterArtwork("🦒") }, { e: "🐒", artwork: starterArtwork("🐒") }, { e: "🐘", artwork: starterArtwork("🐘") }], answer: 1 },
            { question: "What is Lucy's dad doing?", pics: [{ e: "👨‍🍳", artwork: starterArtwork("👨‍🍳") }, { e: "📖", artwork: starterArtwork("dad-reading") }, { e: "🏊", artwork: starterArtwork("🏊") }], answer: 0 },
          ],
        },
      },
      {
        title: "Part 4",
        audio: audio(1, 4),
        cast: CAST,
        script: [
          intro("Part 4. Look at the picture. Listen and colour."),
          ...ex("Can you see the two balls? Colour the ball under the chair blue.", "OK. A blue ball."),
          ...ex("Now find the bear on the chair. Colour the bear purple.", "Purple? That's a funny colour for a bear!"),
          ...ex("Can you see the car next to the bed? Make it green.", "OK. I like green cars."),
          ...ex("Now colour the duck on the bed. Colour it orange.", "An orange duck. Great!"),
          ...ex("And the bag next to the chair. Colour that pink.", "Pink? OK. That's my favourite colour!"),
        ],
        task: {
          kind: "listen-colour",
          instruction: P4,
          colours: COLOURS,
          scene: {
            bg: "room",
            artwork: { src: "/images/cambridge/starters/bedroom-colouring.png", alt: "Bedroom with two balls, a teddy bear, toy car, toy duck, book and schoolbag.", width: 1536, height: 1024 },
            items: [
              { e: "⚽", x: 18, y: 49, tag: "A", description: "ball on the bed" },
              { e: "⚽", x: 72, y: 76, tag: "B", description: "ball under the chair" },
              { e: "🧸", x: 74, y: 48, tag: "C", description: "bear on the chair" },
              { e: "🚗", x: 52, y: 82, tag: "D", description: "car next to the bed" },
              { e: "🦆", x: 46, y: 51, tag: "E", description: "duck on the bed" },
              { e: "📕", x: 10, y: 90, tag: "F", description: "book on the floor" },
              { e: "🎒", x: 91, y: 76, tag: "G", description: "bag next to the chair" },
            ],
          },
          items: [
            { answer: "B", colour: "blue" },
            { answer: "C", colour: "purple" },
            { answer: "D", colour: "green" },
            { answer: "E", colour: "orange" },
            { answer: "G", colour: "pink" },
          ],
        },
      },
    ],
  },
  // ── Test 2 ──────────────────────────────────────────────
  {
    id: "listening",
    name: "Listening",
    minutes: 20,
    parts: [
      {
        title: "Part 1",
        audio: audio(2, 1),
        cast: CAST,
        script: [
          intro("Part 1. Look at the picture. Listen and match the names to the people."),
          ...ex("That's Nick. He's playing with his ball.", "Who's the boy with the ball?", false),
          ...ex("That's Sue. She's eating a watermelon.", "And who's that girl?", false),
          ...ex("That's Pat. He's got a big fish!", "Who's the man with the fish?", false),
          ...ex("That's Alex. Alex loves swimming.", "Who's in the water?", false),
          ...ex("Her name's Kim. She's taking a photo.", "Who's the woman with the camera?", false),
        ],
        task: {
          kind: "listen-lines",
          instruction: P1,
          scene: {
            bg: "beach",
            artwork: { src: "/images/cambridge/starters/beach-matching.png", alt: "Seven people at the beach, swimming, playing, eating and taking photographs.", width: 1536, height: 1024 },
            items: [
              { e: "👦", x: 11, y: 42, tag: "A", description: "Boy holding a football" },
              { e: "👧", x: 34, y: 44, tag: "B", description: "Girl eating watermelon" },
              { e: "👨", x: 55, y: 46, tag: "C", description: "Man holding a fish" },
              { e: "👵", x: 24, y: 70, tag: "D", description: "Older woman in a beach chair" },
              { e: "🏊", x: 45, y: 24, tag: "E", description: "Child swimming in the sea" },
              { e: "👩", x: 77, y: 43, tag: "F", description: "Woman taking a photo" },
              { e: "👴", x: 88, y: 71, tag: "G", description: "Older man sitting on sand" },
            ],
          },
          items: [
            { name: "Nick", answer: "A" },
            { name: "Sue", answer: "B" },
            { name: "Pat", answer: "C" },
            { name: "Alex", answer: "E" },
            { name: "Kim", answer: "F" },
          ],
        },
      },
      {
        title: "Part 2",
        audio: audio(2, 2),
        cast: CAST,
        script: [
          intro("Part 2. Listen and write a name or a number."),
          { who: "W", text: "Hi! What's your name?" },
          ...ex("How do you spell that?", "It's Eva. E, V, A."),
          ...ex("How many brothers have you got, Eva?", "I've got three brothers."),
          ...ex("What's your big brother's name?", "Matt. M, A, double T."),
          ...ex("And how old is Matt?", "He's eleven."),
          ...ex("What number is your house?", "It's fifteen. Number fifteen."),
        ],
        task: {
          kind: "short-answer",
          instruction: P2,
          items: [
            { pic: { e: "👧", artwork: starterTwoArtwork("👧") }, question: "What is the girl's name?", answers: ["eva"] },
            { pic: { e: "👦", artwork: starterTwoArtwork("👦") }, question: "How many brothers has Eva got?", answers: ["3", "three"] },
            { pic: { e: "🧑", artwork: starterTwoArtwork("🧑") }, question: "What is her big brother's name?", answers: ["matt"] },
            { pic: { e: "🎂", artwork: starterTwoArtwork("🎂") }, question: "How old is Matt?", answers: ["11", "eleven"] },
            { pic: { e: "🏠", artwork: starterTwoArtwork("🏠") }, question: "What number is Eva's house?", answers: ["15", "fifteen"] },
          ],
        },
      },
      {
        title: "Part 3",
        audio: audio(2, 3),
        cast: CAST,
        script: [
          intro("Part 3. Listen and choose the right picture."),
          q("One", "What does Eva want to drink?"),
          ...ex("Do you want some milk, Eva?", "No, thank you. Can I have some water?"),
          q("Two", "What is Eva's favourite toy?"),
          ...ex("Is your robot your favourite toy?", "No, I like my train best. It's very long!"),
          q("Three", "Where are Eva's shoes?"),
          ...ex("Where are your shoes, Eva? Are they under your bed?", "No, Mum. They're next to the door."),
          q("Four", "What is Eva's grandma doing?"),
          ...ex("Is your grandma reading?", "No, she's in the living room. She's playing the piano."),
          q("Five", "Which fruit does Eva want?"),
          ...ex("Do you want an orange?", "No, thanks. I'd like some grapes, please."),
        ],
        task: {
          kind: "listen-tick",
          instruction: P3,
          items: [
            { question: "What does Eva want to drink?", pics: [{ e: "🥛", artwork: starterTwoArtwork("🥛") }, { e: "🧃", artwork: starterTwoArtwork("🧃") }, { e: "💧", artwork: starterTwoArtwork("💧") }], answer: 2 },
            { question: "What is Eva's favourite toy?", pics: [{ e: "🤖", artwork: starterTwoArtwork("🤖") }, { e: "🚂", artwork: starterTwoArtwork("🚂") }, { e: "🧸", artwork: starterTwoArtwork("🧸") }], answer: 1 },
            { question: "Where are Eva's shoes?", pics: [{ e: "🚪", artwork: starterTwoArtwork("🚪") }, { e: "🛏️", artwork: starterTwoArtwork("🛏️") }, { e: "🛁", artwork: starterTwoArtwork("🛁") }], answer: 0 },
            { question: "What is Eva's grandma doing?", pics: [{ e: "🎨", artwork: starterTwoArtwork("🎨") }, { e: "🎹", artwork: starterTwoArtwork("🎹") }, { e: "📖", artwork: starterTwoArtwork("📖") }], answer: 1 },
            { question: "Which fruit does Eva want?", pics: [{ e: "🍇", artwork: starterTwoArtwork("🍇") }, { e: "🍊", artwork: starterTwoArtwork("🍊") }, { e: "🍐", artwork: starterTwoArtwork("🍐") }], answer: 0 },
          ],
        },
      },
      {
        title: "Part 4",
        audio: audio(2, 4),
        cast: CAST,
        script: [
          intro("Part 4. Look at the picture. Listen and colour."),
          ...ex("Can you see the bird in the tree? Colour it red.", "A red bird. OK!"),
          ...ex("Now look at the dog next to the house. Colour the dog brown.", "Brown. Yes, I can do that."),
          ...ex("Can you see the bike? Make the bike blue.", "OK. Blue is my favourite colour."),
          ...ex("Now find the cat under the tree. Colour it grey.", "A grey cat. Done!"),
          ...ex("And there's a bird on the house. Colour that bird yellow.", "Yellow. That's nice!"),
        ],
        task: {
          kind: "listen-colour",
          instruction: P4,
          colours: COLOURS,
          scene: {
            bg: "garden",
            artwork: { src: "/images/cambridge/starters/test2-garden.png", alt: "Garden with a bird in a tree, a bird on a house, a dog, bicycle, cat, butterfly and tulip.", width: 1536, height: 1024 },
            items: [
              { e: "🐦", x: 84, y: 19, tag: "A", description: "bird in the tree" },
              { e: "🐦", x: 20, y: 15, tag: "B", description: "bird on the house roof" },
              { e: "🐕", x: 12, y: 71, tag: "C", description: "dog next to the house" },
              { e: "🌷", x: 33, y: 80, tag: "D", description: "tulip" },
              { e: "🦋", x: 45, y: 22, tag: "E", description: "butterfly" },
              { e: "🚲", x: 54, y: 65, tag: "F", description: "bicycle" },
              { e: "🐈", x: 88, y: 75, tag: "G", description: "cat under the tree" },
            ],
          },
          items: [
            { answer: "A", colour: "red" },
            { answer: "C", colour: "brown" },
            { answer: "F", colour: "blue" },
            { answer: "G", colour: "grey" },
            { answer: "B", colour: "yellow" },
          ],
        },
      },
    ],
  },
  // ── Test 3 ──────────────────────────────────────────────
  {
    id: "listening",
    name: "Listening",
    minutes: 20,
    parts: [
      {
        title: "Part 1",
        audio: audio(3, 1),
        cast: CAST,
        script: [
          intro("Part 1. Look at the picture. Listen and match the names to the people."),
          ...ex("That's our teacher. Her name's Miss Lucy.", "Who's the teacher?", false),
          ...ex("That's Dan. He's got lots of books!", "Who's the boy with the books?", false),
          ...ex("That's May. She's eating an apple.", "And the girl with the apple?", false),
          ...ex("That's Tony. That's his new bag.", "Who's the boy with the bag?", false),
          ...ex("That's Kim. She's painting a picture of a tiger.", "Who's the girl who's painting?", false),
        ],
        task: {
          kind: "listen-lines",
          instruction: P1,
          scene: {
            bg: "classroom",
            artwork: { src: "/images/cambridge/starters/classroom-matching.png", alt: "Seven people in a classroom, each doing a different activity.", width: 1536, height: 1024 },
            items: [
              { e: "👤", x: 12, y: 29, tag: "A", description: "Woman teacher beside the board" },
              { e: "👤", x: 33, y: 39, tag: "B", description: "Boy holding books" },
              { e: "👤", x: 56, y: 40, tag: "C", description: "Girl eating an apple" },
              { e: "👤", x: 24, y: 65, tag: "D", description: "Child writing at a desk" },
              { e: "👤", x: 84, y: 40, tag: "E", description: "Boy holding a backpack" },
              { e: "👤", x: 68, y: 70, tag: "F", description: "Girl painting a tiger" },
              { e: "👤", x: 68, y: 18, tag: "G", description: "Man standing in the doorway" },
            ],
          },
          items: [
            { name: "Lucy", answer: "A" },
            { name: "Dan", answer: "B" },
            { name: "May", answer: "C" },
            { name: "Tony", answer: "E" },
            { name: "Kim", answer: "F" },
          ],
        },
      },
      {
        title: "Part 2",
        audio: audio(3, 2),
        cast: CAST,
        script: [
          intro("Part 2. Listen and write a name or a number."),
          { who: "W", text: "Is that your friend, Grace?" },
          ...ex("What's his name?", "Hugo. H, U, G, O."),
          ...ex("How old is Hugo?", "He's nine."),
          ...ex("Has he got any pets?", "Yes, he's got four pets!"),
          ...ex("What's his dog's name?", "Spot. S, P, O, T."),
          ...ex("Does Hugo go to school by bus?", "Yes, he goes on bus number seventeen."),
        ],
        task: {
          kind: "short-answer",
          instruction: P2,
          items: [
            { pic: { e: "👦", artwork: starterThreeArtwork("👦") }, question: "What is Grace's friend's name?", answers: ["hugo"] },
            { pic: { e: "🎂", artwork: starterThreeArtwork("🎂") }, question: "How old is Hugo?", answers: ["9", "nine"] },
            { pic: { e: "🐾", artwork: starterThreeArtwork("🐾") }, question: "How many pets has Hugo got?", answers: ["4", "four"] },
            { pic: { e: "🐕", artwork: starterThreeArtwork("🐕") }, question: "What is the dog's name?", answers: ["spot"] },
            { pic: { e: "🚌", artwork: starterThreeArtwork("🚌") }, question: "What number is Hugo's bus?", answers: ["17", "seventeen"] },
          ],
        },
      },
      {
        title: "Part 3",
        audio: audio(3, 3),
        cast: CAST,
        script: [
          intro("Part 3. Listen and choose the right picture."),
          q("One", "What's in Grace's lunch box?"),
          ...ex("What's in your lunch box today? Sandwiches?", "No, I've got bananas. Lots of bananas!"),
          q("Two", "Where is Grace's book?"),
          ...ex("Is your book on the chair, Grace?", "No, it's on the sofa."),
          q("Three", "What is Grace's brother playing?"),
          ...ex("Is your brother playing football?", "No, he's playing tennis with Dad."),
          q("Four", "Which animal has Grace got?"),
          ...ex("Have you got a pet, Grace? A frog?", "No, I've got a lizard. It's green!"),
          q("Five", "How does Grace go to school?"),
          ...ex("Do you go to school in your mum's car?", "No, I go by bus with my friends."),
        ],
        task: {
          kind: "listen-tick",
          instruction: P3,
          items: [
            { question: "What's in Grace's lunch box?", pics: [{ e: "🥪", artwork: starterThreeArtwork("🥪") }, { e: "🍰", artwork: starterThreeArtwork("🍰") }, { e: "🍌", artwork: starterThreeArtwork("🍌") }], answer: 2 },
            { question: "Where is Grace's book?", pics: [{ e: "🛋️", artwork: starterThreeArtwork("🛋️") }, { e: "🪑", artwork: starterThreeArtwork("🪑") }, { e: "🛏️", artwork: starterThreeArtwork("🛏️") }], answer: 0 },
            { question: "What is Grace's brother playing?", pics: [{ e: "🏀", artwork: starterThreeArtwork("🏀") }, { e: "🎾", artwork: starterThreeArtwork("🎾") }, { e: "⚽", artwork: starterThreeArtwork("⚽") }], answer: 1 },
            { question: "Which animal has Grace got?", pics: [{ e: "🐸", artwork: starterThreeArtwork("🐸") }, { e: "🐟", artwork: starterThreeArtwork("🐟") }, { e: "🦎", artwork: starterThreeArtwork("🦎") }], answer: 2 },
            { question: "How does Grace go to school?", pics: [{ e: "🚌", artwork: starterThreeArtwork("🚌") }, { e: "🚗", artwork: starterThreeArtwork("🚗") }, { e: "🚶‍♀️", artwork: starterThreeArtwork("🚶‍♀️") }], answer: 0 },
          ],
        },
      },
      {
        title: "Part 4",
        audio: audio(3, 4),
        cast: CAST,
        script: [
          intro("Part 4. Look at the picture. Listen and colour."),
          ...ex("Can you see the two cars? Colour the car in front of the house green.", "OK, a green car."),
          ...ex("Now colour the bus. Make it orange.", "An orange bus? OK!"),
          ...ex("Can you see the balloon on the house? Colour it red.", "A red balloon. Good."),
          ...ex("Now find the bike. Colour the bike purple.", "Purple. I like that."),
          ...ex("And there's a kite in the sky. Colour the kite blue.", "Blue, like the sky!"),
        ],
        task: {
          kind: "listen-colour",
          instruction: P4,
          colours: COLOURS,
          scene: {
            bg: "street",
            artwork: { src: "/images/cambridge/starters/test3-street.png", alt: "A street with a car outside a shop, a car outside a house, a bus, balloon, dog, bicycle and kite.", width: 1536, height: 1024 },
            items: [
              { e: "🚗", x: 16, y: 59, tag: "A", description: "Car outside the shop" },
              { e: "🚗", x: 84, y: 59, tag: "B", description: "Car outside the house" },
              { e: "🚌", x: 51, y: 53, tag: "C", description: "Bus" },
              { e: "🎈", x: 91, y: 8, tag: "D", description: "Balloon above the house" },
              { e: "🐕", x: 67, y: 86, tag: "E", description: "Dog" },
              { e: "🚲", x: 30, y: 86, tag: "F", description: "Bicycle" },
              { e: "🪁", x: 51, y: 12, tag: "G", description: "Kite in the sky" },
            ],
          },
          items: [
            { answer: "B", colour: "green" },
            { answer: "C", colour: "orange" },
            { answer: "D", colour: "red" },
            { answer: "F", colour: "purple" },
            { answer: "G", colour: "blue" },
          ],
        },
      },
    ],
  },
  // ── Test 4 ──────────────────────────────────────────────
  {
    id: "listening",
    name: "Listening",
    minutes: 20,
    parts: [
      {
        title: "Part 1",
        audio: audio(4, 1),
        cast: CAST,
        script: [
          intro("Part 1. Look at the picture. Listen and match the names to the people."),
          ...ex("That's Bill. He's the farmer.", "Who's the man with the cow?", false),
          ...ex("That's Lucy. She's giving the chickens their food.", "Who's the girl with the chickens?", false),
          ...ex("His name's Nick. He loves horses.", "Who's the boy next to the horse?", false),
          ...ex("That's Grace. She's got lots of apples.", "Who's the woman with the apples?", false),
          ...ex("That's Tony. He's Bill's grandpa.", "And the old man with the sheep?", false),
        ],
        task: {
          kind: "listen-lines",
          instruction: P1,
          scene: {
            bg: "farm",
            artwork: { src: "/images/cambridge/starters/farm-matching.png", alt: "Seven people in a farm, each doing a different activity.", width: 1536, height: 1024 },
            items: [
              { e: "👤", x: 13, y: 29, tag: "A", description: "Farmer beside the cow" },
              { e: "👤", x: 17, y: 69, tag: "B", description: "Girl feeding chickens" },
              { e: "👤", x: 42, y: 32, tag: "C", description: "Boy beside a horse" },
              { e: "👤", x: 68, y: 63, tag: "D", description: "Woman carrying apples" },
              { e: "👤", x: 40, y: 73, tag: "E", description: "Child beside a goat" },
              { e: "👤", x: 78, y: 29, tag: "F", description: "Older man beside a sheep" },
              { e: "👤", x: 91, y: 66, tag: "G", description: "Red-haired woman" },
            ],
          },
          items: [
            { name: "Bill", answer: "A" },
            { name: "Lucy", answer: "B" },
            { name: "Nick", answer: "C" },
            { name: "Grace", answer: "D" },
            { name: "Tony", answer: "F" },
          ],
        },
      },
      {
        title: "Part 2",
        audio: audio(4, 2),
        cast: CAST,
        script: [
          intro("Part 2. Listen and write a name or a number."),
          { who: "W", text: "Is this your grandpa's farm, Kim?" },
          ...ex("What's his name?", "Mr Lee. L, double E."),
          ...ex("How many cows has he got?", "He's got ten cows."),
          ...ex("What's the name of that horse?", "That's Star. S, T, A, R."),
          ...ex("How old is Star?", "She's six."),
          ...ex("How many eggs are in the basket?", "Twenty! There are twenty eggs."),
        ],
        task: {
          kind: "short-answer",
          instruction: P2,
          items: [
            { pic: { e: "👴", artwork: starterFourArtwork("👴") }, question: "What is Kim's grandpa's name? Mr …", answers: ["lee", "mr lee"] },
            { pic: { e: "🐄", artwork: starterFourArtwork("🐄") }, question: "How many cows has he got?", answers: ["10", "ten"] },
            { pic: { e: "🐴", artwork: starterFourArtwork("🐴") }, question: "What is the horse's name?", answers: ["star"] },
            { pic: { e: "🎂", artwork: starterFourArtwork("🎂") }, question: "How old is the horse?", answers: ["6", "six"] },
            { pic: { e: "🥚", artwork: starterFourArtwork("🥚") }, question: "How many eggs are in the basket?", answers: ["20", "twenty"] },
          ],
        },
      },
      {
        title: "Part 3",
        audio: audio(4, 3),
        cast: CAST,
        script: [
          intro("Part 3. Listen and choose the right picture."),
          q("One", "Which animal is Kim drawing?"),
          ...ex("Is that a horse, Kim?", "No, it's a zebra. Look, it's black and white."),
          q("Two", "What does Kim want for lunch?"),
          ...ex("Do you want bread for lunch?", "No, thank you. I want rice."),
          q("Three", "Where is Kim's hat?"),
          ...ex("Where's your hat, Kim? Is it in the car?", "No, it's on my bed."),
          q("Four", "What can Kim do?"),
          ...ex("Can you play the guitar, Kim?", "No, I can't. But I can swim!"),
          q("Five", "How many ducks can Kim see?"),
          ...ex("Look at the ducks! How many can you see?", "One, two. I can see two ducks."),
        ],
        task: {
          kind: "listen-tick",
          instruction: P3,
          items: [
            { question: "Which animal is Kim drawing?", pics: [{ e: "🐘", artwork: starterFourArtwork("🐘") }, { e: "🦒", artwork: starterFourArtwork("🦒") }, { e: "🦓", artwork: starterFourArtwork("🦓") }], answer: 2 },
            { question: "What does Kim want for lunch?", pics: [{ e: "🍞", artwork: starterFourArtwork("🍞") }, { e: "🍚", artwork: starterFourArtwork("🍚") }, { e: "🍗", artwork: starterFourArtwork("🍗") }], answer: 1 },
            { question: "Where is Kim's hat?", pics: [{ e: "🛏️", artwork: starterFourArtwork("hat-bed") }, { e: "🚗", artwork: starterFourArtwork("hat-car") }, { e: "🪑", artwork: starterFourArtwork("hat-chair") }], answer: 0 },
            { question: "What can Kim do?", pics: [{ e: "🎸", artwork: starterFourArtwork("🎸") }, { e: "🚴", artwork: starterFourArtwork("🚴") }, { e: "🏊", artwork: starterFourArtwork("🏊") }], answer: 2 },
            { question: "How many ducks can Kim see?", pics: [{ e: "🦆", artwork: starterFourArtwork("🦆") }, { e: "🦆🦆", artwork: starterFourArtwork("🦆🦆") }, { e: "🦆🦆🦆", artwork: starterFourArtwork("🦆🦆🦆") }], answer: 1 },
          ],
        },
      },
      {
        title: "Part 4",
        audio: audio(4, 4),
        cast: CAST,
        script: [
          intro("Part 4. Look at the picture. Listen and colour."),
          ...ex("Can you see the two apples? Colour the apple next to the girl green.", "A green apple. OK."),
          ...ex("Now find the clock on the wall. Colour it blue.", "A blue clock. Done!"),
          ...ex("Look at the cat in front of the girl. Make the cat grey.", "Grey. OK."),
          ...ex("Can you see the balloon? Colour the balloon purple.", "Purple. That's pretty!"),
          ...ex("And now the book next to the cat. Colour it red.", "A red book. Great!"),
        ],
        task: {
          kind: "listen-colour",
          instruction: P4,
          colours: COLOURS,
          scene: {
            bg: "kitchen",
            artwork: { src: "/images/cambridge/starters/test4-kitchen.png", alt: "A mother and girl in a kitchen with two apples, a wall clock, balloon, cat, book and cap.", width: 1536, height: 1024 },
            items: [
              { e: "🍎", x: 36, y: 47, tag: "A", description: "Apple beside the mother" },
              { e: "🍎", x: 64, y: 47, tag: "B", description: "Apple beside the girl" },
              { e: "🕰️", x: 56, y: 17, tag: "C", description: "Wall clock" },
              { e: "🐈", x: 69, y: 83, tag: "D", description: "Cat in front of the girl" },
              { e: "🎈", x: 9, y: 12, tag: "E", description: "Balloon" },
              { e: "📕", x: 89, y: 90, tag: "F", description: "Book beside the cat" },
              { e: "🧢", x: 10, y: 90, tag: "G", description: "Cap on the floor" },
            ],
          },
          items: [
            { answer: "B", colour: "green" },
            { answer: "C", colour: "blue" },
            { answer: "D", colour: "grey" },
            { answer: "E", colour: "purple" },
            { answer: "F", colour: "red" },
          ],
        },
      },
    ],
  },
  // ── Test 5 ──────────────────────────────────────────────
  {
    id: "listening",
    name: "Listening",
    minutes: 20,
    parts: [
      {
        title: "Part 1",
        audio: audio(5, 1),
        cast: CAST,
        script: [
          intro("Part 1. Look at the picture. Listen and match the names to the people."),
          ...ex("That's Ann. She's walking her dog.", "Who's the woman with the dog?", false),
          ...ex("That's Dan. He's got a new bike.", "Who's the boy with the bike?", false),
          ...ex("That's Kim. It's her birthday today!", "Who's the girl with the balloon?", false),
          ...ex("That's Pat. He's eating an ice cream.", "And the old man?", false),
          ...ex("His name's Sam. He's talking to his mum.", "Who's the boy with the phone?", false),
        ],
        task: {
          kind: "listen-lines",
          instruction: P1,
          scene: {
            bg: "street",
            artwork: { src: "/images/cambridge/starters/street-matching.png", alt: "Seven people in a street, each doing a different activity.", width: 1536, height: 1024 },
            items: [
              { e: "👤", x: 11, y: 25, tag: "A", description: "Woman walking a dog" },
              { e: "👤", x: 39, y: 25, tag: "B", description: "Boy with a bicycle" },
              { e: "👤", x: 60, y: 27, tag: "C", description: "Girl holding a balloon" },
              { e: "👤", x: 26, y: 61, tag: "D", description: "Man beside a parked car" },
              { e: "👤", x: 85, y: 24, tag: "E", description: "Older man eating ice cream" },
              { e: "👤", x: 80, y: 62, tag: "F", description: "Boy talking on the phone" },
              { e: "👤", x: 54, y: 62, tag: "G", description: "Curly-haired woman" },
            ],
          },
          items: [
            { name: "Ann", answer: "A" },
            { name: "Dan", answer: "B" },
            { name: "Kim", answer: "C" },
            { name: "Pat", answer: "E" },
            { name: "Sam", answer: "F" },
          ],
        },
      },
      {
        title: "Part 2",
        audio: audio(5, 2),
        cast: CAST,
        script: [
          intro("Part 2. Listen and write a name or a number."),
          { who: "W", text: "What a nice doll, Sue! What's her name?" },
          ...ex("How do you spell that?", "Polly. P, O, double L, Y."),
          ...ex("And how old are you, Sue?", "I'm seven."),
          ...ex("You've got lots of books! How many?", "I've got nineteen books."),
          ...ex("What's your best friend's name?", "Alex. A, L, E, X."),
          ...ex("What number is your classroom?", "It's number fourteen."),
        ],
        task: {
          kind: "short-answer",
          instruction: P2,
          items: [
            { pic: { e: "🪆", artwork: startersPicture("🪆") }, question: "What is the doll's name?", answers: ["polly"] },
            { pic: { e: "🎂", artwork: startersPicture("🎂") }, question: "How old is Sue?", answers: ["7", "seven"] },
            { pic: { e: "📚", artwork: startersPicture("📚") }, question: "How many books has Sue got?", answers: ["19", "nineteen"] },
            { pic: { e: "👫", artwork: startersPicture("👫") }, question: "What is Sue's best friend's name?", answers: ["alex"] },
            { pic: { e: "🏫", artwork: startersPicture("🏫") }, question: "What number is Sue's classroom?", answers: ["14", "fourteen"] },
          ],
        },
      },
      {
        title: "Part 3",
        audio: audio(5, 3),
        cast: CAST,
        script: [
          intro("Part 3. Listen and choose the right picture."),
          q("One", "What is Sue's favourite colour?"),
          ...ex("Is your favourite colour red, Sue?", "No, it's green, like my bag."),
          q("Two", "What is Sue doing?"),
          ...ex("Are you singing, Sue?", "No, I'm reading a book about animals."),
          q("Three", "Where is Sue's dad?"),
          ...ex("Where's your dad? Is he in the house?", "No, he's in the garden."),
          q("Four", "What does Sue want for her birthday?"),
          ...ex("What do you want for your birthday? A watch?", "No. I want a new bike!"),
          q("Five", "Which boy is Sue's brother?"),
          ...ex("Which boy is your brother? The boy with the ball?", "No, that's Tom. My brother's the boy with the ice cream."),
        ],
        task: {
          kind: "listen-tick",
          instruction: P3,
          items: [
            { question: "What is Sue's favourite colour?", pics: [{ e: "❤️", artwork: startersPicture("sue-red") }, { e: "💙", artwork: startersPicture("sue-blue") }, { e: "💚", artwork: startersPicture("sue-green") }], answer: 2 },
            { question: "What is Sue doing?", pics: [{ e: "🎤", artwork: startersPicture("sue-sing") }, { e: "📖", artwork: startersPicture("sue-read") }, { e: "🎨", artwork: startersPicture("sue-paint") }], answer: 1 },
            { question: "Where is Sue's dad?", pics: [{ e: "🌳", artwork: startersPicture("dad-garden") }, { e: "🏠", artwork: startersPicture("dad-house") }, { e: "🚗", artwork: startersPicture("dad-car") }], answer: 0 },
            { question: "What does Sue want for her birthday?", pics: [{ e: "⌚", artwork: startersPicture("⌚") }, { e: "🧸", artwork: startersPicture("🧸") }, { e: "🚲", artwork: startersPicture("🚲") }], answer: 2 },
            { question: "Which boy is Sue's brother?", pics: [{ e: "👦⚽", artwork: startersPicture("boy-ball") }, { e: "👦🍦", artwork: startersPicture("boy-icecream") }, { e: "👦📖", artwork: startersPicture("boy-book") }], answer: 1 },
          ],
        },
      },
      {
        title: "Part 4",
        audio: audio(5, 4),
        cast: CAST,
        script: [
          intro("Part 4. Look at the picture. Listen and colour."),
          ...ex("Can you see the two boats? Colour the boat on the sand red.", "A red boat. OK."),
          ...ex("Now find the fish in the sea. Colour it orange.", "An orange fish. Good!"),
          ...ex("Look at the hat under the umbrella. Make it yellow.", "Yellow. Yes!"),
          ...ex("Can you see the bird in the sky? Colour the bird blue.", "A blue bird. OK."),
          ...ex("And the T-shirt on the sand. Colour it green.", "Green. That's easy!"),
        ],
        task: {
          kind: "listen-colour",
          instruction: P4,
          colours: COLOURS,
          scene: {
            bg: "beach",
            artwork: { src: "/images/cambridge/starters/test5-colouring.png", alt: "A beach with one boat in the sea and one on sand, a fish, a cap under an umbrella, a football, a bird and a T-shirt.", width: 1536, height: 1024 },
            items: [
              { e: "⛵", x: 81, y: 35, tag: "A", description: "Boat in the sea" },
              { e: "⛵", x: 85, y: 75, tag: "B", description: "Boat on the sand" },
              { e: "🐟", x: 40, y: 44, tag: "C", description: "Fish in the sea" },
              { e: "🧢", x: 18, y: 78, tag: "D", description: "Cap under the umbrella" },
              { e: "⚽", x: 37, y: 83, tag: "E", description: "Football on the sand" },
              { e: "🐦", x: 50, y: 12, tag: "F", description: "Bird in the sky" },
              { e: "👕", x: 59, y: 82, tag: "G", description: "T-shirt on the sand" },
            ],
          },
          items: [
            { answer: "B", colour: "red" },
            { answer: "C", colour: "orange" },
            { answer: "D", colour: "yellow" },
            { answer: "F", colour: "blue" },
            { answer: "G", colour: "green" },
          ],
        },
      },
    ],
  },
];
