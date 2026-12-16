import type { PracticeQuestion } from "../content";
import { q } from "./helpers";

/** Two extra questions for each original 3-question starter lesson, so every grammar quiz has five. */
export const coreExtraQuestions: Record<string, PracticeQuestion[]> = {
  be: [
    q("My parents ___ from Izmir.", ["is", "am", "are", "be"], 2, "Plural subject: are."),
    q("___ your brother a student?", ["Are", "Is", "Am", "Be"], 1, "Questions with he/she/it start with Is."),
  ],
  routines: [
    q("My sister ___ to work by bus.", ["go", "goes", "going", "is go"], 1, "He/she/it: add -es to go."),
    q("___ you play tennis at the weekend?", ["Does", "Are", "Do", "Is"], 2, "Questions with you: Do."),
  ],
  articles: [
    q("I have ___ umbrella in my bag.", ["a", "an", "the", "Ø"], 1, "Umbrella starts with a vowel sound: an."),
    q("I saw a cat. ___ cat was black.", ["A", "An", "The", "Ø"], 2, "Second mention: the."),
  ],
  "present-perfect": [
    q("Have you ever ___ a horse?", ["ride", "rode", "ridden", "riding"], 2, "Present perfect: have + past participle (ridden)."),
    q("She ___ in this company since 2021.", ["works", "has worked", "worked", "is working since"], 1, "Since + present perfect for an unfinished period."),
  ],
  "first-conditional": [
    q("If we ___ now, we'll catch the train.", ["leave", "will leave", "left", "leaving"], 0, "if + present simple."),
    q("You'll feel better if you ___ some rest.", ["will get", "get", "got", "would get"], 1, "The if-clause stays in the present."),
  ],
  "relative-clauses": [
    q("The phone ___ I bought last week is already broken.", ["who", "that", "whose", "where"], 1, "Things: that or which."),
    q("This is the friend ___ helped me move.", ["which", "who", "whose", "what"], 1, "People: who."),
  ],
  "past-modals": [
    q("The street is wet. It ___ rained in the night.", ["must have", "should have", "can't have", "must"], 0, "Confident deduction about the past."),
    q("He ___ seen us — he was looking the other way.", ["must have", "can't have", "should have", "would have"], 1, "Impossibility: can't have."),
  ],
  passive: [
    q("The results ___ next week.", ["will announce", "will be announced", "are announcing", "announced"], 1, "Future passive: will be + past participle."),
    q("Which sentence uses the passive correctly?", ["The road is repairing.", "The road is being repaired.", "The road being repaired.", "The road is repair."], 1, "Progressive passive: is being + past participle."),
  ],
  "third-conditional": [
    q("If I ___ the alarm, I wouldn't have been late.", ["heard", "had heard", "would hear", "have heard"], 1, "if + past perfect."),
    q("She would have passed if she ___ harder.", ["studied", "had studied", "would study", "has studied"], 1, "Unreal past condition: had + past participle."),
  ],
  inversion: [
    q("Not only ___ late, but he also forgot the report.", ["he arrived", "did he arrive", "he did arrive", "arrived he"], 1, "Not only + auxiliary + subject."),
    q("Rarely ___ such a clear explanation.", ["I have heard", "have I heard", "I heard", "heard I"], 1, "Rarely + inversion."),
  ],
  hedging: [
    q("Which claim is most cautious?", ["This proves the theory.", "This suggests the theory may be correct.", "This shows the theory is true.", "The theory is definitely right."], 1, "suggests … may: hedged claim."),
    q("The results ___ that the treatment is effective, but more data are needed.", ["prove", "appear to indicate", "confirm without doubt", "demonstrate clearly"], 1, "A tentative reporting verb."),
  ],
  "participle-clauses": [
    q("___ the email, she called the client.", ["Having read", "Read", "Having been reading it", "To have read"], 0, "Having + past participle: completed earlier."),
    q("Which sentence has a clear subject?", ["Walking home, the rain started.", "Walking home, I got caught in the rain.", "Walking home, it rained.", "Walking home, umbrellas were needed."], 1, "The participle's subject must be the main clause subject."),
  ],
  focus: [
    q("___ was the price that surprised me.", ["What", "It", "That", "This"], 1, "It-cleft: It was … that …"),
    q("What I need ___ a quiet place to work.", ["are", "is", "were", "be"], 1, "A what-cleft takes a singular verb."),
  ],
  concession: [
    q("___ its flaws, the plan deserves support.", ["Although", "Despite", "However", "Even"], 1, "Despite + noun phrase."),
    q("Which sentence concedes a point but keeps the conclusion?", ["Admittedly, it's costly; nonetheless, it's worth it.", "It's costly, so it's not worth it.", "It's costly and worth it.", "Because it's costly, it's worth it."], 0, "Admittedly … nonetheless: concession + conclusion."),
  ],
  counterfactual: [
    q("If I had taken that job, I ___ in London now.", ["would live", "would be living", "had lived", "will live"], 1, "Mixed conditional: past condition, present result."),
    q("If she weren't so careful, she ___ that error last week.", ["wouldn't spot", "wouldn't have spotted", "didn't spot", "won't spot"], 1, "Present condition, past result."),
  ],
};
