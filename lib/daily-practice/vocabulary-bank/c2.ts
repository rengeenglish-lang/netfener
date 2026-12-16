import type { ExtendedVocabularyLesson } from "../learning-types";
import { vb } from "./helpers";

const KJ = "Knowledge and judgement", IR = "Institutions and responsibility", PA = "Public argument", CI = "Culture and interpretation", DD = "Digital discourse", SS = "Sustainability and systems";

export const c2VocabularyBank: ExtendedVocabularyLesson[] = [
  vb("c2b-precise-adjectives", "Precise evaluative adjectives", KJ, "I can evaluate ideas with precise adjectives.", "Review an argument using six of these adjectives.", `
spurious | false although seeming genuine | It was a spurious argument.
tenuous | very weak | The link is tenuous at best.
nebulous | vague and unclear | The plan remains nebulous.
salient | most noticeable or important | Here are the salient points.
germane | relevant to the subject | That detail isn't germane.
incisive | sharp and clear in thinking | She made an incisive comment.
perfunctory | done without care or interest | He gave a perfunctory nod.
egregious | outstandingly bad | It was an egregious error.
judicious | showing good judgement | A judicious use of resources.
cursory | quick and not thorough | A cursory glance at the data.
exhaustive | complete and thorough | An exhaustive review of the literature.
facile | too simple to be convincing | It's a facile explanation.`),
  vb("c2b-epistemology", "Knowledge and certainty", KJ, "I can discuss how we know things.", "Discuss how certain we can be about history.", `
empirical | based on observation or experiment | We need empirical evidence.
axiom | a statement accepted as true | It's an axiom of economics.
tautology | saying the same thing twice | 'Free gift' is a tautology.
paradox | a statement that contradicts itself but may be true | It's a paradox of choice.
conjecture | a guess without full evidence | It remains a conjecture.
postulate | to suggest as a basis for reasoning | Scientists postulated a new particle.
verifiable fact | a fact that can be checked | Stick to verifiable facts.
inductive | reasoning from examples to general rules | Inductive reasoning has limits.
deductive | reasoning from general rules to specific cases | It's a deductive argument.
dogma | beliefs accepted without question | Avoid dogma.
scepticism | a doubting attitude | Healthy scepticism is useful.
certitude | complete certainty | He spoke with certitude.`),
  vb("c2b-argument-verbs", "Verbs of argument", PA, "I can report arguments precisely.", "Summarise a debate using these verbs.", `
espouse | to support a belief | She espouses liberal values.
repudiate | to reject strongly | He repudiated the claims.
rebut | to argue against | She rebutted every point.
debunk | to show to be false | Scientists debunked the myth.
invalidate | to show to be wrong | New data invalidated the theory.
buttress | to support | Evidence buttresses her case.
gainsay | to deny | No one can gainsay her achievement.
belie | to give a false impression of | His smile belied his anger.
elucidate | to make clear | Please elucidate your point.
expound | to explain in detail | He expounded his theory.
adumbrate | to outline briefly | The report adumbrates future plans.
advocate | to publicly support a cause | She advocates prison reform.`),
  vb("c2b-rhetoric", "Rhetorical devices", PA, "I can identify rhetorical techniques.", "Analyse a famous speech's techniques.", `
anaphora | repeating words at the start of sentences | 'We shall fight…' uses anaphora.
antithesis | contrasting ideas side by side | 'Not for ourselves, but for others' is antithesis.
rhetorical device | a technique used to persuade | Repetition is a rhetorical device.
ethos | appeal based on credibility | The speaker relied on ethos.
logos | appeal based on logic | The argument uses logos.
straw man | misrepresenting an argument to attack it | That's a straw man.
ad hominem | attacking the person, not the argument | It was an ad hominem attack.
appeal to authority | using an expert's opinion as proof | It's an appeal to authority.
whataboutism | answering criticism by raising other issues | That's just whataboutism.
dog whistle | a coded message to a specific group | Critics called it a dog whistle.
soundbite | a short memorable phrase | The speech was full of soundbites.
grandstanding | behaving to impress an audience | Politicians love grandstanding.`),
  vb("c2b-nuanced-verbs", "Nuanced verbs of change", SS, "I can describe change with nuance.", "Describe a social change using six of these verbs.", `
erode | to destroy gradually | Trust has eroded over time.
galvanise | to shock into action | The crisis galvanised voters.
precipitate | to cause suddenly | The scandal precipitated his fall.
engender | to cause or create | The policy engendered resentment.
attenuate | to reduce in force | Measures attenuated the impact.
exacerbated tension | made worse conflict | Cuts led to exacerbated tension.
catalyse | to cause or speed up | The invention catalysed change.
supplant | to replace | Digital media supplanted print.
entrench | to fix firmly | Inequality became entrenched.
dissipate | to disappear gradually | The tension dissipated.
burgeon | to grow quickly | The industry burgeoned.
ossify | to become rigid and unchanging | The institution ossified.`),
  vb("c2b-governance", "Governance and accountability", IR, "I can discuss governance in depth.", "Evaluate how an institution holds power to account.", `
fiduciary | involving trust, especially with money | The board has a fiduciary duty.
probity | strong moral principles | Public officials need probity.
malfeasance | wrongdoing by an official | He was accused of malfeasance.
cronyism | giving jobs to friends | The government was accused of cronyism.
technocracy | rule by experts | Some favour technocracy.
devolution | transferring power to regions | Scottish devolution.
subsidiarity | deciding at the most local level possible | The principle of subsidiarity.
remit of authority | the area someone controls | It's outside his remit of authority.
statutory | required by law | It's a statutory requirement.
oversight body | an organisation that supervises | An independent oversight body.
public inquiry | an official investigation | There will be a public inquiry.
whistleblowing | reporting wrongdoing | Whistleblowing must be protected.`),
  vb("c2b-legal-nuance", "Legal language", IR, "I can understand formal legal language.", "Explain a contract clause in plain English.", `
hereinafter | from now on in this document | The buyer, hereinafter 'the Client'.
notwithstanding clause | a clause that applies despite others | See the notwithstanding clause.
indemnify | to protect against loss | The company will indemnify you.
jurisprudence | the theory of law | She studies jurisprudence.
tort | a wrong that leads to civil liability | Negligence is a tort.
injunction | a court order to stop something | They obtained an injunction.
affidavit | a written statement under oath | He signed an affidavit.
litigation | legal action | The dispute went to litigation.
plaintiff | the person who brings a case | The plaintiff won damages.
precedent case | an earlier case used as a guide | The judge cited a precedent case.
null and void | having no legal force | The contract is null and void.
force majeure | events beyond control | The clause covers force majeure.`),
  vb("c2b-ethics-adv", "Ethics and morality", KJ, "I can discuss complex ethical questions.", "Debate an ethical dilemma.", `
utilitarian | aiming for the greatest good | A utilitarian approach.
deontological | based on duties and rules | Deontological ethics.
relativism | the view that truth is relative | Moral relativism.
altruism | selfless concern for others | An act of pure altruism.
complicit | involved in wrongdoing | They were complicit in the fraud.
culpable | deserving blame | He was found culpable.
scruples | moral principles that stop you acting | He has no scruples.
moral compass | a sense of right and wrong | She has a strong moral compass.
expedient | convenient but perhaps not moral | It was politically expedient.
sanctimonious | acting morally superior | A sanctimonious speech.
ethical quandary | a difficult moral problem | It's an ethical quandary.
virtue ethics | ethics focused on character | Aristotle's virtue ethics.`),
  vb("c2b-literary-criticism", "Literary analysis", CI, "I can analyse literature in depth.", "Write a short critical analysis of a novel.", `
intertextuality | connections between texts | The novel is rich in intertextuality.
unreliability | not being trustworthy as a narrator | The narrator's unreliability is clear.
epistolary | written as letters | An epistolary novel.
picaresque | about the adventures of a rogue | A picaresque tale.
bildungsroman | a novel about growing up | It's a classic bildungsroman.
stream of consciousness | writing that follows thoughts | Woolf used stream of consciousness.
dramatic irony | when the audience knows more than characters | The scene uses dramatic irony.
catharsis | release of strong emotion | The ending provides catharsis.
pathetic fallacy | giving human feelings to nature | The storm is pathetic fallacy.
archetype | a typical example of a character | The hero is an archetype.
canon | works considered most important | It entered the literary canon.
oeuvre | the complete works of an artist | Her oeuvre spans forty years.`),
  vb("c2b-aesthetics", "Aesthetics and style", CI, "I can discuss style and beauty.", "Describe the style of an artist with precision.", `
baroque | highly ornate | Baroque architecture.
minimalist | very simple in style | A minimalist interior.
kitsch | in poor taste but fun | The decor was kitsch.
sublime | of great beauty or grandeur | A sublime landscape.
ephemeral | lasting a short time | Ephemeral street art.
pastoral | idealising country life | A pastoral painting.
gothic | dark and mysterious | A gothic novel.
surreal | dreamlike and strange | A surreal film.
chiaroscuro | strong contrast of light and dark | The painter's use of chiaroscuro.
juxtapose | to place side by side for contrast | The artist juxtaposes old and new.
idiosyncratic | peculiar to an individual | An idiosyncratic style.
derivative style | unoriginal style | Critics found it a derivative style.`),
  vb("c2b-culture-theory", "Cultural theory", CI, "I can discuss cultural theory.", "Explain a cultural concept with an example.", `
zeitgeist | the spirit of a time | The film captured the zeitgeist.
hegemony | dominance of one group | Cultural hegemony.
postmodernism | a movement questioning big narratives | Postmodernism rejects certainty.
orientalism | Western stereotyped view of the East | Said's critique of orientalism.
commodification | turning something into a product | The commodification of culture.
cultural capital | social assets like education | Cultural capital affects success.
the other | a group seen as different | Media often portrays the other.
gaze | a way of looking that shows power | The male gaze.
semiotics | the study of signs and symbols | Semiotics of advertising.
discourse analysis | studying language in context | She uses discourse analysis.
nostalgia industry | businesses selling the past | The nostalgia industry is booming.
high culture | arts considered serious | Opera is high culture.`),
  vb("c2b-media-critique", "Critiquing the media", DD, "I can critique media coverage.", "Critique how a story was reported.", `
spin | presenting information in a favourable way | The minister's statement was pure spin.
framing effect | how presentation changes judgement | The framing effect influenced voters.
agenda-setting | deciding what is important news | The media's agenda-setting role.
gatekeeping | controlling what gets published | Editorial gatekeeping.
media literacy | the ability to analyse media | Teach media literacy in schools.
partisan | strongly supporting one side | A partisan newspaper.
editorialise | to give opinions in news | The reporter editorialised.
op-ed | an opinion article | She wrote an op-ed.
embargo | a ban on publishing until a time | The report is under embargo.
off the record | not to be published | He spoke off the record.
source protection | keeping an informant's identity secret | Journalists value source protection.
exposé | a report revealing wrongdoing | An exposé on corruption.`),
  vb("c2b-digital-power", "Platforms and power", DD, "I can discuss platform power.", "Discuss whether platforms should be regulated.", `
platform monopoly | one platform dominating a market | Concerns about platform monopoly.
data broker | a company that sells personal data | Data brokers sell profiles.
surveillance capitalism | profiting from personal data | A critique of surveillance capitalism.
content moderation | reviewing posts for rules | Content moderation is hard.
shadow ban | hiding posts without telling the user | He claimed a shadow ban.
deplatform | to remove from a platform | The account was deplatformed.
interoperability | systems working together | Interoperability helps competition.
walled garden | a closed platform | Apps in a walled garden.
dark pattern | design that tricks users | That's a dark pattern.
digital sovereignty | control over digital infrastructure | Europe seeks digital sovereignty.
algorithmic amplification | algorithms spreading content widely | Algorithmic amplification of outrage.
terms of service | the rules users agree to | Read the terms of service.`),
  vb("c2b-information-disorder", "Information and truth", DD, "I can discuss misinformation.", "Explain how a false story spreads.", `
post-truth | when feelings matter more than facts | We live in a post-truth era.
conspiracy theory | belief in a secret plot | A popular conspiracy theory.
astroturfing | fake grassroots support | The campaign was astroturfing.
sockpuppet | a fake online identity | Sockpuppet accounts spread lies.
deep fake video | a realistic fake video | A deep fake video went viral.
provenance check | checking where information comes from | Do a provenance check.
debunking | showing something is false | Debunking takes time.
prebunking | warning people about false claims in advance | Prebunking can work.
information overload | too much information | Information overload causes stress.
credulous | too ready to believe | Credulous readers shared it.
gullible | easily tricked | Don't be gullible.
viral falsehood | a lie that spreads widely | A viral falsehood about vaccines.`),
  vb("c2b-systems-thinking", "Systems thinking", SS, "I can analyse problems as systems.", "Map the causes of a complex problem.", `
interdependence | depending on each other | Global interdependence.
emergent | arising from interactions | Emergent behaviour in systems.
equilibrium | a state of balance | The market reached equilibrium.
leverage point system | a place to intervene effectively | Find the leverage point in the system.
cascade | a series of effects | A cascade of failures.
resilient system | a system that recovers | We need a resilient system.
bottleneck effect | a point that limits flow | The bottleneck effect slowed production.
unintended outcome | an unexpected result | An unintended outcome of the policy.
holistic view | seeing the whole picture | Take a holistic view.
reductionist | simplifying into parts | A reductionist approach.
nonlinear | not proportional | Nonlinear effects are hard to predict.
self-reinforcing | making itself stronger | A self-reinforcing cycle.`),
  vb("c2b-environment-policy", "Environmental policy", SS, "I can discuss environmental policy.", "Evaluate a climate policy.", `
cap and trade | a system limiting emissions with tradable permits | A cap and trade scheme.
carbon budget | the amount of CO2 that can still be emitted | We are using up our carbon budget.
adaptation strategy | a plan to cope with change | A national adaptation strategy.
just transition | a fair shift to a green economy | Workers need a just transition.
green levy | an environmental tax | A green levy on flights.
polluter pays | the principle that polluters cover costs | The polluter pays principle.
environmental impact | the effect on nature | Assess the environmental impact.
precautionary principle | acting to avoid possible harm | Apply the precautionary principle.
ecocide | destruction of the natural environment | Calls to make ecocide a crime.
stewardship | responsible management | Environmental stewardship.
degrowth | reducing economic growth for sustainability | The degrowth movement.
green growth | growth that protects the environment | A strategy for green growth.`),
  vb("c2b-economics-adv", "Advanced economics", SS, "I can discuss economic theory.", "Explain an economic concept in plain English.", `
market failure | when markets don't work efficiently | Pollution is a market failure.
public good | something available to all | Clean air is a public good.
free rider | someone who benefits without paying | The free rider problem.
rent-seeking | gaining wealth without creating value | Rent-seeking behaviour.
fiscal stimulus | government spending to boost growth | A fiscal stimulus package.
quantitative easing | a central bank creating money | Quantitative easing lowered rates.
opportunity cost choice | the value of the best alternative | Consider the opportunity cost of each choice.
comparative advantage | producing something more efficiently | Trade is based on comparative advantage.
behavioural economics | economics including psychology | Behavioural economics explains choices.
nudge | a small push to change behaviour | A nudge towards saving.
wealth gap | the difference in wealth | The wealth gap widened.
universal basic income | a regular payment to all citizens | Trials of universal basic income.`),
  vb("c2b-formal-adverbs", "Formal adverbs", PA, "I can use formal adverbs.", "Rewrite a paragraph with formal adverbs.", `
nominally | in name only | He is nominally in charge.
ultimately | in the end | Ultimately, it's your choice.
inherently | as a basic quality | Risk is inherently part of business.
invariably | always | He invariably arrives late.
unequivocally | without any doubt | She unequivocally denied it.
categorically | absolutely | I categorically refuse.
tacitly | without saying directly | They tacitly agreed.
ironically | in an unexpected way | Ironically, the safety test caused an accident.
inexorably | in a way that cannot be stopped | Prices rose inexorably.
irrevocably | in a way that cannot be changed | Things changed irrevocably.
ostensible | appearing true but perhaps not | The ostensible reason was cost.
disproportionately | to an unfair degree | Cuts affected the poor disproportionately.`),
  vb("c2b-literary-vocab", "Literary vocabulary", CI, "I can understand literary vocabulary.", "Describe a scene using six literary words.", `
melancholy | a deep sadness | A sense of melancholy.
reverie | a daydream | Lost in reverie.
ethereal | delicate and light | Ethereal music.
luminous | full of light | A luminous sky.
desolate | empty and sad | A desolate landscape.
languid | slow and relaxed | A languid afternoon.
tumultuous | noisy and confused | A tumultuous crowd.
serene | calm and peaceful | A serene lake.
foreboding | a feeling that something bad will happen | A sense of foreboding.
wistful | sadly longing | A wistful smile.
incandescent | glowing, or very angry | Incandescent with rage.
sepulchral | gloomy, like a tomb | A sepulchral silence.`),
  vb("c2b-character-c2", "Character adjectives", CI, "I can describe character with nuance.", "Write a character sketch using six adjectives.", `
irascible | easily angered | An irascible old man.
garrulous | talking too much | A garrulous neighbour.
taciturn | saying very little | A taciturn farmer.
supercilious | behaving as if superior | A supercilious waiter.
ingenuous | innocent and trusting | An ingenuous question.
disingenuous remark | an insincere comment | That was a disingenuous remark.
capricious | changing mood suddenly | A capricious boss.
punctilious | very careful about rules | A punctilious accountant.
phlegmatic | calm and unemotional | A phlegmatic response.
cantankerous | bad-tempered | A cantankerous customer.
ebullient | full of energy and enthusiasm | An ebullient host.
mercurial | changing quickly | A mercurial genius.`),
  vb("c2b-latin-greek", "Latin and Greek expressions", KJ, "I can use Latin and Greek expressions in English.", "Use four expressions in formal sentences.", `
ad infinitum | forever | It could go on ad infinitum.
alma mater | the school you went to | She returned to her alma mater.
carpe diem | seize the day | Carpe diem — go for it.
caveat | a warning | One caveat: costs may rise.
de jure | according to law | De jure equality.
ex officio | because of a position | An ex officio member.
modus operandi | a way of working | His modus operandi.
persona non grata | an unwelcome person | He became persona non grata.
prima facie | at first sight | Prima facie evidence.
sine qua non | an essential condition | Trust is the sine qua non.
terra incognita | unknown territory | AI law is terra incognita.
magnum opus | a person's greatest work | Her magnum opus.`),
  vb("c2b-idioms-c2", "Sophisticated idioms", PA, "I can use sophisticated idioms.", "Use five idioms in a persuasive paragraph.", `
a Pyrrhic victory | a win that costs too much | It was a Pyrrhic victory.
the writing on the wall | signs of coming failure | The writing was on the wall.
a poisoned chalice | something attractive but harmful | The job was a poisoned chalice.
an Achilles heel | a weak point | Cost is the plan's Achilles heel.
to cross the Rubicon | to pass a point of no return | They crossed the Rubicon.
a Trojan horse | a hidden threat | The offer was a Trojan horse.
to open Pandora's box | to create many problems | It opened Pandora's box.
a Catch-22 | an impossible situation | It's a Catch-22.
the tip of the iceberg | a small visible part of a big problem | It's the tip of the iceberg.
to have the last laugh | to succeed in the end | She had the last laugh.
a storm in a teacup | a fuss about nothing | It's a storm in a teacup.
to grasp the nettle | to deal with a difficult problem | Time to grasp the nettle.`),
  vb("c2b-science-c2", "Science and research", KJ, "I can discuss advanced research ideas.", "Explain a scientific controversy.", `
replication crisis | many studies failing to repeat | Psychology faces a replication crisis.
p-hacking | manipulating data to get significant results | P-hacking undermines trust.
meta-analysis | combining many studies | A meta-analysis of 50 trials.
effect size | the strength of a result | The effect size was small.
statistical significance | a result unlikely to be chance | It reached statistical significance.
null hypothesis | the assumption of no effect | We rejected the null hypothesis.
double-blind | neither patients nor researchers know | A double-blind trial.
confounding variable | a hidden factor affecting results | Age was a confounding variable.
paradigm | a model or framework | A new scientific paradigm.
peer reviewer | an expert who checks research | The peer reviewer asked for changes.
preprint | a paper shared before review | It's only a preprint.
open access | freely available | Open access journals.`),
  vb("c2b-philosophy", "Philosophy", KJ, "I can discuss philosophical ideas.", "Explain a philosophical idea simply.", `
existentialism | the philosophy of individual freedom and meaning | Sartre's existentialism.
determinism | the belief that all events are caused | Determinism versus free will.
free will | the ability to choose | Do we have free will?
nihilism | the belief that life has no meaning | Nihilism rejects values.
pragmatism | judging ideas by results | American pragmatism.
idealism | the belief that ideas shape reality | Platonic idealism.
materialism | the belief that only matter exists | Philosophical materialism.
stoicism | accepting what you cannot change | Stoicism is popular again.
metaphysics | the study of reality | A question of metaphysics.
ontology | the study of being | Ontology asks what exists.
dialectic | reasoning through opposing ideas | Hegel's dialectic.
categorical imperative | Kant's moral rule | The categorical imperative.`),
  vb("c2b-psychology-c2", "Mind and behaviour", KJ, "I can discuss cognitive biases.", "Explain three biases with examples.", `
cognitive dissonance | discomfort from conflicting beliefs | Smokers feel cognitive dissonance.
anchoring | relying too much on the first information | Anchoring affects prices.
availability heuristic | judging by examples that come to mind | The availability heuristic distorts risk.
hindsight bias | believing you knew it all along | Hindsight bias is common.
groupthink | bad decisions from desire for agreement | Groupthink led to failure.
loss aversion | preferring to avoid losses | Loss aversion affects investors.
Dunning-Kruger effect | overestimating ability when unskilled | A case of the Dunning-Kruger effect.
sunk cost fallacy | continuing because of past investment | The sunk cost fallacy.
halo effect | one good trait affecting overall judgement | The halo effect in interviews.
self-serving bias | taking credit for success only | A self-serving bias.
projection | attributing your feelings to others | That's projection.
rationalisation | justifying behaviour with reasons | It's just rationalisation.`),
  vb("c2b-negotiation-diplomacy", "Diplomatic language", IR, "I can use diplomatic language.", "Rewrite blunt statements diplomatically.", `
with all due respect | used before disagreeing politely | With all due respect, I disagree.
I take your point | I understand your argument | I take your point, but…
if I may | used to politely add something | If I may, one more thing.
to put it mildly | understating something | It was, to put it mildly, a disaster.
let's agree to differ | to accept disagreement | Let's agree to differ.
point taken | I accept your point | Point taken.
I'd venture | I'd suggest cautiously | I'd venture that it's too early.
broadly in agreement | mostly agreeing | We're broadly in agreement.
with respect to | concerning | With respect to costs…
a constructive dialogue | a useful conversation | We had a constructive dialogue.
on balance | considering everything | On balance, it's worth it.
in fairness | to be fair | In fairness, she tried.`),
  vb("c2b-institutions-public", "Public institutions", IR, "I can discuss public institutions.", "Discuss the role of a public institution.", `
civil service | government departments and staff | She works in the civil service.
public sector | organisations run by the state | Public sector wages.
private sector | businesses not run by the state | The private sector grew.
quango | a semi-public organisation | Funding for quangos was cut.
think tank | a group that researches policy | A right-wing think tank.
regulator | an organisation that oversees an industry | The energy regulator.
watchdog | an organisation that monitors | A consumer watchdog.
public trust | people's confidence in institutions | Public trust is falling.
institutional racism | racism built into an organisation | A report on institutional racism.
reform agenda | a plan for changes | The reform agenda stalled.
endowment | money given to an institution | The university's endowment.
trustee | a person who manages an organisation | A board of trustees.`),
  vb("c2b-workplace-c2", "Leadership language", IR, "I can discuss leadership at a high level.", "Describe an effective leadership style.", `
servant leadership | leading by serving others | She practises servant leadership.
psychological safety | feeling safe to speak up | Teams need psychological safety.
stakeholder capitalism | business serving all stakeholders | A shift to stakeholder capitalism.
succession planning | preparing future leaders | Succession planning is weak.
organisational culture | shared values in an organisation | Organisational culture shapes behaviour.
change management | managing organisational change | Change management is hard.
empowerment | giving people power | Employee empowerment.
accountability culture | a culture of responsibility | An accountability culture.
silo mentality | departments not sharing | Break down the silo mentality.
thought leadership | influential ideas | The firm's thought leadership.
emotional intelligence | understanding emotions | Leaders need emotional intelligence.
strategic foresight | thinking about the future | Strategic foresight matters.`),
  vb("c2b-urban-c2", "Cities and society", SS, "I can discuss urban issues in depth.", "Discuss the future of cities.", `
gentrifier | a wealthier newcomer to an area | Gentrifiers raised prices.
displacement effect | people forced out by change | The displacement effect of rising rents.
mixed-use | combining homes and shops | A mixed-use development.
fifteen-minute city | a city where needs are close | The fifteen-minute city idea.
smart city | a city using data and technology | A smart city project.
placemaking | designing public spaces with communities | Placemaking improves streets.
urban heat island | a city warmer than its surroundings | The urban heat island effect.
brownfield site | previously developed land | Build on brownfield sites.
greenfield site | land never built on | Protect greenfield sites.
social housing | housing provided for people on low incomes | More social housing is needed.
walkability | how easy an area is to walk | The area's walkability is high.
liveability | how good a place is to live in | Vienna tops liveability rankings.`),
  vb("c2b-health-policy", "Health and society", SS, "I can discuss public health policy.", "Evaluate a public health measure.", `
social determinants of health | conditions that affect health | Housing is a social determinant of health.
health inequality | unfair differences in health | Health inequality is growing.
herd immunity | protection when most are immune | Vaccines create herd immunity.
epidemiology | the study of disease patterns | She works in epidemiology.
morbidity | the rate of disease | High morbidity rates.
mortality rate | the rate of deaths | Infant mortality rates fell.
preventive medicine | medicine that prevents illness | Invest in preventive medicine.
lifestyle disease | an illness linked to how people live | Diabetes is a lifestyle disease.
health literacy | understanding health information | Improve health literacy.
triage | deciding who needs care first | Hospital triage.
universal healthcare | healthcare for everyone | The case for universal healthcare.
public health emergency | a serious health threat | A public health emergency was declared.`),
  vb("c2b-tech-future", "Technology and society", DD, "I can discuss the future of technology.", "Debate the risks of a new technology.", `
singularity | the point when AI surpasses humans | Talk of the singularity.
transhumanism | using technology to improve humans | Critics of transhumanism.
automation anxiety | fear of jobs being automated | Automation anxiety is widespread.
techno-optimism | belief technology will solve problems | Naive techno-optimism.
techno-scepticism | doubt about technology | Healthy techno-scepticism.
existential risk | a threat to humanity's survival | AI as an existential risk.
explainability | understanding how AI decides | Explainability is required.
alignment problem | making AI follow human values | The alignment problem.
quantum computing | computing using quantum physics | Quantum computing is advancing.
biometric data | data about the body | Biometric data must be protected.
digital twin | a virtual copy of a real system | A digital twin of the factory.
tech regulation | laws for technology | Tech regulation is lagging.`),
  vb("c2b-online-identity", "Identity online", DD, "I can discuss online identity.", "Discuss how people present themselves online.", `
curated self | a carefully selected online image | Social media shows a curated self.
performative | done to be seen | Performative activism.
parasocial | a one-sided relationship with a celebrity | A parasocial relationship.
digital persona | an online identity | Her digital persona is confident.
oversharing | sharing too much personal information | Oversharing online is risky.
FOMO | fear of missing out | Social media causes FOMO.
doomscrolling | reading bad news endlessly | Stop doomscrolling.
digital detox | a break from devices | I need a digital detox.
authenticity | being genuine | Audiences value authenticity.
online disinhibition | behaving differently online | The online disinhibition effect.
self-presentation | how you show yourself | Self-presentation online.
pseudonymous | using a false name | A pseudonymous writer.`),
  vb("c2b-debate-structure", "Structuring argument", PA, "I can structure complex arguments.", "Write a structured argument on a controversial topic.", `
thesis statement | the main claim of an essay | State your thesis statement clearly.
concession clause | a clause admitting a counterpoint | Begin with a concession clause.
refutation | proving an argument wrong | A strong refutation.
caveat emptor | let the buyer beware | Caveat emptor applies.
line of reasoning | a series of logical steps | Follow the line of reasoning.
it stands to reason | it is logical | It stands to reason that prices rise.
by extension | in the same way | By extension, this applies to all.
to that end | for that purpose | To that end, we propose…
be that so | even if that is true | Be that so, we must act.
in the final analysis | when everything is considered | In the final analysis, it failed.
mutatis mutandis | with necessary changes | The rules apply mutatis mutandis.
ipso facto | by that very fact | He's a citizen, ipso facto eligible.`),
  vb("c2b-evaluation-c2", "Nuanced evaluation", PA, "I can evaluate with fine distinctions.", "Evaluate a policy with nuance.", `
commendable | deserving praise | A commendable effort.
laudable | deserving praise | Laudable aims.
lamentable | very disappointing | A lamentable result.
deplorable | very bad | Deplorable conditions.
untenable | impossible to defend | His position is untenable.
indefensible | impossible to justify | The decision is indefensible.
compelling case | a strong argument | She made a compelling case.
spurious claim | a false claim | It was a spurious claim.
plausible account | a believable explanation | A plausible account of events.
contentious | causing disagreement | A contentious issue.
unassailable | impossible to challenge | An unassailable lead.
questionable | doubtful | Questionable methods.`),
  vb("c2b-history-c2", "Historiography", CI, "I can discuss how history is written.", "Compare two accounts of a historical event.", `
historiography | the study of how history is written | Changes in historiography.
primary source | an original document from the time | Use primary sources.
secondary source | a later analysis | Compare secondary sources.
anachronism | something from the wrong time | The film has an anachronism.
hagiography | an over-flattering biography | It reads like hagiography.
whig history | history as inevitable progress | A critique of whig history.
revisionist | reinterpreting history | A revisionist account.
grand narrative | a big overarching story | Postmodernists reject grand narratives.
contested history | history people disagree about | It's a contested history.
collective trauma | shared painful memory | A nation's collective trauma.
founding myth | a story about a nation's origin | The founding myth of the republic.
memorialisation | remembering through monuments | The politics of memorialisation.`),
  vb("c2b-verbs-criticism", "Criticising and praising", PA, "I can criticise and praise with precision.", "Write a balanced review.", `
excoriate | to criticise very severely | Critics excoriated the film.
pillory | to criticise publicly | He was pilloried in the press.
castigate | to criticise strongly | She castigated the board.
denigrate | to criticise unfairly | Don't denigrate their work.
belittle | to make seem unimportant | He belittled her efforts.
eulogise | to praise highly | They eulogised the leader.
acclaim | to praise publicly | The book was widely acclaimed.
venerate | to respect greatly | They venerate their elders.
pay tribute to | to show respect for | We pay tribute to the volunteers.
damn with faint praise | to criticise by praising weakly | The review damned it with faint praise.
lionise | to treat as a celebrity | The press lionised him.
rebuke | to criticise sharply | The judge rebuked the lawyer.`),
  vb("c2b-sustainability-c2", "Sustainability debates", SS, "I can discuss sustainability debates.", "Argue for or against a sustainability policy.", `
greenhushing | hiding green actions to avoid criticism | Some firms practise greenhushing.
carbon leakage | emissions moving to other countries | The risk of carbon leakage.
rebound consumption | using more after efficiency gains | Rebound consumption cancels savings.
planetary boundaries | limits for a safe planet | We exceed planetary boundaries.
regenerative | restoring natural systems | Regenerative agriculture.
eco-anxiety | worry about the environment | Young people feel eco-anxiety.
climate justice | fairness in climate action | Climate justice for poorer nations.
loss and damage | climate harm to poorer countries | A loss and damage fund.
stranded asset | an investment that loses value | Coal plants as stranded assets.
sufficiency | having enough, not more | A focus on sufficiency.
geoengineering | large-scale climate intervention | Geoengineering is risky.
carbon capture | removing CO2 from the air | Carbon capture technology.`),
  vb("c2b-connectors-c2", "Sophisticated connectors", PA, "I can link ideas with sophisticated connectors.", "Write an argument using five connectors.", `
insofar | to the degree that | Insofar it helps, it's good.
notwithstanding this | despite this | Notwithstanding this, we proceed.
that being said | however | That being said, there are risks.
be it as it may | nevertheless | Be it as it may, we continue.
whereupon | after which | He spoke, whereupon they left.
wherein | in which | A system wherein all vote.
heretofore | until now | Heretofore unknown.
henceforth | from now on | Henceforth, rules apply.
in the same vein | similarly | In the same vein, prices rose.
by contrast | in contrast | By contrast, sales fell.
in point of fact | actually | In point of fact, he was absent.
all things being equal | if nothing else changes | All things being equal, it works.`),
];
