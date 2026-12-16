import type { ExtendedVocabularyLesson } from "../learning-types";
import { vb } from "./helpers";

const EI = "Evidence and inquiry", WI = "Work and institutions", PC = "Public choices", CI = "Culture and identity", DP = "Digital participation", SC = "Sustainability and change";

export const c1VocabularyBank: ExtendedVocabularyLesson[] = [
  vb("c1b-academic-verbs", "Academic verbs", EI, "I can use precise academic verbs.", "Summarise a study using six of these verbs.", `
demonstrate | to show clearly with evidence | The study demonstrates a strong link.
illustrate | to explain with examples | The case illustrates the problem.
emphasise | to give special importance to | She emphasised the risks.
foreground | to make something the main focus | The study foregrounds young voices.
assert | to state firmly | He asserted that the data was wrong.
contend | to argue that something is true | Critics contend the plan is unfair.
attribute | to say something is caused by | They attributed the fall to prices.
derive | to obtain from a source | The word derives from Latin.
constitute | to form or be | Women constitute half the workforce.
encompass | to include a wide range | The course encompasses many topics.
underpin | to support or form the basis of | Trust underpins the relationship.
yield results | to produce results | The method yielded good results.`),
  vb("c1b-hedging-language", "Cautious language", EI, "I can make careful, qualified claims.", "Rewrite three strong claims more cautiously.", `
presumably | probably, as you would expect | Presumably, the train is late.
conceivably | possibly | It could conceivably fail.
seemingly | appearing to be true | The seemingly simple task took hours.
to some extent | partly | I agree to some extent.
in all likelihood | very probably | In all likelihood, prices will rise.
by and large | generally | By and large, the project worked.
it would appear | it seems | It would appear that we were wrong.
broadly speaking | generally | Broadly speaking, people agreed.
relatively | compared with others | The cost is relatively low.
somewhat | a little | The results were somewhat surprising.
largely | mostly | The success was largely due to luck.
apparent | seeming to be true | The apparent cause was a fault.`),
  vb("c1b-research-process", "The research process", EI, "I can describe how research is done.", "Describe the stages of a research project you know.", `
literature review | a summary of earlier research | Start with a literature review.
research question | the question a study tries to answer | Our research question is narrow.
data collection | gathering information | Data collection took six months.
qualitative | about qualities, not numbers | We used qualitative interviews.
quantitative | about numbers and amounts | It's a quantitative study.
pilot study | a small trial before the main study | We ran a pilot study.
control group | a group that gets no treatment | The control group got a placebo.
variable factor | something that can change in a study | Age is a key variable factor.
ethics approval | permission that research is ethical | We need ethics approval.
participant | a person who takes part | There were 200 participants.
longitudinal | studying people over a long time | It's a longitudinal study.
case study | a detailed study of one example | We did a case study of one school.`),
  vb("c1b-logic-reasoning", "Logic and reasoning", EI, "I can discuss reasoning and argument.", "Analyse the logic of an argument in the news.", `
deduce | to reach a conclusion by reasoning | We deduced that he had left.
infer | to conclude from evidence | I inferred she was unhappy.
fallacy | a mistaken belief or argument | That's a common fallacy.
coherent | logical and consistent | It's a coherent argument.
contradictory | saying opposite things | The statements were contradictory.
consistent | always the same | Her answers were consistent.
rationale | the reasons for a decision | What's the rationale behind it?
premise check | testing the starting assumption of an argument | Do a premise check first.
validity | how logically sound something is | I doubt the validity of the claim.
soundness | being based on good reasoning | The soundness of the plan is clear.
generalisation | a broad statement from limited cases | That's an unfair generalisation.
corollary | a natural result of something | Higher prices are a corollary of shortages.`),
  vb("c1b-data-description", "Describing data precisely", EI, "I can describe data in detail.", "Describe a chart using precise language.", `
marginal | very small | There was a marginal increase.
substantial | large | A substantial number agreed.
negligible | too small to matter | The effect was negligible.
exponential | growing faster and faster | Exponential growth is hard to stop.
steady decline | a regular fall | There's been a steady decline.
sharp rise | a sudden large increase | We saw a sharp rise in costs.
gradual | happening slowly | The change was gradual.
proportionate | in the right proportion | The response was proportionate.
disparity | a large difference | There's a disparity in pay.
correspond to | to match | The figures correspond to last year's.
account for | to form a part of | Exports account for 30 per cent.
on average | usually; as an average | On average, people sleep seven hours.`),
  vb("c1b-workplace-dynamics", "Workplace dynamics", WI, "I can discuss relationships at work.", "Describe the culture of a workplace you know.", `
hierarchy | a system of levels of authority | It's a company with a strict hierarchy.
office politics | competition for power at work | I avoid office politics.
glass ceiling | an invisible barrier to promotion | She broke the glass ceiling.
nepotism | favouring relatives | Nepotism is common there.
meritocracy | a system based on ability | It claims to be a meritocracy.
whistle-blower | a person who reports wrongdoing | The whistle-blower was protected.
burn the midnight oil | to work late at night | We burned the midnight oil.
corporate culture | the values of a company | Corporate culture matters.
team dynamics | how people in a team interact | Team dynamics improved.
toxic workplace | an unhealthy work environment | She left a toxic workplace.
rapport | a good relationship | She has a good rapport with clients.
dress-down day | a day when staff wear casual clothes | Friday is a dress-down day.`),
  vb("c1b-management", "Management and strategy", WI, "I can discuss management and strategy.", "Propose a strategy for a struggling company.", `
strategy | a plan to achieve a goal | We need a new strategy.
objective target | a specific aim | Our objective target is growth.
streamline | to make more efficient | We streamlined the process.
restructure | to organise differently | The company was restructured.
outsource | to pay another company to do work | They outsourced IT support.
downsize | to reduce staff | The firm downsized last year.
benchmark | a standard for comparison | We set a benchmark.
key performance indicator | a measure of success | Sales are a key performance indicator.
stakeholder engagement | involving interested groups | Stakeholder engagement is vital.
risk assessment | identifying possible dangers | Do a risk assessment first.
long-term vision | a plan for the far future | The CEO has a long-term vision.
oversight | supervision | The project needs more oversight.`),
  vb("c1b-finance-business", "Business finance", WI, "I can discuss business finance.", "Explain a company's financial situation.", `
cash flow | money moving in and out | Cash flow is a problem.
overheads | regular business costs | Rent is our main overhead.
venture capital | money invested in new risky businesses | They raised venture capital.
shareholder | a person who owns shares | Shareholders voted for the plan.
investor | a person who puts money in a business | Investors are worried.
bankrupt | unable to pay debts | The firm went bankrupt.
fiscal year | a twelve-month financial period | The fiscal year ends in March.
forecast figures | predicted numbers | The forecast figures look good.
audit | an official check of accounts | The audit found errors.
revenue stream | a source of income | We need new revenue streams.
profit margin | the difference between cost and price | Profit margins are low.
write off | to cancel a debt | They wrote off the loss.`),
  vb("c1b-legal-institutions", "Institutions and rules", WI, "I can discuss institutions and regulations.", "Explain how a regulation affects people.", `
regulation | an official rule | New regulations came into force.
regulatory body | an organisation that enforces rules | The regulatory body fined them.
enforce | to make sure rules are obeyed | Police enforce the law.
loophole | a gap in a rule | They used a tax loophole.
bureaucracy | complicated official procedures | Bureaucracy slows everything.
red tape | too many official rules | There's too much red tape.
mandate | official authority to act | The government has a mandate.
jurisdiction | the area of legal authority | It's outside our jurisdiction.
ombudsman | an official who investigates complaints | Complain to the ombudsman.
oversight committee | a group that supervises | The oversight committee met.
in accordance with | following a rule | In accordance with the law.
amendment | a change to a law | They passed an amendment.`),
  vb("c1b-negotiation-adv", "Advanced negotiation", WI, "I can negotiate with nuance.", "Plan your strategy for a difficult negotiation.", `
common interest | something both sides want | Focus on common interests.
sticking point | an issue preventing agreement | Price is the sticking point.
make concessions | to give up some demands | Both sides made concessions.
reach an impasse | to arrive at a deadlock | Talks reached an impasse.
broker a deal | to arrange an agreement | She brokered the deal.
bargaining chip | something used to gain advantage | Time is our bargaining chip.
hard-line | strict and unwilling to change | They took a hard-line position.
room for manoeuvre | freedom to change plans | There's little room for manoeuvre.
good faith | honest intention | They negotiated in good faith.
walk away | to leave a negotiation | Be ready to walk away.
mutually beneficial | good for both | It's mutually beneficial.
fine print | detailed conditions in small text | Read the fine print.`),
  vb("c1b-politics-adv", "Politics and power", PC, "I can discuss political systems.", "Compare two political systems.", `
legislature | the body that makes laws | The legislature passed the bill.
executive | the branch that runs the government | The executive implements laws.
judiciary | the system of courts | The judiciary is independent.
checks and balances | controls that limit power | Democracy needs checks and balances.
constituency | an area that elects a representative | She represents a rural constituency.
incumbent | the current holder of a position | The incumbent lost the election.
manifesto | a party's published policies | Read the manifesto.
lobbying | trying to influence politicians | Lobbying is powerful.
grassroots | ordinary people in a movement | It's a grassroots campaign.
polarised | divided into opposite groups | Society is polarised.
populism | politics claiming to represent ordinary people | Populism is rising.
landslide victory | winning by a huge margin | She won by a landslide victory.`),
  vb("c1b-policy", "Policy-making", PC, "I can discuss how policies are made.", "Evaluate a recent government policy.", `
policymaker | a person who creates policy | Policymakers must listen.
white paper | a government report with proposals | The white paper was published.
public consultation | asking the public for views | There's a public consultation.
impact assessment | an analysis of effects | Do an impact assessment.
rollout | introducing something gradually | The rollout begins in May.
u-turn | a sudden change of policy | The government did a u-turn.
pilot scheme | a small trial of a policy | They launched a pilot scheme.
backlash | a strong negative reaction | There was a public backlash.
cross-party | supported by different parties | It has cross-party support.
evidence-led | guided by evidence | We need evidence-led policy.
unintended effect | a result nobody planned | The tax had an unintended effect.
trade-off decision | a choice that balances two things | It's a difficult trade-off decision.`),
  vb("c1b-society-adv", "Society and change", PC, "I can discuss social change.", "Discuss how society has changed in fifty years.", `
social mobility | moving between social classes | Education improves social mobility.
marginalised | treated as unimportant | Marginalised groups need support.
privileged | having advantages | She grew up privileged.
underprivileged | without advantages | Underprivileged children need help.
cohesion | unity in a group | Community cohesion is important.
civil society | groups outside government | Civil society plays a key role.
urbanisation | the growth of cities | Urbanisation is rapid.
demographic shift | a change in population | There's a demographic shift.
social norm | an expected behaviour | It's a social norm to queue.
taboo | something people avoid talking about | Mental health was a taboo.
stigma | shame attached to something | We must reduce stigma.
inclusion | including everyone | Inclusion is our priority.`),
  vb("c1b-justice-ethics", "Justice and fairness", PC, "I can discuss justice and fairness.", "Discuss whether a law is fair.", `
fairness | being just and reasonable | Fairness matters to everyone.
impartial | not supporting one side | Judges must be impartial.
due process | fair legal procedures | Everyone deserves due process.
miscarriage of justice | a wrong legal decision | It was a miscarriage of justice.
rule of law | everyone must obey the law | The rule of law protects us.
civil liberties | basic freedoms | Civil liberties must be defended.
accountable government | a government that answers for its actions | We want an accountable government.
corruption | dishonest behaviour by people in power | Corruption is a big problem.
bribery | giving money to influence someone | Bribery is illegal.
transparency rules | rules requiring openness | New transparency rules were introduced.
retribution | punishment for a wrong | Justice is not retribution.
rehabilitation | helping offenders return to society | Prisons should focus on rehabilitation.`),
  vb("c1b-cultural-theory", "Culture and society", CI, "I can discuss culture in depth.", "Discuss how culture shapes behaviour.", `
cultural identity | a sense of belonging to a culture | Language shapes cultural identity.
globalisation | the world becoming connected | Globalisation affects local culture.
homogenisation | becoming the same | Cultural homogenisation worries some.
cultural appropriation | using another culture's elements without respect | It was seen as cultural appropriation.
subculture | a group with its own culture | Skaters have their own subculture.
mainstream | ordinary and accepted | It became mainstream.
counterculture | a culture opposing the mainstream | The 1960s counterculture.
cosmopolitan | including many cultures | It's a cosmopolitan city.
ethnocentric | judging others by your own culture | That view is ethnocentric.
customs and practices | traditional ways of doing things | Respect local customs and practices.
diaspora | people living away from their homeland | The Turkish diaspora in Germany.
hybrid identity | an identity mixing cultures | She has a hybrid identity.`),
  vb("c1b-literature", "Literature and writing", CI, "I can discuss literature.", "Analyse the style of a writer you like.", `
protagonist | the main character | The protagonist is a teacher.
antagonist | the character who opposes the main character | The antagonist is cruel.
narrator | the person who tells the story | The narrator is a child.
prose | ordinary written language, not poetry | Her prose is beautiful.
verse | poetry | It's written in verse.
metaphor | describing something as something else | 'Life is a journey' is a metaphor.
symbolism | using symbols to show ideas | The book is full of symbolism.
theme | the main idea of a work | Love is the main theme.
imagery | descriptive language | The poem uses vivid imagery.
genre fiction | popular types like crime or fantasy | She writes genre fiction.
anthology | a collection of writings | It's in an anthology of poems.
literary prize | an award for writing | It won a literary prize.`),
  vb("c1b-art-criticism", "Discussing art", CI, "I can discuss and critique art.", "Critique a painting or exhibition.", `
abstract | not showing real things | It's an abstract painting.
contemporary | modern | I love contemporary art.
composition | the arrangement of elements | The composition is balanced.
installation | an artwork that fills a space | The installation filled the room.
palette | the range of colours an artist uses | Her palette is warm and earthy.
avant-garde | new and experimental | It's an avant-garde film.
evocative | bringing strong images to mind | The music is evocative.
derivative work | copying others' ideas | Critics called it derivative work.
commission | to order a work of art | The city commissioned a statue.
retrospective exhibition | a show of an artist's life's work | There's a Picasso retrospective exhibition.
patron | a person who supports artists | He was a patron of the arts.
aesthetic appeal | beauty | The design has aesthetic appeal.`),
  vb("c1b-language-use", "Language and communication", CI, "I can discuss language and style.", "Compare formal and informal registers.", `
articulate | able to express ideas clearly | She's very articulate.
eloquent | speaking beautifully and persuasively | He gave an eloquent speech.
verbose | using too many words | The report is verbose.
succinct | short and clear | Give a succinct answer.
nuance | a small difference in meaning | Notice the nuance.
inference meaning | meaning not stated directly | Read for inference meaning.
literal | the basic meaning of words | Don't take it literally.
figurative | not literal | It's figurative language.
slang | very informal language | Teenagers use a lot of slang.
dialect | a regional form of a language | They speak a local dialect.
lingua franca | a common language between groups | English is a lingua franca.
code-switching | changing between languages | Bilinguals often code-switch.`),
  vb("c1b-history-memory", "History and heritage", CI, "I can discuss history and heritage.", "Discuss how a country remembers its past.", `
heritage site | a protected historic place | It's a world heritage site.
archive | a collection of historical records | The archive is open to researchers.
artefact | an object made by people long ago | The museum has ancient artefacts.
excavation | digging to find old objects | The excavation found coins.
era | a period of history | It was a peaceful era.
dynasty | a family that rules for generations | The Ottoman dynasty.
empire | a group of countries ruled by one power | The Roman Empire.
revolution | a sudden political change | The French Revolution.
monument | a structure built to remember | The monument stands in the square.
legacy | something passed down | His legacy lives on.
historical accuracy | being correct about history | The film lacks historical accuracy.
revisionism | reinterpreting history | Historical revisionism is controversial.`),
  vb("c1b-digital-society", "Digital society", DP, "I can discuss technology's effect on society.", "Discuss how the internet has changed society.", `
digital literacy | skills to use technology well | Digital literacy is essential.
echo chamber | a place where you only hear similar views | Social media creates echo chambers.
filter bubble | seeing only information you agree with | Algorithms create filter bubbles.
online harassment | bullying or abuse online | Online harassment is increasing.
surveillance | close watching of people | Mass surveillance raises concerns.
digital footprint | the trail you leave online | Be careful of your digital footprint.
platform economy | business done through online platforms | The platform economy is growing.
gig economy | work in short, flexible jobs | Many drivers work in the gig economy.
screen addiction | dependence on screens | Screen addiction affects sleep.
connectivity | being connected to networks | Rural connectivity is poor.
data-driven | based on data | It's a data-driven business.
tech giant | a very large tech company | Tech giants dominate the market.`),
  vb("c1b-online-discourse", "Online debate", DP, "I can discuss online debate.", "Write guidelines for a respectful online debate.", `
moderate debate | to manage a discussion | Moderators keep debate civil.
civil discourse | polite discussion | We need civil discourse.
inflammatory | intended to cause anger | Avoid inflammatory language.
polarising | causing strong disagreement | It's a polarising issue.
cancel culture | rejecting people for their views | Cancel culture is debated.
virtue signalling | showing good values for approval | Some call it virtue signalling.
misinformation | false information | Misinformation spreads fast.
disinformation | deliberately false information | It was a disinformation campaign.
fact-checker | a person or group that checks facts | Fact-checkers flagged the claim.
bot account | an automated account | Bot accounts spread the story.
anonymity | not being named | Anonymity encourages rudeness.
community guidelines | rules for a platform | It broke the community guidelines.`),
  vb("c1b-tech-ethics", "Technology and ethics", DP, "I can discuss ethical issues in technology.", "Debate whether AI should make decisions.", `
algorithmic decision | a decision made by software | Algorithmic decisions need checks.
facial recognition | identifying faces with software | Facial recognition raises privacy issues.
data harvesting | collecting large amounts of user data | Data harvesting is common.
consent form | a document giving permission | Sign the consent form.
opt out | to choose not to take part | You can opt out.
opt in | to choose to take part | Users must opt in.
right to be forgotten | the right to have data deleted | The right to be forgotten is law in the EU.
digital rights | rights in the digital world | Digital rights matter.
open source | software anyone can use and change | It's open-source software.
intellectual property | ownership of ideas | Protect your intellectual property.
copyright | the legal right to copy a work | It's protected by copyright.
plagiarism | copying others' work as your own | Plagiarism is serious.`),
  vb("c1b-innovation", "Innovation and change", DP, "I can discuss innovation.", "Describe an innovation that changed daily life.", `
disrupt | to change an industry radically | Streaming disrupted the music industry.
game-changer | something that changes a situation completely | The app was a game-changer.
early adopter | someone who uses new things first | Early adopters bought the phone.
cutting-edge research | the most advanced research | They do cutting-edge research.
iterate | to repeat and improve | We iterate on the design.
scalable | able to grow easily | The business is scalable.
proof of concept | evidence that an idea works | We built a proof of concept.
user feedback | opinions from users | User feedback was positive.
beta version | a test version | Try the beta version.
pivot | to change business direction | The startup pivoted.
paradigm shift | a big change in thinking | It's a paradigm shift.
incremental | in small steps | Change was incremental.`),
  vb("c1b-media-production", "Media and content", DP, "I can discuss media production.", "Plan a short podcast episode.", `
content creator | a person who makes online content | She's a content creator.
podcast episode | a single part of a podcast | The latest podcast episode is great.
editorial line | a publication's position | The editorial line is liberal.
gatekeeper | someone who controls access | Editors are gatekeepers.
audience reach | how many people see something | The video has huge audience reach.
monetise | to earn money from | They monetise their channel.
subscriber | someone who signs up regularly | He has a million subscribers.
algorithm-friendly | designed to be promoted by algorithms | Short videos are algorithm-friendly.
user-generated | made by users | It's user-generated content.
live-stream | to broadcast live online | They live-stream the concert.
production value | the quality of a production | The video has high production value.
editorial independence | freedom from outside control | Editorial independence is vital.`),
  vb("c1b-energy-transition", "The energy transition", SC, "I can discuss the energy transition.", "Argue how your country should cut emissions.", `
decarbonise | to reduce carbon emissions | Industry must decarbonise.
energy security | reliable energy supply | Energy security is a priority.
grid | the network that supplies electricity | The grid can't cope.
storage capacity | the ability to store energy | Battery storage capacity is growing.
electric vehicle | a car powered by electricity | Electric vehicles are popular.
charging point | a place to charge an electric car | There's a charging point here.
phase out | to stop gradually | Coal will be phased out.
carbon tax | a tax on carbon emissions | A carbon tax was introduced.
emissions target | a goal for reducing emissions | We missed our emissions target.
retrofit | to add new technology to old buildings | They retrofitted the school.
heat pump | a device that heats efficiently | We installed a heat pump.
clean energy | energy that doesn't pollute | Clean energy is the future.`),
  vb("c1b-climate-impacts", "Climate impacts", SC, "I can discuss the effects of climate change.", "Explain the effects of climate change in your region.", `
extreme weather event | a very severe weather event | Extreme weather events are more common.
rising temperatures | temperatures going up | Rising temperatures affect crops.
crop failure | when crops don't grow | Drought caused crop failure.
water scarcity | a lack of water | Water scarcity is growing.
climate refugee | a person forced to move by climate | There may be more climate refugees.
coastal erosion | the sea wearing away land | Coastal erosion threatens homes.
glacier | a slow-moving river of ice | Glaciers are melting.
permafrost | permanently frozen ground | The permafrost is thawing.
ocean acidification | the sea becoming more acidic | Ocean acidification harms coral.
heat stress | harm from extreme heat | Workers suffer heat stress.
irreversible | impossible to change back | The damage may be irreversible.
mitigation | reducing the severity of something | Climate mitigation is urgent.`),
  vb("c1b-sustainability-business", "Sustainable business", SC, "I can discuss sustainability in business.", "Evaluate a company's green claims.", `
corporate responsibility | a company's duty to society | Corporate responsibility matters.
supply chain | the steps to make and deliver a product | They checked their supply chain.
circular economy | an economy that reuses materials | We need a circular economy.
carbon offsetting | balancing emissions by funding projects | Carbon offsetting is controversial.
eco-label | a label showing environmental standards | Look for an eco-label.
green investment | investment in environmental projects | Green investment is rising.
ESG | environmental, social and governance criteria | Investors check ESG scores.
transparency report | a report showing a company's practices | They publish a transparency report.
ethical sourcing | getting materials fairly | Ethical sourcing is important.
sustainability goal | an environmental target | We met our sustainability goal.
resource efficiency | using resources well | Resource efficiency saves money.
impact investing | investing for social good | Impact investing is growing.`),
  vb("c1b-health-science", "Health and medicine", EI, "I can discuss medical science.", "Discuss a recent medical advance.", `
clinical trial | a test of a new treatment | The drug is in clinical trials.
immune system | the body's defence | Exercise strengthens the immune system.
antibiotic | medicine that kills bacteria | Antibiotics don't work on viruses.
resistance | when bacteria are not affected by drugs | Antibiotic resistance is growing.
genome | all the genes of an organism | They sequenced the genome.
diagnosis rate | how often a disease is identified | The diagnosis rate improved.
side effect profile | the possible side effects of a drug | It has a mild side effect profile.
placebo effect | improvement from a fake treatment | It might be the placebo effect.
public health campaign | an effort to improve health | The public health campaign worked.
wellbeing | the state of being healthy and happy | Wellbeing at work matters.
holistic | treating the whole person | It's a holistic approach.
terminal illness | a disease that cannot be cured | He has a terminal illness.`),
  vb("c1b-psychology", "Psychology and behaviour", EI, "I can discuss psychology.", "Explain why people make irrational decisions.", `
cognitive | related to thinking | Cognitive skills decline with age.
behavioural | related to behaviour | It's a behavioural problem.
subconscious | below conscious awareness | It's a subconscious fear.
bias blind spot | not seeing your own biases | We all have a bias blind spot.
self-awareness | knowing yourself | Self-awareness helps leaders.
empathy | understanding others' feelings | Empathy is important.
motivation theory | ideas about why people act | Motivation theory explains effort.
resilience building | becoming stronger after problems | Resilience building helps students.
anxiety | a feeling of worry | Anxiety affects many people.
coping strategy | a way to deal with stress | Exercise is a coping strategy.
peer influence | the effect of friends | Peer influence is strong.
habit formation | how habits develop | Habit formation takes time.`),
  vb("c1b-economics", "Economics", WI, "I can discuss economic issues.", "Explain the causes of inflation.", `
macroeconomics | the study of whole economies | She studies macroeconomics.
microeconomics | the study of individual markets | Microeconomics looks at prices.
monetary policy | control of money and interest | The bank changed monetary policy.
fiscal policy | government spending and tax | Fiscal policy was relaxed.
gross domestic product | the total value of a country's goods | GDP grew by two per cent.
stagflation | high inflation with low growth | We faced stagflation.
deficit | spending more than income | The budget deficit is huge.
surplus | having more than needed | There's a trade surplus.
market forces | supply and demand | Market forces set prices.
free trade | trade without barriers | They signed a free trade deal.
tariff | a tax on imports | New tariffs were imposed.
recession risk | the chance of an economic decline | The recession risk is high.`),
  vb("c1b-global-affairs", "Global affairs", PC, "I can discuss international relations.", "Discuss a current international issue.", `
foreign policy | a country's relations with others | Foreign policy changed.
diplomacy | managing international relations | Diplomacy prevented war.
alliance | an agreement between countries | NATO is an alliance.
sanctions | penalties against a country | Sanctions were imposed.
humanitarian crisis | a situation of mass suffering | It's a humanitarian crisis.
refugee | a person forced to leave their country | Millions of refugees fled.
asylum | protection given to refugees | He applied for asylum.
peacekeeping | keeping peace between groups | UN peacekeeping troops.
conflict zone | an area of fighting | Journalists in a conflict zone.
global governance | managing world affairs | Global governance is weak.
non-governmental organisation | an independent organisation | She works for an NGO.
international law | laws between countries | It breaks international law.`),
  vb("c1b-formal-connectors", "Formal connectors", EI, "I can link ideas formally.", "Write a formal paragraph using four connectors.", `
hence | for this reason | The data was incomplete; hence the delay.
thus | in this way; therefore | Thus, the theory was disproved.
whereby | by which | A system whereby users pay monthly.
in light of | considering | In light of the evidence, we agree.
with regard to | about | With regard to your request.
in view of | considering | In view of the costs, we stopped.
on the grounds that | because | He refused on the grounds that it was unfair.
in so far as | to the extent that | It works in so far as it is cheap.
by virtue of | because of | By virtue of her experience, she led.
as opposed to | rather than | Quality as opposed to quantity.
in the event that | if | In the event that it rains, we'll stay in.
provided that | only if | You can go provided that you finish.`),
  vb("c1b-phrasal-advanced", "Advanced phrasal verbs", WI, "I can use advanced phrasal verbs.", "Describe a project using six phrasal verbs.", `
iron out | to solve small problems | We ironed out the details.
phase in | to introduce gradually | The rules will be phased in.
roll out | to launch | They rolled out the update.
scale back | to reduce | We scaled back the project.
weigh in | to give an opinion | Experts weighed in on the debate.
bring about | to cause | The law brought about change.
draw up | to prepare a document | Draw up a contract.
rule out | to exclude | We ruled out that option.
step down | to leave a position | The CEO stepped down.
spell out | to explain clearly | Spell out the conditions.
fall through | to fail to happen | The deal fell through.
crack down on | to deal strictly with | Police cracked down on crime.`),
  vb("c1b-idioms-business", "Business idioms", WI, "I can use business idioms.", "Use four idioms in a business email.", `
think outside the box | to think creatively | We need to think outside the box.
back to the drawing board | to start again | It failed — back to the drawing board.
the ball is in your court | it's your decision | The ball is in your court now.
get the ball rolling | to start something | Let's get the ball rolling.
cut corners activity | to do something cheaply or badly | Don't cut corners activity on safety.
touch base | to make contact | Let's touch base next week.
ballpark figure | an approximate number | Give me a ballpark figure.
keep someone in the loop | to keep someone informed | Keep me in the loop.
on the back burner | delayed | The project is on the back burner.
hit the ground running | to start quickly and successfully | She hit the ground running.
a steep learning curve | a lot to learn quickly | It was a steep learning curve.
win-win situation | good for everyone | It's a win-win situation.`),
  vb("c1b-describing-change", "Describing change", SC, "I can describe change precisely.", "Describe how your city has changed.", `
transform | to change completely | Technology transformed work.
evolve | to develop gradually | Languages evolve.
deteriorate | to get worse | His health deteriorated.
revitalise | to give new life to | They revitalised the area.
overhaul | to improve thoroughly | The system needs an overhaul.
undergo | to experience change | The city underwent changes.
sea change | a complete transformation | There's been a sea change in attitudes.
upheaval | a big disturbing change | It was a time of upheaval.
transition phase | a period of change | We're in a transition phase.
modernise | to make modern | They modernised the factory.
radical | very new and different | It's a radical idea.
unprecedented | never happened before | It was unprecedented.`),
  vb("c1b-evaluation", "Evaluating ideas", EI, "I can evaluate ideas and options.", "Evaluate two solutions to a problem.", `
merit | a good quality | The plan has merit.
drawback point | a disadvantage | The main drawback point is cost.
viable | able to work | It's a viable option.
pragmatic | practical | We need a pragmatic solution.
idealistic | believing in ideals over practicality | The plan is idealistic.
short-sighted | not thinking of the future | It's a short-sighted decision.
well-founded | based on good reasons | Your concerns are well-founded.
far-reaching | having a big effect | It has far-reaching consequences.
counterproductive | having the opposite effect | Punishment can be counterproductive.
cost-effective | good value for money | It's cost-effective.
sound judgement | good decision-making | She showed sound judgement.
weigh the pros and cons | to compare advantages and disadvantages | Weigh the pros and cons.`),
  vb("c1b-personal-qualities", "Personal qualities", CI, "I can describe character with precision.", "Write a reference for a colleague.", `
conscientious | careful and hard-working | She's very conscientious.
meticulous | very careful with detail | He's meticulous in his work.
resourceful | good at finding solutions | She's resourceful in a crisis.
diplomatic | tactful | He's very diplomatic.
assertive | confident in stating views | Be assertive in meetings.
compassionate | caring about others | She's a compassionate nurse.
arrogant | thinking you are better than others | He seemed arrogant.
naive | lacking experience | It was naive to trust him.
indecisive | unable to decide | He's too indecisive.
inquisitive | curious | Children are inquisitive.
level-headed | calm and sensible | She stayed level-headed.
tenacious | not giving up | He's tenacious.`),
];
