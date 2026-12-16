export type GuidedSkill = "grammar" | "vocabulary" | "reading" | "speaking" | "writing";

/** Original study scaffolding; examples illustrate a method, not an answer to the current lesson. */
export type SkillGuide = {
  focus: string;
  steps: [string, string, string];
  example: { task: string; response: string; whyItWorks: string };
  selfCheck: [string, string, string];
  stretch: string;
};
export type LevelGuides = Record<GuidedSkill, SkillGuide>;
