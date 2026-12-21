export type Question = {
  id: string;
  question: string;
  options: string[];
  multiple: boolean;
};

export type QuestionsResponse = {
  summary: string;
  category: string;
  questions: Question[];
};

export type Answer = {
  question: string;
  selected: string[];
  other?: string;
};

export type ModelSuggestion = {
  id: string;
  name: string;
  provider: string;
  access: string;
  cost: string;
  reason: string;
};

export type PromptResponse = {
  prompt: string;
  models: ModelSuggestion[];
  tips: string[];
};

export const CATEGORIES = [
  "coding",
  "app-building",
  "writing",
  "marketing",
  "research",
  "data-analysis",
  "education",
  "business",
  "image",
  "video",
  "audio",
  "other",
] as const;

export const MAX_IDEA_CHARS = 2000;
