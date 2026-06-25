import { getBasePlanForDate } from './adaptive';

export function buildSpeakingPrompt(date: string, weakSkills: any[] = []) {
  const plan = getBasePlanForDate(date);
  const weak = weakSkills?.[0]?.skill || 'fluency';

  return {
    date,
    title: `${plan.theme} Speaking Lab`,
    focus: plan.focus,
    weak_skill: weak,
    warmup: [
      `Say today's target out loud: ${plan.focus}`,
      'Repeat each target phrase three times.',
      'Do not translate in your head too long. Speak first, fix later.'
    ],
    guided_prompt: `Speak for 2 minutes about your real life using ${plan.focus}. Include Guatemala, work, or Spanish learning.`,
    open_prompt: `Speak for 5 minutes: What are you trying to become in Spanish, and why does it matter to you? Include at least two connectors and one sentence using today’s focus.`,
    required_targets: plan.targets.slice(0, 5),
    reflection_questions: [
      'Where did you freeze?',
      'Which sentence felt most natural?',
      'What did you want to say but could not say?'
    ]
  };
}

export function buildAssessmentSeed(weekStart: string) {
  return {
    week_start: weekStart,
    title: 'Weekly Fluency Assessment',
    sections: [
      {
        type: 'grammar',
        title: 'Grammar Check',
        items: [
          'Rewrite with pronouns: Mario explicó la lección a mí.',
          'Complete: Si tuviera más tiempo, yo ________.',
          'Correct: No creo que ellos tienen razón.',
          'Translate: When I arrived, he had already left.',
          'Choose por/para: Gracias ___ tu ayuda.'
        ]
      },
      {
        type: 'vocabulary',
        title: 'Vocabulary Check',
        items: [
          'Use aprovechar in a sentence.',
          'Use cabal naturally.',
          'Use mejorar in a professional sentence.',
          'Use todavía in a sentence.',
          'Use liderazgo in a sentence.'
        ]
      },
      {
        type: 'writing',
        title: 'Writing',
        prompt: 'Write 150–200 words about your Spanish journey. Include one sentence about Guatemala, one about work, and one about your future goals.'
      },
      {
        type: 'speaking',
        title: 'Speaking',
        prompt: 'Speak for 3–5 minutes about what Spanish fluency would change in your life. Then paste a transcript or notes.'
      }
    ]
  };
}

export function buildRecoveryPlan(date: string, missedDays: number, weakestSkill?: string) {
  const plan = getBasePlanForDate(date);
  const skill = weakestSkill || plan.focus;
  const minutes = missedDays >= 3 ? 20 : 30;

  return {
    date,
    missed_days: missedDays,
    title: missedDays >= 3 ? 'Recovery Session' : 'Light Catch-Up',
    estimated_minutes: minutes,
    message: 'No guilt. Today is about restarting the rhythm.',
    steps: [
      `5 minutes: review ${skill}.`,
      '5 minutes: complete 3 short drills.',
      '5 minutes: write 5 original sentences.',
      '5 minutes: speak one answer out loud.',
      missedDays >= 3 ? 'Optional: skip reading today and protect consistency.' : 'Optional: do today’s reading summary.'
    ],
    focus: skill
  };
}
