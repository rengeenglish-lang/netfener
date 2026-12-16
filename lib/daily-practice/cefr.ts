import type { PracticeLevel } from "./content";

export const cefrSources = [
  { title: "Council of Europe: CEFR descriptors", href: "https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-descriptors-search" },
  { title: "Europass: language skills self-assessment", href: "https://europass.europa.eu/en/common-european-framework-reference-language-skills" },
];

export const communicationModes = {
  reception: { en: "Understand", tr: "Anla" },
  production: { en: "Express yourself", tr: "Kendini ifade et" },
  interaction: { en: "Exchange ideas", tr: "Fikir alışverişi yap" },
  mediation: { en: "Help others understand", tr: "Başkalarının anlamasına yardımcı ol" },
};

type Profile = { purpose: string; support: string; checkpoints: { skill: string; canDo: string }[] };
/** Original teaching goals informed by CEFR descriptors, rather than an official grammar inventory. */
export const cefrProfiles: Record<PracticeLevel, Profile> = {
  A1: {
    purpose: "Meet everyday needs with simple words and short sentences.",
    support: "Use pictures, models, repetition and slow, clear speech.",
    checkpoints: [
      { skill: "Listening", canDo: "Pick out a name, time or place in clear instructions." },
      { skill: "Reading", canDo: "Find familiar information in a short notice or message." },
      { skill: "Speaking", canDo: "Introduce yourself and describe a familiar person or place." },
      { skill: "Writing", canDo: "Write a short personal message using a model." },
      { skill: "Interaction", canDo: "Ask and answer simple questions with a helpful partner." },
      { skill: "Mediation", canDo: "Pass on a simple detail someone else needs." },
    ],
  },
  A2: {
    purpose: "Handle familiar routines and share simple experiences.",
    support: "Use predictable situations, clear speech and brief planning time.",
    checkpoints: [
      { skill: "Listening", canDo: "Follow the main information in a short everyday exchange." },
      { skill: "Reading", canDo: "Locate useful details in everyday information and correspondence." },
      { skill: "Speaking", canDo: "Describe routines and past events in connected simple sentences." },
      { skill: "Writing", canDo: "Write a useful invitation, description or personal reply." },
      { skill: "Interaction", canDo: "Make arrangements and ask for clarification in routine exchanges." },
      { skill: "Mediation", canDo: "Explain the key information in a short everyday text." },
    ],
  },
  B1: {
    purpose: "Communicate independently about familiar interests, work and experiences.",
    support: "Plan key points, check unfamiliar words and ask follow-up questions.",
    checkpoints: [
      { skill: "Listening", canDo: "Follow the main points and relevant details of clear speech." },
      { skill: "Reading", canDo: "Understand straightforward articles and the reasons behind a viewpoint." },
      { skill: "Speaking", canDo: "Describe experiences and support a view with reasons." },
      { skill: "Writing", canDo: "Produce connected text with a clear sequence of ideas." },
      { skill: "Interaction", canDo: "Keep a familiar conversation going and resolve practical problems." },
      { skill: "Mediation", canDo: "Summarise useful points so a group can make a decision." },
    ],
  },
  B2: {
    purpose: "Develop detailed ideas and take an active part in discussion.",
    support: "Compare evidence, organise a position and adjust your explanation.",
    checkpoints: [
      { skill: "Listening", canDo: "Follow developed arguments and distinguish speakers' positions." },
      { skill: "Reading", canDo: "Interpret arguments, supporting evidence and the writer's purpose." },
      { skill: "Speaking", canDo: "Present a detailed case and weigh advantages against drawbacks." },
      { skill: "Writing", canDo: "Develop an organised argument for a particular audience." },
      { skill: "Interaction", canDo: "Build on others' ideas and negotiate a practical outcome." },
      { skill: "Mediation", canDo: "Explain and compare information while representing viewpoints fairly." },
    ],
  },
  C1: {
    purpose: "Use English flexibly for demanding social, professional and academic purposes.",
    support: "Attend to implied meaning, register, structure and precision.",
    checkpoints: [
      { skill: "Listening", canDo: "Follow complex discussion and recognise unstated relationships." },
      { skill: "Reading", canDo: "Interpret demanding texts, nuance and implicit attitudes." },
      { skill: "Speaking", canDo: "Develop complex ideas fluently with clear emphasis and structure." },
      { skill: "Writing", canDo: "Create well-structured text with an appropriate style and conclusion." },
      { skill: "Interaction", canDo: "Contribute flexibly and handle disagreement with tact." },
      { skill: "Mediation", canDo: "Synthesize complex material into an explanation suited to others." },
    ],
  },
  C2: {
    purpose: "Express fine distinctions and interpret complex meaning with precision.",
    support: "Evaluate implication, rhetorical effect, cultural reference and audience needs.",
    checkpoints: [
      { skill: "Listening", canDo: "Interpret subtle implications, allusions and complex spoken argument." },
      { skill: "Reading", canDo: "Evaluate stylistic choices and contrasting interpretations of complex texts." },
      { skill: "Speaking", canDo: "Convey delicate distinctions with flexible phrasing and emphasis." },
      { skill: "Writing", canDo: "Shape precise, persuasive text with a controlled individual voice." },
      { skill: "Interaction", canDo: "Manage sensitive exchanges and reformulate ideas without losing nuance." },
      { skill: "Mediation", canDo: "Reconcile complex sources while preserving uncertainty and differing perspectives." },
    ],
  },
};
