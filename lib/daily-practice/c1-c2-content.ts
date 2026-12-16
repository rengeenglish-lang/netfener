import type { PracticeLevelContent } from "./content";

type AdvancedContent = Record<string, Record<"C1" | "C2", PracticeLevelContent>>;
const q = (prompt: string, options: [string, string, string, string], answer: number, explanation: string) => ({ prompt, options, answer, explanation });
const v = (word: string, meaning: string, example: string) => ({ word, meaning, example });

export const c1c2Content: AdvancedContent = {
  "the-blue-shopping-bag": {
    C1: {
      paragraphs: [
        "Mina regarded the Saturday market as an errand to be completed rather than a place to linger. She had lived nearby for two years, yet knew the stallholders better than the people on her street. That morning, while discussing a cheese with its seller, she set her blue shopping bag on a chair. An older man left an almost identical one beside it. Distracted, Mina picked up his and headed home.",
        "The discovery in her kitchen was disconcerting: three novels and a small plant had somehow replaced her tomatoes, bread and cheese. Inside one novel, a handwritten name and address offered a straightforward solution. The owner lived four doors away. It struck her as absurd that a misplaced bag should tell her more about a neighbour than two years of polite nodding had.",
        "Mr Deniz opened the door holding her groceries. Rather than appear irritated, he seemed delighted that the mystery had resolved itself. Over tea, he explained that the novels were for his reading group. Mina admitted she had been meaning to read more but kept putting it off. He invited her to the next meeting, making it clear that finishing the book was optional.",
        "Before she left, he insisted she keep the plant. They also agreed to visit the market together the following week. Walking those few doors home, Mina realised that she had often mistaken familiarity with a neighbourhood for belonging to it. The bag had been returned; something less tangible had quietly changed hands as well."
      ],
      vocabulary: [
        v("linger", "Stay somewhere longer than necessary, often because it is pleasant.", "We lingered outside the café after lunch."),
        v("disconcerting", "Causing uncertainty or mild unease.", "It was disconcerting to hear my name in an unfamiliar room."),
        v("putting it off", "Delaying something you intend or need to do.", "She kept putting off the difficult conversation."),
        v("familiarity", "Knowledge gained through repeated contact or experience.", "Familiarity with a place does not guarantee friendship."),
        v("tangible", "Clearly identifiable or capable of being touched or measured.", "The project brought tangible benefits to residents.")
      ],
      questions: [
        q("What does Mina's initial attitude to the market suggest?", ["She enjoys long conversations there.", "She approaches it as a task to finish.", "She dislikes the food on sale.", "She is searching for new friends."], 1, "She regards it as an errand rather than somewhere to linger, indicating a practical, hurried approach."),
        q("Why is the owner's address particularly striking to Mina?", ["It is written in a foreign language.", "It is the address of a cheese stall.", "It reveals how little she knows a close neighbour.", "It proves that someone followed her."], 2, "He lives four doors away, but she has learned little about him through two years of nodding."),
        q("How does Mr Deniz respond to the mix-up?", ["With amusement and hospitality", "With suspicion and resentment", "With indifference and silence", "With embarrassment about his reading"], 0, "He seems delighted, invites Mina for tea and includes her in his reading group."),
        q("Why mention that finishing the book is optional?", ["To criticise Mina's reading habits", "To cancel the reading group", "To suggest the novels are unimportant", "To make joining feel less demanding"], 3, "His reassurance lowers the barrier to joining and makes the invitation welcoming."),
        q("What does 'kept putting it off' refer to?", ["Returning the groceries", "Reading more regularly", "Watering the plant", "Visiting the cheese seller"], 1, "Mina says she had intended to read more but repeatedly delayed doing so."),
        q("Which word best describes the narrator's view of Mina's discovery?", ["Mocking", "Alarmist", "Reflective", "Accusatory"], 2, "The narrative uses the incident to reflect on the difference between knowing a place and belonging."),
        q("What is implied by 'something less tangible' changing hands?", ["A new personal connection developed.", "Money was secretly exchanged.", "The plant was never returned.", "Mina lost another possession."], 0, "The ending contrasts the physical exchange with the less concrete development of friendship."),
        q("Complete: 'Had she checked the bag, she ___ the mistake sooner.'", ["will notice", "would notice", "has noticed", "would have noticed"], 3, "An inverted third conditional uses had + past participle and would have + past participle."),
        q("Which meaning of 'struck her as absurd' fits the context?", ["Caused her physical harm", "Seemed ridiculous to her", "Made her forget the address", "Persuaded her to stay home"], 1, "Something strikes someone as absurd when it seems illogical or ridiculous to them."),
        q("Which statement best captures Mina's change?", ["She decides to avoid busy markets.", "She replaces reading with gardening.", "She begins to distinguish proximity from connection.", "She concludes that neighbours cannot be trusted."], 2, "Her final reflection recognises that living near people is different from forming relationships with them.")
      ],
      sentences: [
        "The owner lived four doors away.",
        "Rather than appear irritated, he seemed delighted that the mystery had resolved itself.",
        "Mina admitted she had been meaning to read more but kept putting it off.",
        "Before she left, he insisted she keep the plant.",
        "The bag had been returned; something less tangible had quietly changed hands as well."
      ]
    },
    C2: {
      paragraphs: [
        "For Mina, the Saturday market was a carefully managed interruption to the weekend: tomatoes, bread, cheese, then home before the crowds. Although she could recognise most of the faces on her street, recognition had rarely ripened into conversation. At the cheese stall, engrossed in the seller's account of a new variety, she left her blue bag beside an older customer's near-identical one. The mistake that followed was hardly remarkable. Its consequences were less predictable.",
        "At home, three novels and a modest green plant emerged where lunch ought to have been. An inscription in one book supplied a name and an address four doors from her own. She paused over this proximity. For two years, she and the bag's owner had presumably conducted parallel lives, exchanging nods that acknowledged one another without inviting anything further. Now a trivial lapse of attention had furnished a reason to knock.",
        "Mr Deniz answered with her groceries in his hand and an expression of relief that quickly gave way to amusement. Tea was proposed before either could make much of an apology. The books, he explained, were for a reading group whose discussions tended to outlast its members' good intentions about finishing the novel. Mina laughed. She had been waiting for a less busy season in which to read, a season that, on reflection, never seemed to arrive.",
        "His invitation was casual enough to be declined without awkwardness, which made accepting it easier. When she stood to leave, he pressed the plant on her, and they arranged to do their shopping together next Saturday. Back in her kitchen, Mina placed it on the windowsill. Nothing about the street had altered, yet it no longer seemed populated entirely by strangers. A routine had been disrupted, and she found herself unexpectedly grateful for the breach."
      ],
      vocabulary: [
        v("engrossed", "Giving something your full attention.", "Engrossed in the discussion, he missed the announcement."),
        v("furnished", "Provided something useful or necessary; here, supplied a reason.", "The discovery furnished an opportunity to reconsider the plan."),
        v("proximity", "Closeness in distance, time or relationship.", "Physical proximity alone did not make them friends."),
        v("pressed the plant on her", "Urged her to accept the plant as a gift.", "Our host pressed a basket of fruit on us as we left."),
        v("breach", "A break in an established pattern, agreement or boundary.", "The unexpected visit was a welcome breach of routine.")
      ],
      questions: [
        q("What does 'recognition had rarely ripened into conversation' convey?", ["Mina often forgot her neighbours.", "Her neighbours actively avoided her.", "Knowing faces had seldom developed into personal interaction.", "The street had only recently been built."], 2, "Ripened metaphorically describes recognition developing into a fuller social relationship."),
        q("What is the function of the two short sentences ending the first paragraph?", ["They distinguish an ordinary mistake from its unexpected outcome.", "They reveal that Mina deliberately swapped the bags.", "They question the accuracy of the narrator.", "They announce that the story has ended."], 0, "The contrast between an unremarkable mistake and unpredictable consequences prepares the reader for change."),
        q("What does 'parallel lives' emphasise?", ["The neighbours have identical jobs.", "The neighbours know everything about each other.", "The neighbours frequently travel together.", "They live close together while remaining socially separate."], 3, "Parallel suggests lives running alongside each other without meaningfully intersecting."),
        q("What gently humorous observation is made about the reading group?", ["Its members never discuss books.", "Its discussions last longer than members' resolve to finish the book.", "It only meets in the market.", "Its members compete to read fastest."], 1, "The sentence playfully contrasts long discussions with good intentions that do not always result in finished books."),
        q("Why does the casual wording make Mr Deniz's invitation appealing?", ["It guarantees Mina will enjoy the book.", "It gives Mina a reason to apologise again.", "It allows acceptance without a sense of social pressure.", "It prevents Mina from ever declining."], 2, "Being free to decline without awkwardness makes the invitation feel generous rather than demanding."),
        q("What does Mina recognise about the 'less busy season'?", ["Waiting for ideal conditions has become a form of postponement.", "Winter will provide a definite solution.", "Her work has already become easier.", "The reading group only operates in summer."], 0, "Her reflection that this season never arrives reveals the weakness in her repeated excuse."),
        q("Which description best fits the story's tone?", ["Bitter and confrontational", "Detached and clinical", "Triumphant and extravagant", "Wry and quietly affectionate"], 3, "Gentle humour about routines and reading is combined with a restrained, warm account of connection."),
        q("In the final sentence, 'the breach' refers primarily to what?", ["Damage to Mina's bag", "An interruption of her established routine", "A disagreement with the seller", "A broken promise to Mr Deniz"], 1, "The preceding clause says a routine had been disrupted; breach names that disruption."),
        q("Which sentence correctly preserves the meaning of 'Tea was proposed before either could make much of an apology'?", ["Neither apologised because tea was forbidden.", "They apologised at length before considering tea.", "The offer of tea quickly displaced any extended apologies.", "Tea was offered only after an argument ended."], 2, "Before either could make much of an apology means hospitality came before prolonged apologising."),
        q("Why does the narrator say that nothing about the street had altered?", ["To highlight a change in Mina's perception rather than the physical setting", "To deny that the meeting had any effect", "To suggest Mina imagined the invitation", "To explain why the address was incorrect"], 0, "The street is physically unchanged, while Mina's sense of its inhabitants has become warmer.")
      ],
      sentences: [
        "The mistake that followed was hardly remarkable.",
        "Its consequences were less predictable.",
        "Now a trivial lapse of attention had furnished a reason to knock.",
        "His invitation was casual enough to be declined without awkwardness, which made accepting it easier.",
        "A routine had been disrupted, and she found herself unexpectedly grateful for the breach."
      ]
    }
  },
  "a-different-platform": {
    C1: {
      paragraphs: [
        "Leo had allowed himself exactly enough time to buy coffee before the eleven o'clock train to his sister's town. Standing on platform two, he was congratulating himself on an unusually well-organised morning when an announcement interrupted him. His service would now leave from platform five. He looked for a direct route across, only to discover that the nearest staircase led to a closed passage.",
        "For a moment, the change seemed disproportionately irritating. He had planned the journey carefully; surely the station could keep to its part of the arrangement. A woman in a yellow jacket noticed him studying the signs and pointed towards a footbridge farther along the platform. She was catching the same train and suggested they walk together. Her unhurried manner did more to reassure him than the departure board had.",
        "They reached platform five with several minutes to spare. As they waited, she mentioned a free photography exhibition near the street where his sister lived. It featured pictures of everyday journeys, including the station they had just crossed. Leo had intended to spend the afternoon in a familiar café, but the coincidence appealed to him. He sent his sister the exhibition details instead.",
        "Later, standing together before a photograph of an almost empty platform, they tried to identify where the camera had been placed. His sister said she had passed the gallery dozens of times without noticing it. Leo thought of his annoyance that morning. The change had not improved his timetable, but it had widened the day in a way he could never have planned."
      ],
      vocabulary: [
        v("disproportionately", "To a degree that is too large or small in relation to something else.", "The small delay made him disproportionately anxious."),
        v("unhurried", "Calm and not rushed.", "Her unhurried explanation made the directions clear."),
        v("with several minutes to spare", "With several minutes remaining before the deadline.", "We arrived with several minutes to spare."),
        v("coincidence", "An unexpected connection between events that were not planned together.", "By coincidence, we had booked the same train."),
        v("widened", "Expanded or increased; here, made an experience more varied.", "The conversation widened her understanding of the city.")
      ],
      questions: [
        q("What initially threatens Leo's sense of an organised morning?", ["His sister cancels the visit.", "The coffee stall closes.", "The train's departure platform changes.", "He buys a ticket for the wrong town."], 2, "The announcement transfers his train from platform two to platform five."),
        q("What does Leo's expectation that the station 'keep to its part' reveal?", ["He temporarily treats his private plan as an agreement others should honour.", "He works for the railway.", "He has an official agreement with the station.", "He knows the announcement is incorrect."], 0, "His irritation reflects an unrealistic expectation that the station should fit his carefully made plan."),
        q("Why is the woman able to guide him confidently?", ["She owns the gallery.", "She has spoken to his sister.", "She knows the train driver personally.", "She is heading for the same train."], 3, "She is catching the same service and directs him to the footbridge."),
        q("What is especially reassuring about the woman?", ["Her expensive jacket", "Her calm manner", "Her promise to delay the train", "Her knowledge of Leo's name"], 1, "The narrator specifically says her unhurried manner reassures him."),
        q("Why does the exhibition appeal to Leo?", ["It sells discounted tickets.", "It replaces a cancelled family event.", "Its subject unexpectedly connects with his own morning.", "It is inside the coffee stall."], 2, "Pictures of journeys, including that station, create a coincidence with his experience."),
        q("What does 'with several minutes to spare' mean?", ["Before departure, with time left", "After the train has departed", "Without knowing the time", "Only because the train is cancelled"], 0, "To have time to spare means to finish or arrive before the time available runs out."),
        q("What does the sister's comment suggest?", ["She dislikes photography.", "She has already seen the exhibition.", "The gallery recently moved.", "Familiar places can contain overlooked opportunities."], 3, "She has passed the gallery many times but never noticed it."),
        q("Complete: 'If the platform had not changed, Leo might not ___ about the exhibition.'", ["hear", "have heard", "had heard", "hearing"], 1, "Might not have + past participle describes a possible alternative outcome in the past."),
        q("Which word best characterises the final paragraph?", ["Hostile", "Indifferent", "Reflective", "Urgent"], 2, "Leo considers how an unwelcome disruption led to an unplanned experience."),
        q("What does 'widened the day' suggest?", ["The change added a new and worthwhile experience.", "The train journey lasted twice as long.", "Leo altered every part of his timetable.", "The exhibition occupied a larger building."], 0, "The metaphor describes enrichment of his day, rather than a literal change in its length.")
      ],
      sentences: [
        "His service would now leave from platform five.",
        "Her unhurried manner did more to reassure him than the departure board had.",
        "They reached platform five with several minutes to spare.",
        "He sent his sister the exhibition details instead.",
        "The change had not improved his timetable, but it had widened the day in a way he could never have planned."
      ]
    },
    C2: {
      paragraphs: [
        "By the time Leo reached platform two, his morning had achieved the pleasing neatness of a plan successfully executed. Coffee purchased, ticket located, eleven o'clock service apparently on schedule: there was little left to do but wait. The announcement transferring his train to platform five therefore struck him as an affront out of all proportion to the inconvenience. Having organised himself, he felt vaguely entitled to a corresponding degree of order from the railway.",
        "The most obvious staircase led to a passage closed for maintenance. As he reconsidered the signs, a woman in a yellow jacket asked whether he was trying to reach the same train as she was. The footbridge was farther down, she explained; they had plenty of time. Leo followed, embarrassed by how readily her composure unsettled his own certainty that the situation was a crisis. They arrived before boarding had begun.",
        "Waiting beside him, she mentioned a free photography exhibition close to his sister's flat. One image showed this very station, stripped of its usual crowds. He had already imagined the afternoon taking its customary shape: lunch, then the café they always visited. Yet the suggestion lodged in his mind, helped, perhaps, by the fact that it came from someone who had just made an unfamiliar route seem simple. He messaged his sister.",
        "At the gallery that afternoon, they lingered before the station photograph. His sister recognised the building but could not place the viewpoint. She had walked past the exhibition entrance often enough to stop seeing it. Leo found this oddly compatible with his own morning: both of them had been following familiar lines that excluded perfectly accessible alternatives. The platform change remained an inconvenience. He did not need to pretend otherwise to appreciate where it had led."
      ],
      vocabulary: [
        v("affront", "An action experienced as an insult or a challenge to dignity.", "He treated the minor correction as a personal affront."),
        v("composure", "Calmness and control of one's emotions.", "She retained her composure throughout the delay."),
        v("entitled", "Believing oneself to have a right to something.", "He felt entitled to an explanation for the cancellation."),
        v("lodged in his mind", "Remained fixed in his thoughts.", "One phrase from the conversation lodged in her mind."),
        v("compatible", "Able to exist together without contradiction.", "The two explanations are compatible rather than mutually exclusive.")
      ],
      questions: [
        q("What is implied by the checklist-like opening?", ["Leo has never travelled before.", "Leo measures success partly through orderly execution of plans.", "The train has already departed.", "Leo is deliberately missing his appointment."], 1, "The neat inventory of completed tasks establishes his satisfaction with a controlled, predictable morning."),
        q("How does the narrator view Leo's initial annoyance?", ["As wholly justified by a major emergency", "As proof that the railway is dishonest", "As amusingly excessive relative to the problem", "As too slight to affect his behaviour"], 2, "Affront and out of all proportion gently expose the excess in his response."),
        q("What does the woman's composure make Leo question?", ["His assumption that the change constitutes a crisis", "Whether the gallery charges an entrance fee", "Whether his sister still lives in town", "His decision to buy a train ticket"], 0, "Her calm makes him embarrassed by his certainty that the situation is urgent and difficult."),
        q("Why might her exhibition suggestion carry particular weight?", ["She claims to be the photographer.", "She insists that Leo must attend.", "She offers to pay for the visit.", "Her practical help has already established her credibility."], 3, "The narrator links his receptiveness to her having just made an unfamiliar route manageable."),
        q("What does 'its customary shape' describe?", ["The physical layout of the gallery", "The familiar pattern of visits to his sister", "The design of platform five", "The dimensions of the photograph"], 1, "Lunch followed by their usual café forms the established pattern of the afternoon."),
        q("What is suggested by 'walked past ... often enough to stop seeing it'?", ["The entrance was permanently hidden.", "The exhibition was closed each time.", "Habit can reduce attention to what is nearby.", "His sister had forgotten how to walk there."], 2, "Repeated exposure can make something so familiar that it is no longer consciously noticed."),
        q("What links Leo's morning with his sister's experience?", ["Both overlook alternatives while following familiar routines.", "Both are unable to read signs.", "Both intend to become photographers.", "Both miss the same train."], 0, "Leo identifies their shared tendency to follow familiar lines that exclude available alternatives."),
        q("Which sentence best preserves the final two sentences' nuance?", ["Every inconvenience is secretly beneficial.", "The positive outcome proves there was no inconvenience.", "Leo remains too angry to value the visit.", "Leo can value the outcome without denying the inconvenience."], 3, "The ending allows inconvenience and appreciation to coexist instead of rewriting the disruption as entirely good."),
        q("What does 'stripped of its usual crowds' mean in the description of the photograph?", ["The crowds are criticised in a caption.", "The station is shown without its normal groups of people.", "The photograph has been physically torn.", "The station has been demolished."], 1, "Stripped of figuratively means presented without something normally associated with the subject."),
        q("Which construction expresses a similar past counterfactual correctly?", ["Had she not helped, he would not have listen.", "Were she helped, he would listened.", "Had she not helped, he might have remained anxious.", "If she did not help, he had remained anxious."], 2, "Had she not helped is an inverted past counterfactual; might have remained gives its possible past consequence.")
      ],
      sentences: [
        "They arrived before boarding had begun.",
        "He messaged his sister.",
        "His sister recognised the building but could not place the viewpoint.",
        "The platform change remained an inconvenience.",
        "He did not need to pretend otherwise to appreciate where it had led."
      ]
    }
  },
  "soup-for-three": {
    C1: {
      paragraphs: [
        "Nora had bought enough ingredients to follow a soup recipe precisely, then lost the scrap of paper on which she had written it. There were carrots, an onion, spinach and a packet of lentils on the counter. She briefly considered ordering food instead. Cooking without instructions seemed unnecessarily risky, especially as her friend Ali was coming for lunch. Still, none of the ingredients looked particularly threatening.",
        "She softened the onion, chopped the carrots and added the lentils with water. When Ali arrived carrying bread, he found her tasting the soup with a doubtful expression. It was perfectly edible, she said, but it lacked something she could not name. He suggested lemon juice. A small squeeze made the flavours seem clearer, although Nora could not have explained why. She stirred in the spinach just before turning off the heat.",
        "A knock interrupted their preparations. Their neighbour had come to ask whether they knew a plumber: her kitchen tap had broken, leaving her unable to cook the lunch she had planned. Nora gave her a number, then looked at the large pan. There was more than enough soup. The invitation to stay was almost an afterthought, but the neighbour accepted with unmistakable relief.",
        "They ate with the bread Ali had brought, discussing everything from unreliable taps to favourite winter meals. Nora later realised that she had spent most of the morning worrying about producing the correct dish for two people. What mattered, in the end, was noticing that she could make room for a third. She wrote down the ingredients afterwards, leaving the quantities deliberately approximate."
      ],
      vocabulary: [
        v("edible", "Suitable or safe to eat, without necessarily being especially enjoyable.", "The cake was edible, though rather dry."),
        v("lacked", "Did not have something needed or desirable.", "The proposal was promising but lacked detail."),
        v("afterthought", "An idea or action added after the main decision has been made.", "The extra invitation was an afterthought."),
        v("unmistakable", "So clear that it cannot easily be misunderstood.", "There was unmistakable relief in her voice."),
        v("approximate", "Close to the correct amount or detail, without being exact.", "Please give an approximate arrival time.")
      ],
      questions: [
        q("Why is Nora initially reluctant to cook?", ["She cannot find the recipe she intended to follow.", "Ali has said he dislikes soup.", "The vegetables have spoiled.", "The kitchen tap is broken."], 0, "She has lost her written recipe and lacks confidence cooking without exact instructions."),
        q("What is humorous about 'none of the ingredients looked particularly threatening'?", ["The ingredients actually attack Nora.", "It reveals that Ali is afraid of carrots.", "It lightly challenges Nora's exaggerated fear of improvising.", "It warns that the lentils are dangerous."], 2, "The narrator treats ordinary ingredients as if they might pose a threat, gently mocking her anxiety."),
        q("How does Ali improve the soup?", ["He replaces the lentils.", "He adds cream.", "He removes the carrots.", "He suggests a little lemon juice."], 3, "A small squeeze of lemon makes the flavours seem clearer."),
        q("Why has the neighbour come to the door?", ["To return a recipe", "To ask for help finding a plumber", "To complain about cooking smells", "To bring spinach"], 1, "Her kitchen tap has broken and she asks whether they know a plumber."),
        q("What prompts Nora to offer the neighbour lunch?", ["Ali insists that she should.", "The neighbour demands food.", "Nora notices that the pan contains plenty of soup.", "The plumber refuses to come."], 2, "Looking at the large pan makes Nora realise she has more than enough to share."),
        q("What does 'almost an afterthought' imply about the invitation?", ["It arises spontaneously rather than from the original plan.", "Nora does not mean it sincerely.", "It is offered several days later.", "The neighbour has already eaten."], 0, "The invitation is an unplanned addition, but the neighbour's acceptance shows it matters."),
        q("Which event occurs last during cooking?", ["Nora softens the onion.", "Nora chops the carrots.", "Nora adds lentils and water.", "Nora stirs in the spinach."], 3, "The spinach goes in just before she turns off the heat."),
        q("Complete: 'By the time the neighbour arrived, Nora ___ enough soup for everyone.'", ["makes", "had made", "has making", "would making"], 1, "The past perfect marks the cooking as completed before the neighbour's arrival."),
        q("Why does Nora leave the quantities approximate in her notes?", ["She has lost the ingredients again.", "Ali refuses to tell her what he added.", "She has become more comfortable with flexible cooking.", "She intends to prevent anyone using the recipe."], 2, "Her deliberate lack of precision reflects the confidence and openness gained through improvising."),
        q("What does the ending primarily value?", ["Hospitality and responsiveness over perfect adherence to a plan", "Expensive ingredients over simple ones", "Cooking alone over eating with others", "Avoiding neighbours who need help"], 0, "Nora discovers that making room for another person matters more than producing an exact planned dish.")
      ],
      sentences: [
        "Cooking without instructions seemed unnecessarily risky, especially as her friend Ali was coming for lunch.",
        "He suggested lemon juice.",
        "There was more than enough soup.",
        "What mattered, in the end, was noticing that she could make room for a third.",
        "She wrote down the ingredients afterwards, leaving the quantities deliberately approximate."
      ]
    },
    C2: {
      paragraphs: [
        "The missing recipe had acquired an authority, in Nora's mind, that its contents scarcely deserved. She remembered carrots, onion, spinach and lentils; she had all four. What she lacked were the reassuring quantities and numbered instructions that would absolve her of having to judge anything herself. With Ali due for lunch, the temptation to order food was considerable. Instead, she put the onion in a pan and accepted that lunch might involve a few decisions.",
        "By the time he arrived with a loaf of bread, the soup was cooked but, to Nora's palate, curiously unresolved. Nothing was wrong with it. Nothing quite brought it together either. Ali suggested lemon. She added a little, tasted again, and found the difference disproportionate to the intervention. It was an adjustment rather than a rescue, a distinction she was unexpectedly pleased to make. The spinach went in at the end, retaining its colour.",
        "Their neighbour knocked while they were setting the table. A broken kitchen tap had left her afternoon plans in disarray, and she wanted the number of a reliable plumber. Nora found it, then noticed that the neighbour was still holding a shopping bag. The lunch she had intended to cook was in it. There was a pause in which offering advice seemed to Nora a strangely incomplete response. She fetched another bowl.",
        "The three of them ate soup and bread while the neighbour waited for the plumber to call back. Conversation wandered comfortably, requiring none of the careful management Nora had imagined when planning lunch. Afterwards she recorded the ingredients, but not exact measures. The meal had not vindicated carelessness; the onion still needed cooking and the lentils still needed time. It had simply shown her that precision was one useful resource among several, and that generosity required a different kind of attention."
      ],
      vocabulary: [
        v("absolve", "Free someone from responsibility, blame or an obligation.", "Following instructions did not absolve her of responsibility for the result."),
        v("palate", "A person's sense of taste or preference in food.", "The soup was too salty for his palate."),
        v("in disarray", "In a state of confusion or loss of order.", "The cancellation left our plans in disarray."),
        v("vindicated", "Shown to be right, reasonable or justified.", "The successful outcome vindicated the team's cautious approach."),
        v("intervention", "An action intended to change or improve a situation.", "A small intervention solved the problem.")
      ],
      questions: [
        q("Why is the recipe's authority described as greater than its contents deserved?", ["It contains incorrect ingredients.", "It belongs to a famous chef.", "Nora uses it to avoid trusting her own judgement.", "Ali has forbidden her to change it."], 2, "The following sentences explain that exact instructions would relieve her of making decisions herself."),
        q("What is conveyed by calling the soup 'curiously unresolved'?", ["Its flavours do not yet feel fully integrated.", "It has disappeared from the pan.", "It is unsafe to eat.", "Its recipe is legally disputed."], 0, "Nothing is wrong, but nothing brings it together: unresolved describes a lack of balance or completeness."),
        q("Why does Nora value the distinction between adjustment and rescue?", ["It lets her claim Ali did nothing.", "It proves that lemon is always essential.", "It allows her to avoid tasting the food.", "It suggests her cooking was fundamentally sound."], 3, "An adjustment improves an already viable dish; a rescue would imply that it had failed."),
        q("What does the neighbour's shopping bag help Nora realise?", ["The neighbour has brought a gift.", "The broken tap has also interrupted the neighbour's lunch.", "The neighbour has the lost recipe.", "The neighbour intends to sell vegetables."], 1, "The narrative identifies the bag's contents as the meal the neighbour had intended to cook."),
        q("What does fetching another bowl communicate?", ["Nora wants the neighbour to leave.", "The original bowls are broken.", "Nora is inviting the neighbour to share the meal.", "The plumber needs a bowl to repair the tap."], 2, "The practical gesture conveys an invitation without needing to state it in direct speech."),
        q("What is the effect of the sentence 'Nothing quite brought it together either'?", ["It qualifies the preceding statement without claiming the soup is a failure.", "It contradicts every fact in the story.", "It reveals that no ingredients were mixed.", "It means no one will eat the soup."], 0, "The soup is acceptable but lacks a unifying flavour, preserving a distinction between adequate and satisfying."),
        q("Which interpretation does the final paragraph explicitly reject?", ["Generosity can involve practical action.", "Cooking requires judgement.", "Measurements can be useful.", "Carelessness is justified whenever the outcome is pleasant."], 3, "The text says the meal had not vindicated carelessness and notes that basic cooking requirements still mattered."),
        q("What does 'one useful resource among several' imply about precision?", ["It has no place in cooking.", "It matters, but should not be treated as the only valuable skill.", "It is identical to generosity.", "It can replace attention to other people."], 1, "Precision remains useful, while flexibility, judgement and generosity are also needed."),
        q("Which grammatical form correctly completes 'Had the tap not broken, the neighbour ___ her own lunch'?", ["would cook yesterday", "will have cooked", "might have cooked", "might had cooked"], 2, "Might have + past participle expresses a possible alternative past consequence."),
        q("Which description best fits the narration?", ["Reflective, with restrained humour about a small shift in perspective", "Melodramatic, presenting a dangerous disaster", "Accusatory, condemning Nora's hospitality", "Technical, providing a complete recipe"], 0, "The narration gently examines Nora's need for certainty and the more responsive attention she develops.")
      ],
      sentences: [
        "Nothing was wrong with it.",
        "Nothing quite brought it together either.",
        "It was an adjustment rather than a rescue, a distinction she was unexpectedly pleased to make.",
        "She fetched another bowl.",
        "The meal had not vindicated carelessness; the onion still needed cooking and the lentils still needed time."
      ]
    }
  },
  "the-five-minute-fix": {
    C1: {
      paragraphs: [
        "By Thursday morning, Sam had rehearsed the opening of his first presentation at his new job so often that he could recite it while making coffee. Six slides set out his proposal for improving the team's weekly handover. He had checked the figures, simplified the diagrams and allowed five minutes for questions. What he had not anticipated was the meeting-room screen refusing to connect to his laptop.",
        "A colleague went to find another cable while Sam watched the minutes disappear. His first instinct was to apologise repeatedly and wait. Then he noticed a whiteboard. He asked the team to describe what usually went wrong during a handover and wrote down their answers. Within moments, people were discussing examples that had never appeared in his carefully prepared slides.",
        "Sam drew a simple diagram showing where information tended to get lost. Someone suggested adding a shared checklist; another colleague pointed out that a checklist already existed but was difficult to find. The conversation became more useful precisely because Sam could not move on by clicking to the next slide. He had to listen, clarify and revise his proposal in front of everyone.",
        "When the replacement cable arrived, he displayed only the final slide, which summarised the next steps. The manager thanked him for involving the team so directly. Afterwards, Sam saved the original presentation alongside a photograph of the whiteboard. The equipment failure was not a technique he intended to repeat, but it had exposed the difference between presenting a polished answer and helping people work towards a better one."
      ],
      vocabulary: [
        v("handover", "The process of transferring work, information or responsibility to someone else.", "A clear handover helps the next shift avoid mistakes."),
        v("anticipated", "Expected or considered something before it happened.", "We had anticipated questions about the budget."),
        v("clarify", "Make an idea, statement or situation clearer.", "Could you clarify who is responsible for this task?"),
        v("revise", "Change something after reconsidering it or receiving new information.", "They revised the schedule after hearing the team's concerns."),
        v("polished", "Refined and carefully prepared, often with a professional appearance.", "She gave a polished presentation without using notes.")
      ],
      questions: [
        q("What does Sam's repeated rehearsal reveal?", ["He dislikes his proposal.", "He wants to be well prepared for an important first impression.", "He intends to speak without thinking.", "He has already given this talk many times at work."], 1, "It is his first presentation in a new job, and extensive rehearsal shows his wish to prepare carefully."),
        q("What prevents the presentation from starting as planned?", ["The manager changes the topic.", "The figures are incorrect.", "The room's screen will not connect to his laptop.", "The team refuses to attend."], 2, "The technical problem concerns the connection between his laptop and the meeting-room screen."),
        q("What does Sam do while a colleague looks for a cable?", ["He invites the team to describe handover problems.", "He sends everyone home.", "He cancels all future presentations.", "He reads all six slides aloud."], 0, "He turns to the whiteboard and begins by asking about the team's experience."),
        q("What important fact emerges about the checklist?", ["It is too expensive to print.", "It was created that morning.", "It is banned by the manager.", "It exists, but people cannot easily find it."], 3, "A colleague explains that a checklist is already available but difficult to locate."),
        q("Why does the discussion become particularly useful?", ["Sam can avoid answering questions.", "He must respond to real contributions rather than follow his slides.", "The technical problem makes everyone leave.", "The manager supplies every answer."], 1, "Without slides to advance through, Sam has to listen, clarify and revise."),
        q("What does 'polished' mean in the ending?", ["Physically cleaned", "Unfinished", "Carefully refined and professionally presented", "Deliberately confusing"], 2, "Polished describes the quality and preparation of an answer or presentation."),
        q("Why does Sam keep the whiteboard photograph?", ["It records useful ideas developed with the team.", "It proves that the screen was expensive.", "It replaces his employment contract.", "It allows him to forget the discussion."], 0, "He saves it alongside the slides because the collaborative discussion produced valuable material."),
        q("Complete: 'Not until the cable arrived ___ the final slide.'", ["Sam showing", "Sam had show", "does Sam showed", "did Sam display"], 3, "A fronted negative time expression such as not until triggers auxiliary-subject inversion."),
        q("Which interpretation would overstate the story's lesson?", ["Preparation can remain useful when plans change.", "Technical failures should be deliberately caused in every meeting.", "Listening can improve a proposal.", "Participation can reveal overlooked information."], 1, "Sam explicitly does not intend to repeat the equipment failure as a technique."),
        q("What contrast is central to the final sentence?", ["Working at home versus working in an office", "Old technology versus new technology", "Delivering a finished answer versus developing one collaboratively", "Speaking quickly versus speaking slowly"], 2, "The ending contrasts a polished pre-existing answer with helping people reach a better one.")
      ],
      sentences: [
        "His first instinct was to apologise repeatedly and wait.",
        "Then he noticed a whiteboard.",
        "He had to listen, clarify and revise his proposal in front of everyone.",
        "When the replacement cable arrived, he displayed only the final slide, which summarised the next steps.",
        "The manager thanked him for involving the team so directly."
      ]
    },
    C2: {
      paragraphs: [
        "Sam's six-slide presentation had been edited to the point where almost nothing remained that might invite an awkward question. For his first formal contribution at a new job, this seemed an advantage. On Thursday, however, the meeting-room screen declined to recognise his laptop. A colleague disappeared in search of a cable, leaving Sam with an attentive team and a silence his rehearsed introduction had done nothing to prepare him for.",
        "He could have filled it with apologies. Instead, he turned to the whiteboard and asked where the weekly handover most often broke down. The question was less elegant than his opening slide and considerably more productive. Examples came from people whose difficulties he had only inferred from the reports. As he mapped their answers, the orderly problem he had prepared to solve acquired inconvenient but useful complications.",
        "One suggestion was a shared checklist. Another colleague pointed out that a checklist already existed: the difficulty was finding the current version. Sam crossed out part of his diagram. He felt briefly exposed, then noticed that nobody appeared to regard the correction as a failure. The conversation was no longer testing how thoroughly he had mastered an answer. It was establishing what the question actually required.",
        "The colleague returned with a working cable just as they agreed on a simpler handover process. Sam used the final slide to record the next steps, amending two of them as people spoke. Later, the manager praised the discussion without mentioning the screen. Sam kept both his original slides and a photograph of the whiteboard. Preparation had given him something to depart from; listening had told him where to go. He would still check the equipment next time, but he was less inclined to confuse an unaltered presentation with a successful one."
      ],
      vocabulary: [
        v("inferred", "Reached a conclusion from evidence rather than from a direct statement.", "She inferred from the reports that delays were common."),
        v("productive", "Producing useful results or progress.", "The short discussion proved surprisingly productive."),
        v("exposed", "Feeling vulnerable to criticism or embarrassment.", "Admitting the error left him feeling exposed."),
        v("amending", "Making changes to improve or correct something.", "She was still amending the summary during the meeting."),
        v("inclined", "Disposed or likely to think or behave in a particular way.", "He was less inclined to accept a convenient explanation.")
      ],
      questions: [
        q("What limitation is hinted at in the opening description of Sam's slides?", ["They contain no factual information.", "They have been prepared by someone else.", "They rely on outdated software.", "Their neatness may have reduced room for genuine discussion."], 3, "Removing almost anything that could invite an awkward question suggests control at the expense of openness."),
        q("What is the effect of saying the screen 'declined to recognise' the laptop?", ["It proves the screen can think.", "It personifies the equipment with understated humour.", "It makes the technical description scientifically precise.", "It suggests Sam brought no laptop."], 1, "Declined gives the screen a politely uncooperative human quality."),
        q("Why is the whiteboard question more productive than the prepared opening?", ["It invites direct experience that the reports had not fully captured.", "It prevents anyone challenging Sam.", "It eliminates the need to plan a handover.", "It asks colleagues to praise his slides."], 0, "Team members supply concrete difficulties Sam had previously only inferred from written reports."),
        q("What makes the new complications 'useful'?", ["They justify cancelling the meeting.", "They make the diagram look more impressive.", "They improve the team's understanding of the actual problem.", "They prove that every report is false."], 2, "The complications complicate his tidy model but make it more responsive to real experience."),
        q("What does the existing checklist reveal?", ["No handover process exists.", "Sam has already solved every difficulty.", "The manager wants a paper system.", "Access to the right version, rather than absence of a checklist, is the problem."], 3, "A colleague redirects attention from creating a checklist to locating the current one."),
        q("Why does Sam's feeling of exposure fade?", ["Everyone stops listening.", "He sees that revising his diagram is not being treated as incompetence.", "He successfully blames the colleague.", "The manager leaves the room."], 1, "Nobody appears to regard his correction as a failure, allowing him to participate more openly."),
        q("What does the sentence about 'what the question actually required' suggest?", ["Defining the problem accurately is part of finding a solution.", "Only Sam is allowed to ask questions.", "The original question had no answer.", "Technical knowledge is irrelevant to all meetings."], 0, "The discussion shifts from displaying a mastered answer to clarifying the nature of the problem."),
        q("Which paraphrase best matches 'Preparation had given him something to depart from'?", ["Preparation had been entirely wasted.", "Preparation forced him to leave the company.", "Preparation supplied a basis that he could adapt.", "Preparation made change impossible."], 2, "Depart from here means deviate from a starting point, not discard its value."),
        q("Which sentence uses concession in a way consistent with the ending?", ["Because the meeting succeeded, equipment checks are unnecessary.", "Unless the meeting succeeded, he would prepare.", "So successful was the meeting that no one listened.", "Although the discussion succeeded, he still intended to check the equipment."], 3, "Although allows a successful improvised discussion and a continued commitment to practical preparation to coexist."),
        q("What criterion for success does Sam reconsider?", ["Whether his manager speaks first", "Whether he delivers his material exactly as originally planned", "Whether the room has a whiteboard", "Whether he can avoid taking notes"], 1, "The ending explicitly distinguishes an unaltered presentation from a successful one.")
      ],
      sentences: [
        "He could have filled it with apologies.",
        "The question was less elegant than his opening slide and considerably more productive.",
        "Sam crossed out part of his diagram.",
        "It was establishing what the question actually required.",
        "Preparation had given him something to depart from; listening had told him where to go."
      ]
    }
  },
  "the-balcony-garden": {
    C1: {
      paragraphs: [
        "Elif's balcony received several hours of morning sunshine, but until spring its only occupant had been a folding chair. She liked the idea of growing herbs, though she assumed that successful gardening required more space and knowledge than she possessed. A small basil plant outside a neighbourhood shop persuaded her to ask. The shopkeeper recommended two pots with drainage holes, a little compost and the sunniest corner she could find.",
        "During the first week, Elif inspected the plants so frequently that she began inventing reasons to step outside. When several leaves drooped, she concluded that she had neglected them and reached for the watering can. Her father, visiting that afternoon, suggested checking the soil first. It was already wet. Adding water, he explained, was not always the same as helping a plant.",
        "She moved the pots slightly so that excess water could drain freely and waited before watering again. Gradually the leaves recovered. Elif began to notice differences she would previously have missed: the weight of a dry pot, the shade cast by the balcony rail and the scent released when she brushed a leaf. What had seemed a simple purchase was becoming a practical exercise in paying attention.",
        "A month later, she picked enough basil to add to dinner. The quantity was modest, but the pleasure was not. She no longer expected the balcony to resemble the elaborate gardens she saw online. Two healthy plants and a chair were sufficient. Each morning, she took her tea outside and looked at what had changed, resisting the urge to do something merely because she was there."
      ],
      vocabulary: [
        v("occupant", "A person or thing that occupies a place.", "The balcony's only occupant was an old chair."),
        v("drainage", "The movement or removal of excess water.", "Good drainage prevents water from collecting around roots."),
        v("drooped", "Hung or bent downwards, often because of weakness.", "The flowers drooped in the afternoon heat."),
        v("neglected", "Failed to give enough care or attention to something.", "The neglected garden needed patient work."),
        v("resisting the urge", "Choosing not to act on a strong impulse.", "She resisted the urge to interrupt.")
      ],
      questions: [
        q("What initially prevents Elif from growing herbs?", ["The balcony receives no sunlight.", "She doubts that she has enough space or knowledge.", "Her father forbids it.", "The shopkeeper refuses to advise her."], 1, "She assumes gardening needs more space and expertise than she has."),
        q("Why are drainage holes recommended?", ["To let more sunlight reach the plant", "To allow roots to grow into the floor", "To let excess water leave the pots", "To make the pots look decorative"], 2, "Drainage holes allow water to escape rather than remain around the roots."),
        q("What mistaken assumption does Elif make when the leaves droop?", ["The plants must need more water.", "Basil cannot grow in pots.", "Her father has damaged the plants.", "The balcony receives too much rain."], 0, "She interprets drooping as neglect and prepares to water, although the soil is already wet."),
        q("What does her father encourage her to do?", ["Replace both plants immediately", "Water the plants every hour", "Move to a larger home", "Check the existing conditions before intervening"], 3, "He asks her to inspect the soil before deciding to add water."),
        q("What changes in Elif's attention over time?", ["She stops looking at the plants.", "She begins to notice specific physical signs and conditions.", "She relies entirely on online photographs.", "She checks only how tall the chair is."], 1, "She notices pot weight, shade and scent rather than treating every problem in the same way."),
        q("What is suggested by 'the quantity was modest, but the pleasure was not'?", ["The harvest is large and disappointing.", "The harvest has no practical use.", "A small result can still bring considerable satisfaction.", "Elif intends to sell the basil."], 2, "The contrast separates the small amount harvested from the great pleasure it produces."),
        q("Why mention elaborate gardens online?", ["To show the unrealistic standard Elif no longer needs to meet", "To prove that online gardeners are dishonest", "To explain where she orders dinner", "To show that two plants are a commercial failure"], 0, "She accepts her modest balcony rather than comparing it to much more elaborate gardens."),
        q("Complete: 'She waited until the soil ___ before watering again.'", ["drying", "has dry", "would dries", "had dried"], 3, "Had dried correctly describes the completed drying process before the next past action."),
        q("What does 'resisting the urge' mean here?", ["Forgetting an instruction", "Choosing not to act on an impulse", "Being unable to lift a pot", "Waiting for someone to give permission"], 1, "Elif deliberately avoids unnecessary action despite feeling drawn to intervene."),
        q("Which principle emerges from the story?", ["Successful care always requires constant intervention.", "Only large projects are worth beginning.", "Observation can be as important as immediate action.", "Expert advice removes the need to pay attention."], 2, "Elif learns to observe what the plants need rather than automatically doing more.")
      ],
      sentences: [
        "It was already wet.",
        "Adding water, he explained, was not always the same as helping a plant.",
        "Gradually the leaves recovered.",
        "The quantity was modest, but the pleasure was not.",
        "Two healthy plants and a chair were sufficient."
      ]
    },
    C2: {
      paragraphs: [
        "Until April, Elif's sunny balcony had functioned chiefly as a place to leave a folding chair she rarely unfolded. Gardening belonged, in her imagination, to people with both land and an instinct she conspicuously lacked. The basil outside a local shop complicated this assumption. The shopkeeper's advice was reassuringly ordinary: two pots, drainage holes, suitable compost and morning light. Nothing in the list required a garden, or a different sort of person.",
        "For a week, Elif hovered over the plants with an attentiveness that was difficult to distinguish from anxiety. A drooping leaf called for action; action, she assumed, meant water. Her father interrupted this sequence by pressing a finger into the soil. It was saturated. The leaves were not submitting a request that more enthusiasm could answer. Before doing anything, he suggested, she might establish what was already happening.",
        "She raised the pots so water could escape and allowed the soil to dry before watering again. Recovery was gradual enough to resist the dramatic before-and-after she had half expected. In the meantime, she learned to recognise a pot's weight, the shifting line of shade and the smell released by a leaf touched lightly between finger and thumb. These observations did not amount to instinct. They were simply knowledge acquired by returning to the same small things.",
        "A month later, her first harvest supplied a handful of leaves for dinner. Against the abundant balconies pictured online, it was scarcely an achievement worth announcing. At her own table, it felt quite sufficient. The chair was now unfolded every morning for tea. Elif had not transformed the balcony into a miniature estate; she had made it a place worth noticing. Often, looking at the plants, she discovered that the most useful thing to do was nothing yet."
      ],
      vocabulary: [
        v("conspicuously", "In a way that is especially obvious or noticeable.", "The instructions were conspicuously absent."),
        v("saturated", "Holding as much liquid as possible; thoroughly soaked.", "After the storm, the ground was saturated."),
        v("amount to", "Add up to or be equivalent to something.", "A few observations do not amount to a complete explanation."),
        v("abundant", "Existing or available in large quantities.", "The garden produced an abundant crop of herbs."),
        v("miniature", "A much smaller version of something.", "The children built a miniature village.")
      ],
      questions: [
        q("What does the shopkeeper's list challenge?", ["The need for drainage", "The value of morning light", "The availability of compost", "Elif's belief that gardening requires land and an inborn talent"], 3, "The ordinary materials suggest she can begin without owning land or becoming a different kind of person."),
        q("What does the description of her attentiveness imply?", ["She is completely indifferent.", "Her concern is partly driven by anxiety rather than informed observation.", "She is already an expert.", "Her father refuses to help her."], 1, "The text explicitly says her attention is hard to distinguish from anxiety."),
        q("What 'sequence' does her father interrupt?", ["Seeing a drooping leaf and automatically deciding to add water", "Buying pots and filling them with compost", "Harvesting leaves and cooking dinner", "Moving the chair and making tea"], 0, "Elif equates a sign of trouble with a need for action, and action with watering."),
        q("Why describe the leaves as not 'submitting a request'?", ["To suggest plants can write", "To make the problem seem impossible", "To challenge Elif's projection of her own impulse onto the plants' needs", "To show that the leaves are healthy"], 2, "The personification questions the assumption that a drooping leaf is asking for more enthusiastic watering."),
        q("What does gradual recovery teach Elif?", ["Plants always recover overnight.", "Photographs provide better evidence than observation.", "Her father has given poor advice.", "Improvement may not follow a dramatic, immediately visible pattern."], 3, "Recovery resists the striking before-and-after change she had expected."),
        q("Why insist that the new observations do not amount to instinct?", ["To dismiss the value of her learning", "To emphasise that her knowledge is acquired through repeated attention", "To claim gardening can never be learned", "To suggest the observations are imaginary"], 1, "The following sentence explains that the knowledge comes from returning to the same things."),
        q("What function does the online comparison serve?", ["It contrasts external standards of abundance with personal sufficiency.", "It proves that her basil is unusable.", "It explains why her father dislikes technology.", "It establishes that every photograph is altered."], 0, "A handful looks unimpressive against abundant online images but feels sufficient at her own table."),
        q("What is implied by the final word 'yet'?", ["Elif intends to abandon the plants permanently.", "The plants no longer need water at all.", "Restraint is a response to present conditions, not a permanent refusal to care.", "Elif has forgotten the shopkeeper's advice."], 2, "Nothing yet implies waiting and continued attention, with action possible when the conditions require it."),
        q("Which paraphrase best preserves 'scarcely an achievement worth announcing'?", ["A result everyone must immediately celebrate", "A completely unsuccessful harvest", "A harvest too large to describe", "A result that barely seemed significant by those external standards"], 3, "Scarcely limits how impressive the harvest appears in comparison with the pictures."),
        q("Which sentence correctly uses inversion to express the turning point?", ["Only after checking the soil she understood the problem.", "Only after checking the soil did she understand the problem.", "Only after did checking the soil she understand.", "Only after she checking the soil understood the problem."], 1, "A fronted restrictive phrase beginning only after requires did + subject + base verb in the main clause.")
      ],
      sentences: [
        "Nothing in the list required a garden, or a different sort of person.",
        "It was saturated.",
        "These observations did not amount to instinct.",
        "At her own table, it felt quite sufficient.",
        "Often, looking at the plants, she discovered that the most useful thing to do was nothing yet."
      ]
    }
  },
  "a-second-life-for-a-bicycle": {
    C1: {
      paragraphs: [
        "Tom's bicycle had been standing in the hallway for three weeks with a flat rear tyre. Each time he passed it, he promised himself that he would deal with it soon. Replacing the whole wheel sounded expensive; repairing it himself sounded beyond his abilities. Then he noticed a poster advertising a free Saturday repair workshop at the library. No experience was required, and tools would be provided.",
        "Rosa, one of the volunteers, asked him to explain the problem before touching the bicycle. She then helped him remove the inner tube and inflate it slightly. When they lowered it into a bowl of water, a line of bubbles appeared near the valve. The escaping air made a problem Tom had found mysterious suddenly visible. Rosa showed him how to mark the hole, dry the tube and prepare the surface for a patch.",
        "She deliberately let him do the repair, even when he hesitated. Tom found her patience more helpful than having the job completed quickly for him. Once the patch was secure, they checked the tyre for anything sharp before putting the tube back. He tested the bicycle outside the library, first cautiously and then with growing confidence.",
        "The following weekend, his cousin mentioned a puncture. Tom nearly gave his usual recommendation to visit a repair shop, then remembered the bowl of water. He offered to help instead. Working together, they found the leak and repaired it. His own bicycle's second life had begun with a small practical skill; passing that skill on made the workshop feel useful in a way the poster had never quite promised."
      ],
      vocabulary: [
        v("inner tube", "The inflatable rubber tube inside many bicycle tyres.", "The inner tube had a small puncture."),
        v("valve", "A device that controls the movement of air or liquid.", "Use the valve to inflate the tyre."),
        v("puncture", "A small hole in a tyre or tube that allows air to escape.", "A piece of glass caused the puncture."),
        v("hesitated", "Paused before acting, often because of uncertainty.", "She hesitated before asking for help."),
        v("passing that skill on", "Teaching or sharing a learned ability with someone else.", "The workshop encourages people to pass their skills on.")
      ],
      questions: [
        q("Why has Tom left the bicycle unused?", ["He is worried about both the cost and his ability to fix it.", "He has decided to sell it.", "The library has taken his tools.", "His cousin has borrowed the wheel."], 0, "He imagines replacement will be costly and repair will be beyond his skills."),
        q("What makes the workshop accessible to Tom?", ["It only accepts professional mechanics.", "It requires him to buy a new bicycle.", "It is free, provides tools and requires no experience.", "It is held inside his flat."], 2, "These three features remove the barriers that have contributed to his delay."),
        q("What does Rosa do first?", ["She replaces the wheel.", "She asks Tom to leave.", "She sells him a new tube.", "She asks him to explain the problem."], 3, "Before touching the bicycle, she invites him to describe what is wrong."),
        q("What do the bubbles reveal?", ["The water is boiling.", "Air is escaping through a hole near the valve.", "The bowl has a crack.", "The tyre is too large."], 1, "Air leaking from the inflated tube forms bubbles at the puncture."),
        q("Why does Rosa allow Tom to perform the repair?", ["She cannot use the tools herself.", "She wants to avoid helping.", "Doing it himself develops his understanding and confidence.", "She has no interest in the result."], 2, "Tom finds her patience more helpful than having the repair done quickly for him."),
        q("Why do they check the tyre before reassembling it?", ["To find sharp objects that could puncture the tube again", "To measure the library floor", "To remove the valve permanently", "To make the bicycle heavier"], 0, "A sharp object left inside the tyre could create another puncture."),
        q("How does Tom's response to his cousin change?", ["He refuses to discuss bicycles.", "He buys his cousin a new wheel.", "He recommends abandoning the bicycle.", "He offers help instead of automatically suggesting a shop."], 3, "He starts to give his old recommendation, then remembers what he learned and offers to help."),
        q("Complete: 'Rosa let him ___ the repair himself.'", ["doing", "do", "to do", "did"], 1, "Let is followed by an object and a bare infinitive: let him do."),
        q("What does 'passing that skill on' mean?", ["Forgetting a method", "Refusing to use a tool", "Teaching the ability to another person", "Selling the bicycle"], 2, "To pass a skill on is to share it so another person can use it."),
        q("What extends the workshop's value beyond Tom's own repair?", ["His ability to help someone else", "The purchase of a more expensive wheel", "A promise never to ride again", "The removal of all bicycle valves"], 0, "The final paragraph values the transfer of practical knowledge to his cousin.")
      ],
      sentences: [
        "No experience was required, and tools would be provided.",
        "The escaping air made a problem Tom had found mysterious suddenly visible.",
        "She deliberately let him do the repair, even when he hesitated.",
        "He offered to help instead.",
        "Working together, they found the leak and repaired it."
      ]
    },
    C2: {
      paragraphs: [
        "For three weeks, Tom's bicycle had served as an awkward hallway ornament. Its rear tyre was flat, a defect he had mentally expanded into the probable cost of a new wheel. Repairing it himself occupied a different category of impossibility: something other people knew how to do. The free Saturday workshop advertised at the library offered an unusually modest challenge to this assumption. Bring the bicycle, the poster said; tools and guidance would be available.",
        "Rosa did not take over when he arrived. She asked what he had noticed, helped him remove the inner tube, and suggested putting a little air into it before lowering it into water. Bubbles gathered near the valve. The diagnosis was satisfyingly undramatic: a small hole in a specific place, rather than a general failure of the bicycle. Tom marked it and dried the tube while Rosa explained how the patch would adhere.",
        "Her instruction proceeded at the speed of his understanding, not her own competence. When he paused, she waited rather than reaching for the tool. He prepared the surface, fitted the patch and checked that it held. Together they inspected the tyre for sharp fragments before reassembling the wheel. The short test ride outside the library felt out of proportion to the distance covered. He had arrived with an object he could no longer use and was leaving with a method he could use again.",
        "The opportunity came sooner than expected. His cousin had a puncture the following weekend, and Tom heard himself beginning to recommend a repair shop. He stopped and offered to help. This time, he was the one holding the bowl while someone else looked for bubbles. He resisted the urge to seize the tube and demonstrate. The most useful thing Rosa had taught him, he realised, was not only where to put the patch."
      ],
      vocabulary: [
        v("ornament", "An object kept for decoration; here, used humorously for an unused bicycle.", "The broken machine had become little more than an ornament."),
        v("diagnosis", "Identification of the nature or cause of a problem.", "A careful diagnosis prevented an unnecessary replacement."),
        v("adhere", "Stick firmly to a surface.", "The patch will not adhere unless the surface is prepared."),
        v("competence", "The ability to do something effectively.", "Her technical competence was matched by her patience."),
        v("seize", "Take hold of something quickly or firmly.", "He resisted the impulse to seize the tool and finish the job.")
      ],
      questions: [
        q("What does the opening suggest about Tom's reasoning?", ["He has correctly identified a broken wheel.", "He has exaggerated a limited defect into a much larger problem.", "He wants the bicycle to decorate the hallway.", "He has already tried several repairs."], 1, "He mentally turns a flat tyre into the probable need for a new wheel without diagnosing the cause."),
        q("What belief is challenged by the workshop poster?", ["Libraries never lend books.", "All bicycles have identical parts.", "Practical repair belongs to a category of knowledge unavailable to him.", "A rear tyre can never be inflated."], 2, "Tom assumes repairing things is what other people know how to do; guidance offers a way into that knowledge."),
        q("Why call the diagnosis 'satisfyingly undramatic'?", ["A precise, manageable fault replaces an intimidating vague failure.", "Rosa refuses to explain the problem.", "The repair requires replacing every part.", "The workshop turns out to be a performance."], 0, "A small hole in a specific place makes the problem limited and actionable."),
        q("What does instruction proceeding 'at the speed of his understanding' imply?", ["Rosa has forgotten the method.", "Tom must complete the repair immediately.", "The workshop has a strict time limit.", "Rosa adapts her teaching to the learner rather than displaying her own speed."], 3, "She waits when he pauses rather than substituting her own expertise for his participation."),
        q("Why is the test ride emotionally significant despite being short?", ["It wins a cycling competition.", "It confirms both the repair and his newly acquired capability.", "It proves the library needs a larger car park.", "It is his first experience of any bicycle."], 1, "The achievement is larger than the distance because he has gained a reusable method."),
        q("What contrast is expressed by 'an object ... a method'?", ["Owning fewer things versus buying more things", "Reading instructions versus ignoring them", "A repaired possession versus an enduring practical ability", "Cycling alone versus taking a train"], 2, "He leaves with both a working bicycle and knowledge that can help with future repairs."),
        q("Why does Tom refrain from taking the tube from his cousin?", ["He recognises that doing the task is part of learning it.", "He no longer understands how to repair it.", "He is afraid the bowl will break.", "His cousin has forbidden him to speak."], 0, "He mirrors Rosa's patience by allowing the other person to investigate and act."),
        q("What is implied by the final sentence?", ["The patch is in the wrong place.", "Rosa secretly damaged the tube.", "The repair shop would have been cheaper.", "Rosa also modelled how to help someone develop confidence."], 3, "The lesson extends beyond the mechanical procedure to patient, enabling instruction."),
        q("Which sentence correctly conveys an unreal past alternative?", ["Had Rosa taken over, Tom may learns less.", "Had Rosa taken over, Tom might have learned less.", "If Rosa would take over, Tom had learned less.", "Had Rosa took over, Tom might learn less yesterday."], 1, "Had + past participle introduces the past counterfactual, followed by might have + past participle."),
        q("Which word best describes the narrative's attitude to expertise?", ["Dismissive", "Suspicious", "Appreciative of expertise that enables others", "Convinced that expertise should remain exclusive"], 2, "Rosa's expertise is valued for making repair understandable and transferable.")
      ],
      sentences: [
        "Rosa did not take over when he arrived.",
        "Bubbles gathered near the valve.",
        "Her instruction proceeded at the speed of his understanding, not her own competence.",
        "He stopped and offered to help.",
        "He resisted the urge to seize the tube and demonstrate."
      ]
    }
  },
  "the-rainy-day-picnic": {
    C1: {
      paragraphs: [
        "Maya had spent the week imagining Sunday afternoon in the park: four friends, sandwiches, apples and a red blanket spread beneath a tree. By midday, the food was packed and the sky had turned an uncompromising grey. When heavy rain began, the messages arrived almost immediately. Should they cancel? She typed a reluctant agreement, then deleted it before pressing send.",
        "The problem, she realised, was the park rather than the gathering. Her living room was not spacious, but moving the coffee table would leave enough room beside the sofa. She spread the blanket on the floor and arranged the food in the centre. The new invitation required a change of address and, perhaps, a willingness to look slightly ridiculous. She sent it anyway.",
        "Her friends arrived with wet coats and the evident relief of people whose afternoon had been rescued from indecision. Sitting on the floor made the occasion feel less formal than an ordinary lunch. They ate, watched rain running down the windows and invented a word game that became increasingly competitive. Nobody checked the time until much later than expected.",
        "Before leaving, they agreed to try the park again the following month. Maya was pleased that nobody treated the indoor picnic as a replacement that needed apologising for. It had become an enjoyable event in its own right. Folding the red blanket, she thought about how close she had come to cancelling something she genuinely wanted simply because it could not look the way she had imagined."
      ],
      vocabulary: [
        v("uncompromising", "Firm or unwilling to change; here, describing a thoroughly grey sky.", "The forecast offered an uncompromising picture of rain."),
        v("reluctant", "Not willing or enthusiastic about doing something.", "She gave a reluctant agreement to cancel."),
        v("indecision", "Difficulty choosing what to do.", "A clear suggestion ended our indecision."),
        v("in its own right", "Because of its own qualities, independently of anything else.", "The smaller event was a success in its own right."),
        v("genuinely", "Truly or sincerely, rather than only apparently.", "He was genuinely pleased to see his friends.")
      ],
      questions: [
        q("What does Maya delete before sending it?", ["An invitation to a larger park", "A message agreeing to cancel", "A list of ingredients", "A complaint about her friends"], 1, "She initially types a reluctant agreement to cancel, then deletes it."),
        q("What change in thinking makes an alternative possible?", ["She decides that the food is unnecessary.", "She discovers the weather report was wrong.", "She separates the unsuitable location from the purpose of meeting.", "She decides to invite fewer people."], 2, "She recognises that the park is the problem, not the gathering itself."),
        q("How does she create space?", ["By moving the coffee table", "By removing the sofa from the flat", "By borrowing a neighbour's dining room", "By putting the blanket on the balcony"], 0, "Moving the coffee table leaves room beside the sofa for the blanket."),
        q("What does the phrase 'willingness to look slightly ridiculous' suggest?", ["Maya wants to embarrass her friends.", "The invitation includes a costume requirement.", "Her friends have criticised the blanket.", "Trying an unconventional solution involves some social vulnerability."], 3, "An indoor picnic could seem silly, so offering it requires tolerating that possibility."),
        q("How do her friends appear when they arrive?", ["Annoyed that the park was closed", "Relieved that a decision has been made", "Determined to leave immediately", "Surprised that rain exists"], 1, "They show relief at having been rescued from uncertainty about their afternoon."),
        q("What effect does sitting on the floor have?", ["It makes everyone uncomfortable enough to leave.", "It prevents them from talking.", "It makes lunch feel more relaxed and less formal.", "It makes the word game impossible."], 2, "The text explicitly connects the floor seating with a less formal atmosphere."),
        q("What does 'in its own right' mean in the ending?", ["Enjoyable for its own qualities", "Correct according to a rule book", "Located on the right side of the room", "Only valuable as a future outdoor plan"], 0, "The indoor picnic becomes worthwhile independently of the event it originally replaced."),
        q("Complete: 'She came close to ___ the afternoon altogether.'", ["cancel", "cancelled", "to cancel", "cancelling"], 3, "Come close to is followed by a noun or an -ing form because to is a preposition here."),
        q("What does the final reflection reveal?", ["Maya dislikes planning events.", "Insisting on an imagined form nearly stopped her fulfilling the underlying wish.", "Her friends never wanted a picnic.", "The rain has permanently changed her plans."], 1, "She nearly lost the company she wanted because the meeting could not match her original picture."),
        q("Which description best fits the indoor picnic's eventual status?", ["An embarrassing failure", "A duty everyone endured politely", "A worthwhile occasion rather than merely an inferior substitute", "A rehearsal for a competition"], 2, "Maya is pleased that it is not treated as a lesser event requiring an apology.")
      ],
      sentences: [
        "She typed a reluctant agreement, then deleted it before pressing send.",
        "The problem, she realised, was the park rather than the gathering.",
        "She sent it anyway.",
        "Nobody checked the time until much later than expected.",
        "It had become an enjoyable event in its own right."
      ]
    },
    C2: {
      paragraphs: [
        "The Sunday picnic existed in Maya's mind with a clarity the weather had made no commitment to respect. Four friends, a tree, sandwiches, apples, a red blanket: she had rehearsed the afternoon while preparing the food. At midday, rain began with sufficient conviction to make consultation of the forecast redundant. Messages asked whether they should cancel. Her first response was yes, less because she wanted to stay alone than because the afternoon she had pictured was no longer available.",
        "She had almost sent the message when she noticed the coffee table. Moved towards the wall, it would release a patch of floor beside the sofa. The blanket would fit. The food would not know the difference. What required revision was the setting, not the reason for inviting anyone. She sent her address instead, adding that an indoor picnic was still a picnic if everyone agreed to sit on the floor.",
        "Her friends arrived damp and amused, with the slight awkwardness of an unfamiliar arrangement quickly dissolved by finding space for their knees. The rain became something they could watch rather than a condition they had to negotiate. Lunch gave way to a word game; the game produced an argument over an invented-looking word that proved, eventually, to be real. By the time anyone mentioned leaving, the afternoon had acquired its own shape.",
        "They agreed to attempt the park the following month. This did not strike Maya as an admission that today's version had fallen short. Neither did she need to claim that rain had improved everything. She would have enjoyed the tree and the open air. But those pleasures had not been available, and others had. Folding the blanket, she felt grateful that she had changed the invitation before allowing an unavailable ideal to become a reason for refusing a perfectly possible afternoon."
      ],
      vocabulary: [
        v("redundant", "No longer necessary because the same purpose is already fulfilled.", "The visible rain made checking the forecast redundant."),
        v("revision", "A change made after reconsideration or in response to new information.", "The plan needed revision rather than abandonment."),
        v("negotiate", "Deal with or find a way through a difficulty or obstacle.", "They had to negotiate the muddy path carefully."),
        v("fallen short", "Failed to reach a required or expected standard.", "The result had fallen short of their expectations."),
        v("ideal", "A perfect imagined example or standard.", "A realistic option can be more useful than an unattainable ideal.")
      ],
      questions: [
        q("What is the effect of saying the weather had made no commitment to respect Maya's plan?", ["It explains a formal agreement with her friends.", "It suggests the forecast was deliberately misleading.", "It humorously exposes the mismatch between private expectations and external conditions.", "It claims that planning is always pointless."], 2, "The weather is personified as having no obligation to follow the detailed scene Maya has imagined."),
        q("Why does Maya initially consider cancelling?", ["She treats the loss of the imagined setting as the loss of the occasion itself.", "She no longer wants to see her friends.", "She has forgotten to prepare food.", "Her friends have already cancelled without asking."], 0, "The text distinguishes wanting company from assuming the pictured afternoon is the only possible version."),
        q("What does 'The food would not know the difference' contribute?", ["A claim about the intelligence of sandwiches", "Evidence that food spoils indoors", "A warning that the guests will dislike lunch", "A light practical reminder that much of the plan remains usable"], 3, "The humorous personification emphasises that the prepared food works in the new setting."),
        q("What is the significance of 'the setting, not the reason'?", ["It shows that Maya changes whom she invites.", "It separates the adaptable means from the underlying purpose.", "It suggests the friends should stop talking.", "It means the room needs new furniture."], 1, "Meeting friends is the purpose; the park is one possible way of doing so."),
        q("How does the group's relationship with the rain change indoors?", ["They stop believing it is raining.", "They decide to compete with the weather.", "It becomes something observed rather than an obstacle to manage.", "It prevents all conversation."], 2, "They can watch the rain from shelter instead of having to negotiate it outdoors."),
        q("What does the word-game incident add to the narrative?", ["A specific, ordinary moment showing the afternoon developing its own character", "Proof that the friends are professional linguists", "A reason to abandon the gathering", "Evidence that Maya controls every conversation"], 0, "The small dispute gives the gathering a spontaneous identity beyond the original picnic plan."),
        q("Why does the narrator retain Maya's wish for the tree and open air?", ["To imply she regrets inviting her friends.", "To show the indoor event failed.", "To contradict the weather report.", "To avoid pretending that adaptation erases every lost pleasure."], 3, "The ending acknowledges unavailable pleasures while still valuing those that remain possible."),
        q("What does 'an unavailable ideal' refer to?", ["The word that won the game", "The perfectly imagined outdoor afternoon", "A table too expensive to buy", "A future promise about the next picnic"], 1, "The ideal is the scene with a tree and open air that rain has made impossible that day."),
        q("Which statement best captures the ending's reasoning?", ["A worthwhile outcome proves the original plan was foolish.", "Bad weather should always be welcomed.", "An imperfect available option can be valued without denying the ideal's appeal.", "Friends should never arrange anything in advance."], 2, "Maya does not need to reject outdoor pleasures to appreciate the enjoyable afternoon that was possible."),
        q("Which construction correctly preserves the past near-miss?", ["Had she sent the first message, they might have spent the afternoon apart.", "Had she send the first message, they might spent apart.", "If she would sent the first message, they had spend apart.", "Had she sending the message, they will have spent apart."], 0, "The inverted past conditional uses had sent, followed by might have spent for a possible unreal past result.")
      ],
      sentences: [
        "The blanket would fit.",
        "The food would not know the difference.",
        "What required revision was the setting, not the reason for inviting anyone.",
        "By the time anyone mentioned leaving, the afternoon had acquired its own shape.",
        "Neither did she need to claim that rain had improved everything."
      ]
    }
  }
};
