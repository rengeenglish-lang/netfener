import type { ExtendedVocabularyLesson } from "../learning-types";
import { vb } from "./helpers";

const PD = "Professional decisions", RL = "Research and learning", PC = "Public choices", CI = "Culture and identity", DC = "Digital collaboration", SF = "Sustainable futures";

export const b2VocabularyBank: ExtendedVocabularyLesson[] = [
  vb("b2b-business", "Business basics", PD, "I can discuss how businesses work.", "Explain how a small business could grow.", `
startup | a new small company | She works for a tech startup.
entrepreneur | a person who starts businesses | He's a successful entrepreneur.
profit | money a business makes after costs | Profits rose by ten per cent.
loss | money a business loses | The company made a loss this year.
turnover | the total money a business takes in | Annual turnover is two million.
market share | the percentage of sales a company has | They increased their market share.
competitor | a rival company | Our main competitor is cheaper.
supplier | a company that provides goods | We changed our supplier.
merger | when two companies join | The merger created a giant.
expand | to grow bigger | The firm plans to expand abroad.
headquarters | the main office of a company | Their headquarters are in Istanbul.
launch | to introduce a new product | They launched a new app.`),
  vb("b2b-marketing", "Marketing and sales", PD, "I can talk about marketing and selling.", "Plan a marketing campaign for a new product.", `
target market | the group of people a product is for | Teenagers are our target market.
market research | finding out what customers want | We did some market research.
free sample | a small amount of a product given to try | They handed out free samples.
discount voucher | a ticket that lowers the price | Here's a discount voucher.
customer base | the group of people who buy from a company | We have a loyal customer base.
loyalty scheme | a programme that rewards regular customers | Join our loyalty scheme.
branding | the image a company creates | Good branding builds trust.
word of mouth | people telling each other | We grew by word of mouth.
sales figures | numbers showing how much was sold | Sales figures are up.
pitch | a talk to persuade someone to buy | She gave a great pitch.
niche | a small specialised market | They found a niche in vegan snacks.
go viral campaign | a campaign that spreads fast online | Their campaign went viral.`),
  vb("b2b-negotiation", "Negotiating", PD, "I can negotiate and reach agreements.", "Role-play negotiating a salary.", `
bargain with | to negotiate a price | We bargained with the seller.
meet halfway | to compromise equally | Let's meet halfway on the price.
non-negotiable | not open to discussion | The deadline is non-negotiable.
concede | to admit or give up a point | She conceded the point.
leverage point | an advantage in a negotiation | Our experience is a leverage point.
win-win | good for both sides | It's a win-win deal.
deadlock | a situation where no agreement is possible | Talks ended in deadlock.
terms | the conditions of an agreement | We agreed the terms.
counteroffer | an offer made in reply to another | They made a counteroffer.
bottom line | the lowest acceptable amount | What's your bottom line?
call it a deal | to agree | Fine, let's call it a deal.
drive a hard bargain | to negotiate firmly | She drives a hard bargain.`),
  vb("b2b-leadership-team", "Teams and leadership", PD, "I can discuss team roles and leadership.", "Describe a good leader you know.", `
delegate | to give tasks to others | A good manager delegates.
team player | someone who works well with others | We need a team player.
motivate | to make someone want to work | She motivates her team.
supervise | to watch and direct work | He supervises the new staff.
appraisal | a review of an employee's work | My appraisal is next week.
morale boost | something that improves team spirit | The bonus was a morale boost.
conflict | a serious disagreement | They resolved the conflict.
mediate | to help people in a dispute agree | She mediated between them.
role | a person's job or function | What's your role in the team?
collaborate | to work together | We collaborated on the report.
cohesive | united | It's a cohesive team.
decisive | able to decide quickly | Leaders must be decisive.`),
  vb("b2b-careers", "Careers and development", PD, "I can talk about career paths.", "Describe where you want to be in ten years.", `
career path | the jobs a person has over time | She changed her career path.
climb the ladder | to get promoted step by step | He's climbing the career ladder.
upskill | to learn new skills | Workers need to upskill.
internship | a short period of work for training | I did an internship in a bank.
apprenticeship | training on the job with a skilled worker | He's doing an apprenticeship.
freelance | working for different clients, not one employer | She works freelance.
self-employed | working for yourself | He's self-employed.
career break | time away from work | She took a career break.
headhunt | to find someone for a job at another company | She was headhunted.
job security | the chance of keeping your job | There's little job security.
work-life balance | time for both work and personal life | I want a better work-life balance.
redundancy | losing your job because it is no longer needed | There were fifty redundancies.`),
  vb("b2b-academic-words", "Academic language", RL, "I can use common academic words.", "Write a paragraph using five of these words.", `
analyse | to examine in detail | We analysed the results.
approach | a way of dealing with something | We need a new approach.
concept | an idea | It's a difficult concept.
data | facts and numbers | The data shows a rise.
define | to explain the meaning | Define the key terms.
establish | to set up or prove | They established a link.
factor | something that influences a result | Cost is a key factor.
hypothesis | an idea to be tested | We tested the hypothesis.
indicate | to show | The results indicate a problem.
principle | a basic rule or belief | It's a matter of principle.
theory | a set of ideas that explains something | Darwin's theory of evolution.
valid | logical and acceptable | That's a valid point.`),
  vb("b2b-science", "Science and discovery", RL, "I can talk about science and discoveries.", "Describe an important scientific discovery.", `
experiment | a scientific test | They did an experiment.
laboratory | a room for scientific work | She works in a laboratory.
discovery | finding something new | It was an important discovery.
researcher | a person who does research | Researchers found a new species.
observe | to watch carefully | Observe what happens.
evidence-based | based on facts | We need evidence-based policy.
peer-reviewed | checked by other experts | It's a peer-reviewed study.
findings | the results of research | The findings were surprising.
genetics | the study of genes | She studies genetics.
species | a group of similar animals or plants | It's a rare species.
molecule | a very small unit of a substance | Water molecules are tiny.
microscope | a tool that makes small things look bigger | Look through the microscope.`),
  vb("b2b-education-system", "Education systems", RL, "I can compare education systems.", "Compare schools in two countries.", `
state school | a free school paid for by the government | I went to a state school.
private school | a school that charges fees | Private schools are expensive.
boarding school | a school where students live | He went to boarding school.
compulsory | required by law | School is compulsory until sixteen.
syllabus | the topics in a course | The syllabus is very long.
continuous assessment | grading throughout a course | We have continuous assessment.
gap year | a year off before university | She took a gap year.
postgraduate | study after a first degree | He's doing postgraduate research.
academic year | the year from September to June | The academic year starts soon.
enrol | to officially join a course | Enrol before Friday.
distance learning | studying from home | I'm doing a distance learning course.
literacy | the ability to read and write | Literacy rates are rising.`),
  vb("b2b-critical-thinking", "Thinking critically", RL, "I can question claims and evidence.", "Analyse whether an advert is honest.", `
claim | a statement that something is true | The claim is not supported.
assume | to believe without proof | Don't assume he's right.
generalise | to make a broad statement from few examples | Don't generalise about people.
logical | reasonable and sensible | It's a logical conclusion.
flawed | having a weakness | The argument is flawed.
objective | not influenced by feelings | Try to be objective.
subjective | based on personal feelings | Taste is subjective.
evaluate | to judge the value of | Evaluate the sources.
sceptical | doubting that something is true | I'm sceptical about the results.
point out a flaw | to show a weakness | She pointed out a flaw in the plan.
evidence suggests | the facts indicate | Evidence suggests it works.
draw conclusions | to decide what is true | Don't draw conclusions too fast.`),
  vb("b2b-statistics", "Numbers and trends", RL, "I can describe graphs and statistics.", "Describe a graph about prices.", `
increase | to become larger | Prices increased sharply.
decrease | to become smaller | The number decreased.
rise steadily | to go up slowly and regularly | Sales rose steadily.
fall dramatically | to go down a lot | Profits fell dramatically.
fluctuate | to go up and down | Prices fluctuate.
plateau out | to stop rising and stay level | Growth has plateaued out.
level off | to stop rising or falling | Sales levelled off.
percentage | a part of 100 | A small percentage disagreed.
average | the middle value | The average age is 30.
majority | more than half | The majority agreed.
minority | less than half | A minority voted no.
double | to become twice as big | The price doubled.`),
  vb("b2b-government", "Government and politics", PC, "I can discuss government and politics.", "Explain how elections work in your country.", `
government | the group that runs a country | The government raised taxes.
parliament | the group that makes laws | Parliament voted on the bill.
minister | a member of the government | The health minister spoke.
vote | to choose in an election | Did you vote?
democracy | government by the people | We live in a democracy.
political party | an organised political group | Which party do you support?
law | a rule made by government | It's against the law.
tax | money paid to the government | Taxes are high here.
citizen | a member of a country | Every citizen can vote.
debate | a formal discussion | There was a debate on TV.
reform | a change to improve something | They want education reform.
public opinion | what most people think | Public opinion is divided.`),
  vb("b2b-social-issues", "Social issues", PC, "I can discuss social problems.", "Write about a social issue and a possible solution.", `
poverty | the state of being poor | Many families live in poverty.
inequality | unfair differences between groups | Income inequality is growing.
discrimination | unfair treatment | Discrimination is illegal.
homelessness | not having a home | Homelessness is rising.
welfare | help from the government for people in need | They depend on welfare.
unemployment rate | the percentage of people without jobs | The unemployment rate fell.
immigration | coming to live in a country | Immigration is a political issue.
human rights | basic rights of every person | Human rights must be protected.
equality | being equal | They fight for equality.
social media addiction | needing to use social media too much | Social media addiction is common.
ageing population | a population with more old people | Europe has an ageing population.
gap between rich and poor | the difference in wealth | The gap between rich and poor is widening.`),
  vb("b2b-law-justice", "Law and justice", PC, "I can talk about the legal system.", "Discuss whether punishments should be stricter.", `
crime | an illegal act | Crime has fallen.
offence | a crime | It's a serious offence.
charge | to formally accuse | He was charged with theft.
trial | a legal process in court | The trial lasted a week.
judge | the person who decides in court | The judge was fair.
witness statement | what a witness says | She gave a witness statement.
punishment | what happens to someone who breaks a rule | The punishment was too harsh.
community service | unpaid work as a punishment | He did community service.
illegal | against the law | It's illegal to park here.
legal | allowed by law | Is it legal?
penalty | a punishment for breaking a rule | The penalty is a large fine.
parole | early release from prison under conditions | He was released on parole.`),
  vb("b2b-healthcare-system", "Healthcare and policy", PC, "I can discuss healthcare systems.", "Compare public and private healthcare.", `
public healthcare | healthcare paid for by the state | Public healthcare is free here.
health insurance | insurance that pays medical costs | Do you have health insurance?
waiting time | how long you wait for treatment | Waiting times are long.
specialist | a doctor who knows one area well | See a heart specialist.
surgeon | a doctor who does operations | The surgeon was excellent.
consultant | a senior hospital doctor | The consultant saw me.
medical records | documents about your health | Your medical records are private.
pandemic | a disease spreading across the world | The pandemic changed our lives.
mental health services | care for mental health problems | We need better mental health services.
preventive care | care that stops illness starting | Preventive care saves money.
underfunded | without enough money | Hospitals are underfunded.
access to care | the ability to get healthcare | Rural areas have poor access to care.`),
  vb("b2b-urban-planning", "Cities and planning", PC, "I can discuss how cities are planned.", "Propose a change to improve your city.", `
urban | connected with cities | Urban areas are growing.
rural | connected with the countryside | Rural life is quieter.
sprawl | uncontrolled growth of a city | Urban sprawl destroys farmland.
green space | parks and gardens in a city | We need more green space.
high-rise | a very tall building | They live in a high-rise.
residential area | an area with houses | It's a quiet residential area.
industrial zone | an area with factories | The industrial zone is outside the city.
city planner | a person who designs city development | City planners want more parks.
cycle path | a path for bicycles | They built a new cycle path.
pedestrianise | to close a street to cars | They pedestrianised the main street.
housing shortage | not enough homes | There's a housing shortage.
amenities | useful local services | The area has good amenities.`),
  vb("b2b-identity", "Identity and belonging", CI, "I can talk about identity.", "Describe what shapes your identity.", `
background | your family, culture and experience | People from different backgrounds.
roots | where your family comes from | My roots are in the Black Sea.
upbringing | how you were raised | She had a strict upbringing.
values | beliefs about what is important | We share the same values.
ethnic | connected with a group's culture | It's an ethnic minority.
multicultural | with many cultures | London is very multicultural.
sense of belonging | feeling you are part of a group | Sport gives a sense of belonging.
tradition-bound | following traditions strictly | It's a tradition-bound village.
generation gap | differences between age groups | There's a big generation gap.
self-image | how you see yourself | Social media affects self-image.
peer group | people of the same age | Teenagers follow their peer group.
assimilate | to become part of a culture | Immigrants often assimilate.`),
  vb("b2b-arts-review", "Reviewing the arts", CI, "I can review films, books and art.", "Write a review of a film you saw.", `
gripping | very exciting | It's a gripping thriller.
thought-provoking | making you think | The film is thought-provoking.
overrated | thought to be better than it is | The book is overrated.
underrated | better than people think | It's an underrated film.
far-fetched | hard to believe | The plot is far-fetched.
cast | the actors in a film or play | The cast was brilliant.
storyline | the plot of a story | The storyline is simple.
critic | a person who reviews art | Critics loved it.
sequel | a film or book that continues a story | The sequel was better.
adaptation of a novel | a film based on a book | It's an adaptation of a novel.
must-see | something you should see | It's a must-see.
slow-paced | moving slowly | The film is slow-paced.`),
  vb("b2b-music-culture", "Music and performance", CI, "I can talk about music in depth.", "Describe how music affects your mood.", `
genre | a type of music or art | Jazz is my favourite genre.
lyrics writer | a person who writes song words | He's a talented lyrics writer.
composer | a person who writes music | Mozart was a composer.
orchestra | a large group of musicians | The orchestra played Beethoven.
live music | music played in front of people | I love live music.
gig | a concert, especially pop or rock | We went to a gig.
tune | a melody | It's a catchy tune.
catchy | easy to remember | The song is catchy.
record label | a company that produces music | She signed with a record label.
streaming service | a service for music or films online | I use a streaming service.
cover version | a new recording of an old song | It's a cover version.
chart | a list of the most popular songs | The song is top of the charts.`),
  vb("b2b-fashion", "Fashion and appearance", CI, "I can discuss fashion and image.", "Discuss whether fashion is important.", `
trendy | very fashionable | She wears trendy clothes.
outfit | a set of clothes | I love your outfit.
dress code | rules about what to wear | The dress code is formal.
casual | informal | Casual clothes are fine.
smart | neat and formal | Wear something smart.
fast fashion | cheap clothes made quickly | Fast fashion harms the planet.
brand name | the name of a well-known product | They only buy brand names.
image | the way others see you | Image is important in this job.
makeover | a change to improve appearance | The shop had a makeover.
accessory | an extra item like a bag or belt | Accessories complete an outfit.
tailor-made | made to fit | It's a tailor-made suit.
out of fashion | no longer fashionable | That style is out of fashion.`),
  vb("b2b-food-culture", "Food and culture", CI, "I can discuss food traditions.", "Describe the food culture of your country.", `
home cooking | food made at home | I prefer home cooking.
street food | food sold in the street | Istanbul has great street food.
staple food | basic food eaten often | Rice is a staple food.
local produce | food grown nearby | The restaurant uses local produce.
fusion | a mix of styles | It's Asian fusion cuisine.
delicacy | rare or expensive food | Caviar is a delicacy.
appetite | the desire to eat | I've lost my appetite.
savoury | salty, not sweet | I prefer savoury snacks.
mouth-watering | looking delicious | The cakes are mouth-watering.
bland | without much flavour | The soup is bland.
processed food | food changed with chemicals | Avoid processed food.
fussy eater | someone who doesn't like many foods | My son is a fussy eater.`),
  vb("b2b-remote-work", "Working remotely", DC, "I can discuss remote work.", "Explain the pros and cons of working from home.", `
remote work | working away from the office | Remote work is popular now.
work from home | to do your job at home | I work from home twice a week.
hybrid | mixing office and home work | We have a hybrid model.
home office | a room for working at home | I set up a home office.
video conference | a meeting over video | We had a video conference.
screen time | time spent on screens | Reduce your screen time.
isolation | being alone | Remote work can cause isolation.
self-discipline | the ability to control yourself | You need self-discipline.
time zone | a region with the same time | We work across time zones.
coworking space | a shared office | I rent a desk in a coworking space.
digital nomad | someone who works online while travelling | She's a digital nomad.
check in with | to contact someone to see how things are | I check in with my team daily.`),
  vb("b2b-online-tools", "Online tools", DC, "I can talk about online tools.", "Explain a tool you use to organise work.", `
cloud storage | saving files online | I save files in cloud storage.
collaborative document | a document many people edit | We use a collaborative document.
project management tool | software for planning projects | We use a project management tool.
chat app | an app for messages | Message me on the chat app.
screen sharing | showing your screen to others | Can you start screen sharing?
calendar invite | an invitation sent through a calendar | I sent a calendar invite.
shared drive | a place where a team keeps files | It's on the shared drive.
access rights | permissions to use files | Check your access rights.
sync | to update files on different devices | My phone syncs with my laptop.
template | a pattern to start from | Use this template.
dashboard | a screen showing key information | Check the dashboard.
integration | connecting different apps | The app has good integration.`),
  vb("b2b-cyber", "Cybersecurity", DC, "I can discuss online security.", "Explain how to protect a company's data.", `
cyberattack | an attack on computer systems | The bank suffered a cyberattack.
malware | harmful software | The file contained malware.
firewall | a system that blocks attacks | The firewall stopped the virus.
data leak | when private data is exposed | There was a data leak.
identity theft | stealing someone's personal information | Identity theft is growing.
antivirus | software that protects against viruses | Install antivirus software.
backup | a copy of data | Make a backup.
vulnerable | easily harmed | Old systems are vulnerable.
password manager | software that stores passwords | I use a password manager.
ransomware | software that locks files until you pay | Ransomware hit the hospital.
breach of security | a break in security | It was a serious breach of security.
safeguard | to protect | Safeguard your data.`),
  vb("b2b-ai-tech", "Technology and the future", DC, "I can discuss new technologies.", "Predict how technology will change jobs.", `
robotics | the science of robots | Robotics is changing factories.
virtual reality | a computer-made world you can enter | I tried virtual reality.
augmented reality | digital images added to the real world | The game uses augmented reality.
machine learning | computers learning from data | Machine learning improves search.
smart home | a home with connected devices | We have a smart home.
driverless car | a car that drives itself | Driverless cars are being tested.
3D printing | making objects layer by layer | 3D printing is used in medicine.
wearable | a device you wear | Wearables track your health.
chatbot | a computer program that chats | The website has a chatbot.
tech-savvy | good with technology | Young people are tech-savvy.
digital divide | the gap between people with and without technology | We must close the digital divide.
breakthrough technology | a major new technology | It's a breakthrough technology.`),
  vb("b2b-communication-online", "Communicating online", DC, "I can communicate well online.", "Write rules for a polite online discussion.", `
netiquette | polite behaviour online | Follow netiquette in forums.
thread | a series of messages on a topic | Read the whole thread.
emoji use | using small pictures in messages | Emoji use is informal.
misinterpret | to understand wrongly | Texts are easy to misinterpret.
tone of voice | how something sounds | Emails have no tone of voice.
reply all | sending a reply to everyone | Don't reply all.
troll | a person who posts to upset others | Don't feed the trolls.
flame war | an angry online argument | It turned into a flame war.
forum | an online discussion site | I asked on a forum.
lurk | to read without posting | I lurk in the group.
going off-topic | talking about something unrelated | Please stop going off-topic.
mute a chat | to stop notifications from a chat | I muted the group chat.`),
  vb("b2b-climate", "Climate and energy", SF, "I can discuss climate and energy.", "Argue for one type of renewable energy.", `
fossil fuels | coal, oil and gas | We must stop using fossil fuels.
carbon emissions | CO2 released into the air | Carbon emissions are rising.
greenhouse gas | a gas that traps heat | Methane is a greenhouse gas.
solar power | energy from the sun | Solar power is cheap now.
wind power | energy from the wind | Wind power is growing.
nuclear power | energy from atoms | Nuclear power is controversial.
energy-efficient | using little energy | Buy energy-efficient lights.
carbon neutral | producing no net carbon | The company is carbon neutral.
sea level | the height of the sea | Sea levels are rising.
heat wave risk | danger of extreme heat | Heat wave risk is increasing.
climate crisis | the serious climate situation | We face a climate crisis.
net zero | balancing emissions with removal | The goal is net zero by 2050.`),
  vb("b2b-waste", "Waste and consumption", SF, "I can discuss waste and consumption.", "Suggest ways to reduce waste at home.", `
landfill | a place where rubbish is buried | Most plastic ends up in landfill.
packaging | material around products | There's too much packaging.
food waste | food thrown away | Food waste is a big problem.
biodegradable | able to break down naturally | Use biodegradable bags.
zero waste | producing no rubbish | She lives a zero-waste life.
upcycle | to make old things into something better | I upcycled an old chair.
overconsumption | using too much | Overconsumption harms the planet.
disposable | made to be thrown away | Avoid disposable cups.
refill | to fill again | Refill your water bottle.
throwaway culture | a habit of throwing things away | We live in a throwaway culture.
microplastics | tiny pieces of plastic | Microplastics are in the sea.
consume | to use | We consume too much energy.`),
  vb("b2b-nature-conservation", "Conservation", SF, "I can discuss protecting nature.", "Explain why a species should be protected.", `
conservation | protecting nature | Conservation projects need money.
biodiversity | the variety of life | Biodiversity is falling.
extinct | no longer existing | Dinosaurs are extinct.
national park | a protected natural area | We visited a national park.
wildlife reserve | an area for protecting animals | It's a wildlife reserve.
poaching | illegal hunting | Poaching threatens elephants.
ecosystem | living things and their environment | Coral reefs are fragile ecosystems.
pollinator | an insect that carries pollen | Bees are important pollinators.
rainforest | a thick tropical forest | The Amazon rainforest is shrinking.
coral reef | a structure in the sea made by tiny animals | The coral reef is dying.
reforestation | planting trees again | Reforestation helps the climate.
rewilding | returning land to nature | Rewilding brings back wildlife.`),
  vb("b2b-sustainable-living", "Sustainable living", SF, "I can talk about a sustainable lifestyle.", "Describe changes you could make to live more sustainably.", `
sustainable | able to continue without harm | We need sustainable farming.
plant-based | made from plants | I eat a plant-based diet.
locally sourced | from nearby | We buy locally sourced food.
second-hand clothing | used clothes | I buy second-hand clothing.
car-free | without cars | It's a car-free zone.
public transport user | someone who uses buses and trains | I'm a public transport user.
ethical | morally right | I buy from ethical brands.
fair trade | trade that pays producers fairly | Buy fair trade coffee.
minimalism | owning only what you need | Minimalism is popular.
footprint | the effect of your actions on the environment | Reduce your footprint.
green energy supplier | a company selling renewable energy | We switched to a green energy supplier.
eco-conscious | caring about the environment | Eco-conscious shoppers check labels.`),
  vb("b2b-economy-daily", "Everyday economics", PD, "I can discuss prices and the economy.", "Explain why prices are rising.", `
price rise | an increase in price | There's been a price rise.
supply and demand | how availability and need affect price | Prices depend on supply and demand.
shortage | not enough of something | There's a fuel shortage.
exchange rate | the value of one currency in another | The exchange rate is bad.
currency | the money of a country | The euro is a strong currency.
economic growth | an increase in a country's wealth | Economic growth slowed.
wages | money paid for work | Wages haven't risen.
consumer spending | money people spend | Consumer spending fell.
boom | a time of fast growth | There was a housing boom.
crash market | a sudden fall in value | The market crashed.
savings account | a bank account for saving | Open a savings account.
financial advice | help with money decisions | Get financial advice.`),
  vb("b2b-persuasion", "Persuading and arguing", RL, "I can persuade and argue a point.", "Write a persuasive paragraph.", `
convince | to make someone believe | She convinced me to come.
persuade | to make someone agree to do | I persuaded him to stay.
argue that | to say with reasons | He argues that taxes are too high.
counterargument | an argument against | Consider the counterargument.
furthermore | in addition | Furthermore, it's cheaper.
in contrast | showing a difference | In contrast, rural areas are quiet.
undeniable | certainly true | The evidence is undeniable.
debatable | not certain | That's debatable.
strong point | a good argument | That's a strong point.
weak argument | a poor argument | It's a weak argument.
take a stand | to state a firm opinion | She took a stand on the issue.
substantiate a claim | to give evidence for a claim | Can you substantiate that claim?`),
  vb("b2b-feelings-complex", "Complex feelings", CI, "I can describe complex emotions.", "Describe a moment of mixed feelings.", `
bittersweet | happy and sad at the same time | Leaving was bittersweet.
apprehensive | worried about the future | I'm apprehensive about the move.
elated | extremely happy | She was elated by the news.
indifferent | not interested | He's indifferent to politics.
resentful | angry about unfair treatment | She felt resentful.
content | happy and satisfied | I'm content with my life.
overjoyed | extremely happy | They were overjoyed.
dismayed | worried and disappointed | We were dismayed by the result.
reluctant | not wanting to | He was reluctant to help.
torn | unable to decide | I'm torn between two jobs.
on edge | nervous | I've been on edge all day.
relieved feeling | the feeling when worry ends | It was a relieved feeling.`),
  vb("b2b-collocations-make-do", "Make and do", RL, "I can use make and do correctly.", "Write six sentences with make and do.", `
make a decision | to decide | We need to make a decision.
make a mistake | to do something wrong | Everyone makes mistakes.
make an effort | to try hard | Make an effort to listen.
make money | to earn | She makes a lot of money.
make sense | to be logical | It doesn't make sense.
make a complaint | to complain formally | I want to make a complaint.
do research | to study a subject | I'm doing research on climate.
do business | to trade | We do business with Spain.
do your best | to try as hard as you can | Just do your best.
do damage | to cause harm | The storm did a lot of damage.
do someone a favour | to help someone | Can you do me a favour?
do without | to manage without | I can't do without coffee.`),
  vb("b2b-collocations-take-have", "Take, have and get", RL, "I can use take, have and get collocations.", "Use six of these in a story.", `
take a risk | to do something dangerous | Don't take a risk.
take advantage of | to use an opportunity | Take advantage of the sale.
take part in | to participate | I took part in a race.
take responsibility | to accept you are responsible | Take responsibility for your actions.
take place event | to happen | The event takes place in May.
have a go | to try | Have a go at it.
have an argument | to argue | We had an argument.
have doubts | to be unsure | I have doubts about it.
get the hang of | to learn how to do | I'm getting the hang of it.
get rid of | to throw away | Get rid of old clothes.
get the message | to understand | I get the message.
get on someone's nerves | to annoy | The noise gets on my nerves.`),
  vb("b2b-idioms", "Everyday idioms", CI, "I can use common idioms.", "Tell a story using four idioms.", `
a piece of cake | very easy | The test was a piece of cake.
break the ice | to make people feel relaxed | He told a joke to break the ice.
cost an arm and a leg | to be very expensive | The car cost an arm and a leg.
hit the nail on the head | to describe exactly | You hit the nail on the head.
in hot water | in trouble | He's in hot water with his boss.
once in a blue moon | very rarely | I eat meat once in a blue moon.
under the weather | slightly ill | I feel under the weather.
the last straw | the final problem | That was the last straw.
on the same page | agreeing | Are we on the same page?
see eye to eye | to agree | We don't see eye to eye.
a blessing in disguise | something good that seemed bad | It was a blessing in disguise.
call it a day | to stop working | Let's call it a day.`),
  vb("b2b-linkers", "Linking ideas", RL, "I can link ideas in writing.", "Rewrite a paragraph with better linkers.", `
whereas | while, in contrast | I like tea, whereas she likes coffee.
despite | without being affected by | Despite the rain, we went.
although | even though | Although it was late, we stayed.
as a result | because of this | As a result, prices rose.
consequently | as a result | Consequently, the shop closed.
in addition | also | In addition, it's cheap.
moreover | also, more importantly | Moreover, it's safe.
however | but | However, it's expensive.
therefore | so | Therefore, we must act.
otherwise | if not | Hurry, otherwise we'll be late.
in spite of | despite | In spite of the cost, they bought it.
nonetheless | despite that | It was hard; nonetheless, we finished.`),
  vb("b2b-media-literacy", "Media and advertising", PC, "I can analyse media messages.", "Analyse an advert's techniques.", `
media coverage | how the media reports something | The event got wide media coverage.
press release | an official statement for the media | The company issued a press release.
propaganda | biased information to influence people | It was political propaganda.
sensationalism | making news shocking to attract attention | Tabloids use sensationalism.
tabloid | a popular newspaper with short stories | He reads a tabloid.
broadsheet | a serious newspaper | I prefer a broadsheet.
clickbait | headlines designed to get clicks | That article is clickbait.
fact-check | to check whether something is true | Always fact-check.
sponsored content | content paid for by a company | Watch out for sponsored content.
censorship | controlling what can be said | Censorship limits freedom.
freedom of speech | the right to say what you think | Freedom of speech is important.
target viewers | the audience a programme is for | Teenagers are the target viewers.`),
];
