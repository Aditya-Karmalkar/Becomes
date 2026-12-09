export const designModelChoices = {
  nemotron: "nvidia/nemotron-3.5-super-vl-120b-a12b",
  mistral: "mistralai/mistral-large-4-1t-a52b",
  stepfun: "stepfun-ai/step-5-preview",
} as const;

export type DesignModelChoice = keyof typeof designModelChoices;
