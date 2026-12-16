import type { ExtendedVocabularyLesson } from "../learning-types";
import { vb } from "./helpers";

const P = "People and belongings", H = "Home and neighbourhood", S = "Shopping and food", T = "Time and routines", G = "Getting around", F = "Free time and wellbeing";

export const a1VocabularyBank: ExtendedVocabularyLesson[] = [
  vb("a1b-big-family", "My big family", P, "I can name more people in my family.", "Draw your family tree and name eight people.", `
grandmother | the mother of your mother or father | My grandmother makes great soup.
grandfather | the father of your mother or father | My grandfather walks every day.
grandparents | your grandmother and grandfather | My grandparents live in a village.
cousin | the child of your aunt or uncle | My cousin is ten years old.
wife | the woman a man is married to | His wife is a teacher.
husband | the man a woman is married to | Her husband works at night.
baby | a very young child | The baby is sleeping.
child | a young boy or girl | The child has a red ball.
parents | your mother and father | My parents are at work.
twins | two children born at the same time to the same mother | The twins look the same.
grandson | the son of your son or daughter | Her grandson visits on Sundays.
granddaughter | the daughter of your son or daughter | His granddaughter likes music.`),
  vb("a1b-rooms", "Rooms in a house", H, "I can name the rooms in a home.", "Describe the rooms in your home.", `
living room | the room where you sit and relax | We watch TV in the living room.
bathroom | the room with a bath or shower and toilet | The bathroom is upstairs.
toilet | the seat you use to go to the toilet, or the small room with it | The toilet is next to the kitchen.
hall | the space near the front door of a house | Leave your shoes in the hall.
garden | land next to a house with grass or flowers | We have a small garden.
garage | a building where you keep a car | The car is in the garage.
stairs | steps that go up and down in a building | The stairs are very steep.
floor | the part of a room you walk on | The floor is cold.
wall | one of the sides of a room | There is a photo on the wall.
door | what you open to go into a room | Please close the door.
roof | the top part of a building | The roof is red.
upstairs | on a higher floor of a building | My bedroom is upstairs.`),
  vb("a1b-furniture", "Furniture and things at home", H, "I can name furniture and objects at home.", "List six things in your living room.", `
table | furniture with a flat top and legs | The keys are on the table.
bed | the furniture you sleep on | My bed is very comfortable.
cupboard | furniture with doors where you keep things | The plates are in the cupboard.
wardrobe | a tall cupboard for clothes | My coats are in the wardrobe.
armchair | a comfortable chair with sides for your arms | Grandad sits in the armchair.
carpet | a thick cloth that covers a floor | We have a blue carpet.
curtain | cloth that covers a window | Please open the curtains.
television | a machine that shows programmes | The television is in the living room.
bookcase | furniture with shelves for books | The bookcase is full.
pillow | a soft thing for your head in bed | I have two pillows.
light | a lamp, or the thing that makes a room bright | Turn on the light, please.
picture | a painting, drawing or photo | There is a picture of the sea.`),
  vb("a1b-kitchen-things", "In the kitchen", H, "I can name things in a kitchen.", "Say what you use to make breakfast.", `
plate | a flat dish for food | Put the cake on a plate.
bowl | a round deep dish for soup or cereal | I eat soup from a bowl.
cup | a small container you drink from | Would you like a cup of tea?
glass | a container for drinks made of glass | Can I have a glass of water?
knife | a tool with a sharp edge for cutting | Cut the bread with a knife.
fork | a tool with points for eating food | Use a fork for the pasta.
spoon | a tool for eating soup or stirring | I need a spoon for my soup.
cooker | a machine you cook food on | The pan is on the cooker.
oven | a box you bake or roast food in | The cake is in the oven.
sink | the place where you wash dishes | The cups are in the sink.
pan | a metal container for cooking | Fry the egg in a pan.
kettle | a machine that boils water | Put the kettle on, please.`),
  vb("a1b-bathroom", "In the bathroom", H, "I can name things in a bathroom.", "Describe your morning routine in the bathroom.", `
shower | a place where water comes from above to wash you | I have a shower every morning.
bath | a long container you sit in to wash | The baby has a bath at night.
soap | something you use with water to wash | Wash your hands with soap.
toothbrush | a small brush for cleaning your teeth | My toothbrush is green.
toothpaste | the paste you put on a toothbrush | We need more toothpaste.
shampoo | liquid soap for washing your hair | This shampoo smells nice.
comb | a flat tool for making your hair tidy | Where is my comb?
brush | a tool with hairs for your hair or for cleaning | Use a brush for your hair.
toilet paper | thin paper you use in the toilet | There is no toilet paper.
basin | a small sink for washing your hands and face | Wash your face in the basin.
hairdryer | a machine that dries your hair | The hairdryer is very loud.
teeth | the hard white things in your mouth | Brush your teeth twice a day.`),
  vb("a1b-more-clothes", "More clothes", P, "I can name more clothes.", "Say what you wear today.", `
T-shirt | a simple shirt with short sleeves | He is wearing a white T-shirt.
jeans | trousers made of strong blue cloth | I wear jeans at the weekend.
skirt | clothing for women that hangs from the waist | She has a long skirt.
jumper | a warm top made of wool | Wear a jumper, it's cold.
boots | strong shoes that cover your ankles | I wear boots in winter.
trainers | shoes for sport or casual wear | My trainers are new.
gloves | clothes for your hands | Put on your gloves.
scarf | a long piece of cloth for your neck | Her scarf is red.
shorts | short trousers that stop above the knee | He wears shorts in summer.
pyjamas | clothes you wear in bed | The children are in their pyjamas.
cap | a soft hat with a front part | He wears a cap to the park.
belt | a strip of leather you wear around your waist | My belt is brown.`),
  vb("a1b-body", "More body parts", F, "I can name more parts of the body.", "Point to and name ten body parts.", `
face | the front of your head | She has a kind face.
nose | the part of your face you smell with | My nose is cold.
neck | the part between your head and body | He has a long neck.
shoulder | where your arm joins your body | My shoulder hurts.
back | the part of your body behind you | I carry my bag on my back.
stomach | the part of your body where food goes | My stomach hurts.
knee | the middle part of your leg | She fell and hurt her knee.
finger | one of the five parts at the end of your hand | I have a ring on my finger.
toe | one of the five parts at the end of your foot | My toes are cold.
tooth | one of the hard white things in your mouth | The baby has one tooth.
heart | the organ that pumps blood | Your heart beats fast when you run.
body | all of a person or animal | Exercise is good for your body.`),
  vb("a1b-fruit", "Fruit", S, "I can name common fruit.", "Say which fruit you eat every week.", `
pear | a sweet fruit that is round at the bottom | I have a pear for lunch.
peach | a soft round fruit with a big stone | This peach is very sweet.
lemon | a sour yellow fruit | Add some lemon to the fish.
melon | a big round fruit with a lot of juice | We eat melon in summer.
watermelon | a very big green fruit that is red inside | The watermelon is cold.
cherry | a small round red fruit with a stone | I love cherries.
pineapple | a big tropical fruit with a rough skin | Pineapple juice is my favourite.
plum | a small round purple fruit | There are plums on the tree.
kiwi | a small brown fruit that is green inside | A kiwi has small black seeds.
mango | a sweet tropical fruit with orange flesh | She makes mango juice.
fig | a soft sweet fruit with many seeds | Figs grow in hot countries.
fruit | food that grows on trees or plants and is often sweet | Eat fruit every day.`),
  vb("a1b-vegetables", "Vegetables", S, "I can name common vegetables.", "Write your shopping list for a salad.", `
bean | a seed you cook and eat, often long and green | I like green beans.
pea | a small round green vegetable | The peas are in the freezer.
corn | yellow seeds that grow on a tall plant | We eat corn in summer.
garlic | a small strong vegetable used for flavour | Add some garlic to the soup.
mushroom | a small white or brown food that grows in woods | I put mushrooms on my pizza.
cabbage | a big round green vegetable with many leaves | Cabbage soup is cheap.
spinach | a green vegetable with dark leaves | Spinach is good for you.
aubergine | a long purple vegetable | My mother cooks aubergine.
olive | a small green or black fruit used for oil | We eat olives for breakfast.
lentil | a small dry seed used in soup | Lentil soup is very warm.
vegetable | a plant you eat, such as a carrot | Eat more vegetables.
salad | a dish of cold vegetables | I have a salad for lunch.`),
  vb("a1b-meals", "Meals and dishes", S, "I can talk about meals.", "Say what you eat for each meal.", `
lunch | the meal in the middle of the day | We have lunch at one o'clock.
dinner | the main meal in the evening | Dinner is at seven.
snack | a small amount of food between meals | I have a snack at four.
meat | food from an animal | I don't eat meat.
beef | meat from a cow | We have beef on Sundays.
pizza | a flat bread with cheese and tomato on top | Let's order a pizza.
burger | meat in a round bread roll | He wants a burger and chips.
chips | long pieces of fried potato | Fish and chips, please.
yoghurt | a thick food made from milk | I eat yoghurt with fruit.
butter | a yellow fat made from milk | Put butter on your bread.
sugar | something sweet you add to food or drinks | No sugar in my tea, thanks.
salt | a white thing that gives food flavour | Pass the salt, please.`),
  vb("a1b-drinks", "Drinks", S, "I can order and talk about drinks.", "Order three drinks at a café.", `
hot chocolate | a hot sweet drink made with chocolate | I drink hot chocolate in winter.
lemonade | a sweet drink made with lemons | The children want lemonade.
cola | a sweet brown fizzy drink | Can I have a cola, please?
mineral water | water from under the ground, sold in bottles | A bottle of mineral water, please.
ice | water that is frozen and hard | Do you want ice in your drink?
bottle | a tall container for drinks | There is a bottle of milk in the fridge.
can | a metal container for drinks or food | He has a can of juice.
straw | a thin tube you drink through | The child drinks with a straw.
smoothie | a thick drink made of fruit | I make a banana smoothie.
herbal tea | tea made from plants and flowers | She drinks herbal tea at night.
drink | to take liquid into your mouth | Drink some water.
thirst | the feeling that you need a drink | Water is best for thirst.`),
  vb("a1b-numbers", "Big numbers and amounts", S, "I can use big numbers and amounts.", "Say the prices of five things you buy.", `
hundred | the number 100 | There are a hundred people here.
thousand | the number 1,000 | The car costs ten thousand euros.
million | the number 1,000,000 | A million people live in the city.
half | one of two equal parts | I want half of the cake.
dozen | twelve | I buy a dozen eggs.
number | a word or sign like 1, 2 or 3 | What is your phone number?
count | to say numbers in order | Count from one to ten.
plus | added to (+) | Two plus two is four.
minus | taken away (−) | Ten minus three is seven.
pair | two things of the same kind | I need a pair of socks.
many | a large number of | There are many books here.
few | not many | Few people come on Monday.`),
  vb("a1b-days-months", "Days and months", T, "I can say the days of the week and the months.", "Say your family's birthdays.", `
saturday | the day after Friday | We go shopping on Saturday.
sunday | the day after Saturday | On Sunday I rest.
february | the second month of the year | February is a short month.
march | the third month of the year | Spring starts in March.
may | the fifth month of the year | My birthday is in May.
june | the sixth month of the year | School finishes in June.
july | the seventh month of the year | July is very hot here.
september | the ninth month of the year | School starts in September.
october | the tenth month of the year | The leaves fall in October.
november | the eleventh month of the year | It rains a lot in November.
month | one of the twelve parts of a year | I visit my aunt every month.
date | the number of the day in a month | What's the date today?`),
  vb("a1b-time-words", "Time words", T, "I can talk about time.", "Describe your day with five time words.", `
today | this day | Today is Monday.
tomorrow | the day after today | See you tomorrow!
yesterday | the day before today | I was at home yesterday.
tonight | this evening or night | We go out tonight.
hour | sixty minutes | The film is two hours long.
minute | sixty seconds | Wait a minute, please.
second | a very short time; 60 make a minute | It takes a second.
week | seven days | I work five days a week.
year | twelve months | I am twenty years old.
afternoon | the time between lunch and evening | I study in the afternoon.
night | the time when it is dark | I sleep at night.
noon | twelve o'clock in the day | We meet at noon.`),
  vb("a1b-daily-verbs", "Everyday actions", T, "I can describe everyday actions.", "Say ten things you do every day.", `
eat | to put food in your mouth | We eat at seven.
shave | to cut hair off your face with a razor | My dad shaves every morning.
go | to move to a place | I go to work by bus.
come | to move towards the speaker | Come here, please.
have | to own something, or to eat or drink | I have breakfast at eight.
make | to create or prepare something | I make coffee every morning.
watch | to look at something for some time | We watch TV in the evening.
listen | to pay attention to a sound | I listen to music.
play | to do a game or sport | The kids play in the park.
work | to do a job | My mother works in a bank.
study | to learn about something | I study English every day.
rest | to stop and relax | I rest after lunch.`),
  vb("a1b-common-verbs", "Useful verbs", T, "I can use common verbs.", "Write five sentences with these verbs.", `
like | to enjoy something | I like chocolate.
love | to like very much | I love my family.
want | to wish to have something | I want a new phone.
need | to must have something | I need a pen.
know | to have information in your head | I know her name.
think | to have an idea or opinion | I think it's good.
see | to notice with your eyes | I can see the sea.
look | to turn your eyes towards something | Look at the board.
say | to speak words | Say hello to your mum.
tell | to give information to someone | Tell me your name.
ask | to say a question | Ask the teacher.
answer | to reply to a question | Answer the question, please.`),
  vb("a1b-movement-verbs", "Moving around", G, "I can describe how I move.", "Describe your way home with five verbs.", `
run | to move very fast on your feet | I run in the park.
jump | to push yourself into the air | The cat jumps on the table.
sit | to rest on a chair | Please sit down.
stand | to be on your feet | Stand up, please.
climb | to go up something using your hands and feet | Children like to climb trees.
fly | to move through the air | Birds fly in the sky.
ride | to sit on and control a bike or horse | I ride my bike to school.
drive | to make a car move | My father drives a taxi.
turn | to change direction | Turn left at the bank.
stop | to not move any more | The bus stops here.
cross | to go from one side to the other | Cross the road carefully.
fall | to go down quickly to the ground | Be careful, don't fall!`),
  vb("a1b-adjectives", "Common describing words", P, "I can describe things with common adjectives.", "Describe your home with six adjectives.", `
good | nice or of high quality | This is a good book.
bad | not good | The weather is bad today.
beautiful | very nice to look at | What a beautiful garden!
nice | pleasant | She is very nice.
long | big from one end to the other | It's a long road.
interesting | making you want to know more | This is an interesting book.
dirty | not clean | My shoes are dirty.
full | with no more space | The bus is full.
empty | with nothing inside | The box is empty.
quiet | with little noise | The library is quiet.
loud | with a lot of noise | The music is loud.
favourite | the one you like best | Blue is my favourite colour.`),
  vb("a1b-opposites", "Opposites", P, "I can use pairs of opposites.", "Write five pairs of opposites about your town.", `
bright | full of light | The kitchen is bright.
dark | with little light | It's dark at night.
rich | with a lot of money | He is a rich man.
poor | with little money | They are poor but happy.
wet | covered with water | My hair is wet.
dry | not wet | The clothes are dry now.
early | before the usual time | I get up early.
late | after the usual time | Sorry I'm late.
true | correct, not false | Is it true?
wrong | not correct | That's the wrong bus.
soft | not hard; nice to touch | The pillow is soft.
hard | not soft | The chair is hard.`),
  vb("a1b-sports", "Sports", F, "I can talk about sports.", "Say which sports you play and watch.", `
football | a game where two teams kick a ball | We play football on Fridays.
basketball | a game where you throw a ball into a high net | He is tall and plays basketball.
tennis | a game where you hit a ball over a net with a racket | Let's play tennis.
volleyball | a game where you hit a ball over a high net with your hands | We play volleyball on the beach.
swimming | the sport of moving through water | Swimming is good exercise.
running | the sport of moving fast on your feet | Running is free.
cycling | riding a bicycle as a sport | Cycling is popular here.
ball | a round object used in games | Throw the ball to me.
team | a group of people who play together | Our team is very good.
player | a person who plays a sport | He is a football player.
goal | a point in football, or the net | What a great goal!
sport | a game or activity like football | What's your favourite sport?`),
  vb("a1b-hobbies", "Hobbies", F, "I can talk about my hobbies.", "Describe two of your hobbies.", `
painting | making pictures with paint | My hobby is painting.
cooking | making food | I love cooking for my friends.
reading | looking at and understanding books | Reading is relaxing.
gardening | working in a garden | My mother likes gardening.
fishing | catching fish | My grandfather goes fishing.
photography | taking photos | Photography is my hobby.
guitar | a music instrument with strings | I play the guitar.
piano | a big music instrument with black and white keys | She plays the piano well.
film | a story you watch at the cinema or on TV | Let's watch a film.
book | pages with words that you read | This book is very good.
hobby | something you do for fun in your free time | Do you have a hobby?
free time | time when you are not working | What do you do in your free time?`),
  vb("a1b-town-places", "More places in town", G, "I can name places in a town.", "Say five places near your home.", `
café | a small place to buy drinks and snacks | Let's meet at the café.
restaurant | a place where you buy and eat meals | The restaurant is busy.
hotel | a building where you pay to sleep | Our hotel is near the beach.
museum | a building where you see old or special things | The museum is free on Sunday.
cinema | a place where you watch films | We go to the cinema on Friday.
school | a place where children learn | My school is big.
university | a place where you study after school | My sister is at university.
church | a building where Christians pray | There is an old church.
mosque | a building where Muslims pray | The mosque is beautiful.
market | a place where people sell food and things outside | I buy fruit at the market.
airport | a place where planes arrive and leave | The airport is far.
zoo | a place where people go to see wild animals | The kids love the zoo.`),
  vb("a1b-transport", "More transport", G, "I can talk about transport.", "Say how you travel to different places.", `
plane | a vehicle that flies | We go to London by plane.
boat | a small vehicle that moves on water | We take a boat to the island.
ship | a big boat | The ship is very big.
motorbike | a bike with an engine | He rides a motorbike.
underground | a train that runs under a city | Take the underground to the centre.
tram | an electric vehicle on rails in the street | The tram is fast.
ferry | a boat that carries people across water | The ferry leaves every hour.
road | a way for cars | This road is very busy.
traffic light | lights that tell cars when to stop and go | Stop at the red traffic light.
map | a picture that shows where places are | Look at the map.
seat | something you sit on | Is this seat free?
passenger | a person who travels in a vehicle | The bus has twenty passengers.`),
  vb("a1b-countries", "Countries and nationalities", P, "I can say countries and nationalities.", "Say where your friends are from.", `
turkey | a country between Europe and Asia | I live in Turkey.
turkish | from Turkey | She is Turkish.
germany | a country in central Europe | Berlin is in Germany.
german | from Germany | He is German.
france | a country in western Europe | Paris is in France.
french | from France, or the language | I speak a little French.
spain | a country in south-west Europe | We go to Spain in summer.
spanish | from Spain, or the language | Spanish food is great.
italy | a country in southern Europe | Rome is in Italy.
italian | from Italy | I like Italian food.
america | the United States, or the continent | My cousin lives in America.
nationality | the country you belong to | What's your nationality?`),
  vb("a1b-languages", "Languages and speaking", P, "I can talk about languages I speak.", "Say which languages you speak and how well.", `
language | the words people use to speak and write | I speak two languages.
word | a group of letters with a meaning | What does this word mean?
letter | a sign like A or B, or a message on paper | The letter A is the first.
sentence | a group of words with a complete meaning | Write a sentence.
speak | to say words | I speak English.
understand | to know the meaning | I don't understand.
spell | to say the letters of a word | How do you spell it?
learn | to get knowledge or a skill | I learn English at school.
arabic | the language of many countries in the Middle East | She speaks Arabic.
russian | the language of Russia | Russian has a different alphabet.
chinese | the language of China | Chinese is difficult for me.
dictionary | a book that tells you what words mean | Use a dictionary.`),
  vb("a1b-more-jobs", "More jobs", T, "I can name more jobs.", "Say what job you want and why.", `
teacher's assistant | a person who helps a teacher in class | The teacher's assistant helps the children.
pilot | a person who flies a plane | My uncle is a pilot.
dentist | a doctor for your teeth | I see the dentist every year.
vet | a doctor for animals | The vet looks at our dog.
baker | a person who makes bread and cakes | The baker starts work at five.
cleaner | a person whose job is to clean | The cleaner comes on Monday.
builder | a person who builds houses | The builders are working.
mechanic | a person who repairs cars | The mechanic fixes my car.
singer | a person who sings | She is a famous singer.
artist | a person who paints or makes art | The artist sells his pictures.
secretary | a person who works in an office and answers phones | The secretary answers the phone.
job | the work you do for money | What's your job?`),
  vb("a1b-more-animals", "Wild animals", F, "I can name wild animals.", "Say which animals live in your country.", `
lion | a big wild cat from Africa | The lion is sleeping.
tiger | a big wild cat with stripes | Tigers are orange and black.
elephant | a very big grey animal with a long nose | Elephants are very big.
monkey | an animal that climbs trees | The monkey eats a banana.
bear | a big heavy animal with thick fur | Bears like honey.
snake | a long animal with no legs | Be careful, there's a snake!
shark | a big dangerous fish with sharp teeth | Sharks live in the sea.
mouse | a very small animal with a long tail | The cat sees a mouse.
frog | a small green animal that jumps | The frog is in the pond.
giraffe | a tall animal with a very long neck | Giraffes eat leaves from trees.
zebra | an African horse with black and white stripes | Zebras live in Africa.
wolf | a wild animal like a big dog | Wolves live in forests.`),
  vb("a1b-nature", "Nature", F, "I can name things in nature.", "Describe a place in nature you like.", `
tree | a tall plant with a trunk and branches | There is a big tree in our garden.
flower | the pretty coloured part of a plant | She gives me flowers.
grass | the green plant that covers fields | The grass is wet.
sea | a big area of salty water | We swim in the sea.
river | water that moves across the land | The river is long.
lake | a big area of water with land around it | We walk around the lake.
mountain | a very high hill | The mountain is covered in snow.
sky | the space above the earth | The sky is blue.
sun | the big star that gives us light | The sun is hot today.
moon | the round thing in the sky at night | The moon is bright.
star | a small bright light in the night sky | I can see the stars.
island | land with water all around it | We visit a small island.`),
  vb("a1b-weather", "More weather", F, "I can talk about the weather.", "Describe the weather today and yesterday.", `
rain | water that falls from the sky | I love the sound of rain.
snow | soft white frozen water from the sky | There is snow on the cars.
wind | air that moves | The wind is strong today.
cloud | a white or grey shape in the sky | There are no clouds today.
weather | how hot, cold, wet or dry it is | The weather is nice.
umbrella | a thing you hold over your head in the rain | Take an umbrella.
snowy | with a lot of snow | It's a snowy day.
foggy | with thick cloud near the ground | It's foggy this morning.
sunshine | light from the sun | We sit in the sunshine.
rainbow | a curve of colours in the sky | Look, a rainbow!
hot weather | weather when it is very warm | I don't like hot weather.
season | spring, summer, autumn or winter | My favourite season is spring.`),
  vb("a1b-feelings-more", "More feelings", F, "I can say how I feel.", "Say how you feel today and why.", `
fine | well; OK | I'm fine, thank you.
ill | not well | I'm ill today.
well | healthy | I don't feel well.
nervous | a little afraid about something | I'm nervous before exams.
lonely | sad because you are alone | He feels lonely at night.
busy | with a lot to do | I'm very busy today.
calm | quiet and not worried | She is always calm.
glad | happy about something | I'm glad you are here.
afraid | scared | I'm afraid of dogs.
hurt | to feel pain | My leg hurts.
cry | to have tears from your eyes | The baby cries at night.
laugh | to make a happy sound when something is funny | We laugh a lot.`),
  vb("a1b-school-things", "School and class", T, "I can talk about my class.", "Describe your classroom.", `
classroom | a room where students learn | Our classroom is big.
lesson | a time when you learn something | The lesson starts at nine.
test | a short exam | We have a test on Friday.
exam | an important test | I have an English exam.
question | something you ask | Can I ask a question?
pencil case | a small bag for pens and pencils | My pencil case is blue.
backpack | a bag you carry on your back | Put your books in your backpack.
scissors | a tool with two blades for cutting paper | Cut the paper with scissors.
glue | a thing that makes paper stick | We need glue for this.
paper | thin material you write on | Take a piece of paper.
class | a group of students who learn together | There are 20 students in my class.
break time | a short rest between lessons | We play football at break time.`),
  vb("a1b-shopping", "At the shop", S, "I can do simple shopping.", "Act out buying three things.", `
money | coins and paper you use to buy things | I don't have any money.
euro | money used in many European countries | It costs five euros.
dollar | money used in the USA and other countries | The ticket is ten dollars.
pay | to give money for something | I pay by card.
cost | to have a price | How much does it cost?
change | money you get back when you pay too much | Here's your change.
basket | a container you carry things in when shopping | Take a basket.
trolley | a big container with wheels in a supermarket | The trolley is full.
till | the place in a shop where you pay | Pay at the till.
queue | a line of people waiting | There is a long queue.
closed | not open for customers | The bank is closed on Sunday.
sale | a time when things are cheaper | There's a sale today.`),
  vb("a1b-restaurant", "At a restaurant", S, "I can order food in a restaurant.", "Order a meal and ask for the bill.", `
menu | a list of food in a restaurant | Can I see the menu?
order | to ask for food or drink | Are you ready to order?
starter | a small dish before the main meal | I'd like soup as a starter.
main course | the biggest dish of a meal | For the main course, chicken please.
dessert | sweet food after a meal | Ice cream for dessert.
bill | the paper that shows how much to pay | Can we have the bill?
tip | extra money for the waiter | We leave a tip.
napkin | a piece of paper or cloth to clean your mouth | Can I have a napkin?
ice cream | a cold sweet food | Chocolate ice cream, please.
delicious | very good to eat | This soup is delicious.
spicy | with a hot taste | The food is very spicy.
vegetarian | not eating meat | Do you have vegetarian food?`),
  vb("a1b-health", "When you are ill", F, "I can say what's wrong when I'm ill.", "Tell a doctor how you feel.", `
medicine | something you take to get better | Take this medicine twice a day.
pill | a small medicine you swallow | Take one pill after lunch.
fever | a high body temperature | The child has a fever.
toothache | pain in a tooth | I have toothache.
stomach ache | pain in your stomach | He has a stomach ache.
cut | a small wound from something sharp | I have a cut on my finger.
plaster | a small piece of material to cover a cut | Put a plaster on it.
sick | ill; or feeling you will vomit | I feel sick.
ambulance | a vehicle that takes ill people to hospital | Call an ambulance!
patient | a person who sees a doctor | The patient is waiting.
healthy | not ill; good for you | Fruit is healthy.
better | less ill than before | I feel better today.`),
  vb("a1b-technology", "Simple technology", F, "I can talk about my phone and computer.", "Say how you use your phone every day.", `
laptop | a small computer you can carry | I work on my laptop.
tablet | a flat computer with a touch screen | The kids watch films on the tablet.
mobile phone | a phone you carry with you | My mobile phone is new.
camera | a machine for taking photos | I have a good camera.
headphones | things you wear on your ears to listen | I wear headphones on the bus.
printer | a machine that puts words on paper | The printer isn't working.
website | pages on the internet | Look at our website.
video | moving pictures you watch on a screen | Watch this funny video.
call | to phone someone | Call me tonight.
text | a short written message on a phone | Send me a text.
online | on the internet | I buy books online.
turn on | to start a machine | Turn on the computer.`),
  vb("a1b-holidays", "Holidays", G, "I can talk about holidays.", "Describe your favourite holiday place.", `
holiday | time when you don't work or go to school | We go on holiday in August.
beach | sand next to the sea | We play on the beach.
sand | very small grains on beaches | The sand is hot.
suitcase | a big bag for clothes when you travel | My suitcase is heavy.
passport | a document you need to travel to other countries | Don't forget your passport.
visit | to go to see a place or person | We visit Rome.
travel | to go to another place | I like to travel.
trip | a short journey | We have a school trip.
tourist | a person who visits a place on holiday | There are many tourists here.
postcard | a card with a picture you send from holiday | Send me a postcard.
sunglasses | dark glasses for the sun | Wear your sunglasses.
swimsuit | clothes you wear to swim | Pack your swimsuit.`),
  vb("a1b-celebrations", "Celebrations", F, "I can talk about birthdays and parties.", "Describe your last birthday.", `
birthday | the day you were born, each year | Happy birthday!
party | a time when people meet to have fun | Come to my party!
present | something you give someone | This present is for you.
candle | wax with a string that you burn for light | Blow out the candles.
fireworks | bright lights that explode in the sky | We watch the fireworks.
balloon | a coloured rubber bag filled with air | The room is full of balloons.
wedding | the day two people get married | The wedding is in June.
holiday season | a time of the year with festivals | Shops are busy in the holiday season.
guest | a person you invite | We have ten guests.
gift | a present | Thank you for the gift.
festival | a special day or time when people celebrate | The festival is in the summer.
congratulations | words you say when someone does something good | Congratulations on your new job!`),
  vb("a1b-small-words", "Small useful words", P, "I can use small everyday words.", "Use these words in five short sentences.", `
here | in this place | Come here.
there | in that place | The bank is there.
now | at this time | I'm busy now.
always | every time | I always walk to work.
sometimes | not always | Sometimes I take the bus.
never | at no time | I never drink coffee.
very | a lot | It's very cold.
too | also | I like it too.
again | one more time | Say it again, please.
together | with each other | We eat together.
please | a polite word when you ask for something | A coffee, please.
thank you | words to show you are grateful | Thank you for your help.`),
];
