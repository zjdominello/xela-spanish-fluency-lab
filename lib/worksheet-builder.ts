import { getBasePlanForDate } from './adaptive';

export function buildWorksheetSeed(date: string) {
  const plan = getBasePlanForDate(date);

  return {
    date,
    title: `${plan.theme} Worksheet`,
    theme: plan.theme,
    focus: plan.focus,
    estimated_minutes: 35,
    sections: [
      {
        type: 'warmup',
        title: 'A. Warm-up: recognize the pattern',
        instructions: `Circle or rewrite the target structure: ${plan.focus}.`,
        items: plan.examples.map((example, index) => ({
          id: `warmup_${index + 1}`,
          prompt: example,
          answer: ''
        }))
      },
      {
        type: 'controlled_practice',
        title: 'B. Controlled Practice',
        instructions: 'Complete each sentence using today’s target grammar.',
        items: plan.targets.slice(0, 6).map((target, index) => ({
          id: `controlled_${index + 1}`,
          prompt: `Use "${target}" in a complete sentence about your real life.`,
          answer: ''
        }))
      },
      {
        type: 'translation',
        title: 'C. Translation into Spanish',
        instructions: 'Translate naturally, not word-for-word.',
        items: [
          { id: 'translation_1', prompt: 'He explained it to me.', answer: '' },
          { id: 'translation_2', prompt: 'I want to improve my Spanish because I want to return to Guatemala.', answer: '' },
          { id: 'translation_3', prompt: 'Although I was tired, I practiced.', answer: '' }
        ]
      },
      {
        type: 'error_correction',
        title: 'D. Error Correction',
        instructions: 'Correct the sentence and explain the mistake briefly.',
        items: [
          { id: 'error_1', prompt: 'Mario lo me explicó.', answer: 'Mario me lo explicó.' },
          { id: 'error_2', prompt: 'Si tuviera más tiempo, estudiaras español.', answer: 'Si tuviera más tiempo, estudiaría español.' },
          { id: 'error_3', prompt: 'No creo que ellos tienen razón.', answer: 'No creo que ellos tengan razón.' }
        ]
      },
      {
        type: 'writing_prompt',
        title: 'E. Writing Prompt',
        instructions: 'Write 100–150 words in Spanish. Use today’s focus at least three times.',
        prompt: `Write about your Spanish journey, Guatemala, work, or coffee using: ${plan.focus}.`,
        answer: ''
      }
    ],
    vocab: plan.vocab,
    targets: plan.targets
  };
}
