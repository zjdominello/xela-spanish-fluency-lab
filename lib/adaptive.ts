import { START_DATE, weeklyPlan } from './plan-data';

export type SkillKey =
  | 'double_pronouns'
  | 'conditional'
  | 'imperfect_subjunctive'
  | 'present_subjunctive'
  | 'perfect_tenses'
  | 'por_para'
  | 'preterite_imperfect'
  | 'guatemalan_spanish'
  | 'education_vocabulary'
  | 'connectors'
  | 'relative_pronouns'
  | 'fluency';

export const skillLabels: Record<SkillKey, string> = {
  double_pronouns: 'Double pronouns',
  conditional: 'Conditional',
  imperfect_subjunctive: 'Imperfect subjunctive',
  present_subjunctive: 'Present subjunctive',
  perfect_tenses: 'Perfect tenses',
  por_para: 'Por vs para',
  preterite_imperfect: 'Preterite vs imperfect',
  guatemalan_spanish: 'Guatemalan Spanish',
  education_vocabulary: 'Education vocabulary',
  connectors: 'Connectors',
  relative_pronouns: 'Relative pronouns',
  fluency: 'Conversation fluency'
};

export function daysBetween(start: string, end: string) {
  const a = new Date(start + 'T00:00:00');
  const b = new Date(end + 'T00:00:00');
  return Math.floor((b.getTime() - a.getTime()) / 86400000);
}

export function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export function getBasePlanForDate(dateIso: string) {
  let dayIndex = daysBetween(START_DATE, dateIso);
  if (dayIndex < 0) dayIndex = 0;
  const weekIndex = Math.floor(dayIndex / 7) % weeklyPlan.length;
  const day = (dayIndex % 7) + 1;
  const week = weeklyPlan[weekIndex];

  const dayTypes = [
    ['Foundation', 'Read the manual section, copy examples, and do controlled practice.'],
    ['Written Output', 'Write original sentences and submit them for correction.'],
    ['Listening + Noticing', 'Listen to Spanish and collect useful phrases.'],
    ['Speaking', 'Speak for five minutes using the weekly focus.'],
    ['Real-Life Spanish', 'Apply the weekly target to your work, Guatemala, coffee, friends, and travel.'],
    ['Review', 'Redo missed items and update your error log.'],
    ['Light Immersion', 'Enjoy Spanish without over-stopping. Notice three phrases.']
  ] as const;

  return {
    date: dateIso,
    week: week.week,
    day,
    dayType: dayTypes[day - 1][0],
    dayInstruction: dayTypes[day - 1][1],
    theme: week.theme,
    focus: week.focus,
    manual: week.manual,
    targets: [...week.targets],
    vocab: [...week.vocab],
    examples: [...week.examples],
    reading: `Read ${week.manual}. Focus on ${week.focus}.`,
    speaking: `Speak for 5 minutes using ${week.focus}.`,
    writing: `Write original sentences using the theme: ${week.theme}.`
  };
}

export function defaultSkillForTheme(theme: string): SkillKey {
  if (theme.includes('Double')) return 'double_pronouns';
  if (theme.includes('Conditional')) return 'conditional';
  if (theme.includes('Perfect')) return 'perfect_tenses';
  if (theme.includes('Subjunctive')) return 'present_subjunctive';
  if (theme.includes('Preterite')) return 'preterite_imperfect';
  if (theme.includes('Perífrasis')) return 'fluency';
  if (theme.includes('Connectors')) return 'connectors';
  if (theme.includes('Relative')) return 'relative_pronouns';
  if (theme.includes('Guatemalan')) return 'guatemalan_spanish';
  if (theme.includes('Education')) return 'education_vocabulary';
  return 'fluency';
}

export function buildPromptContext(basePlan: ReturnType<typeof getBasePlanForDate>, weakSkills: string[], recentMistakes: string[]) {
  return {
    basePlan,
    weakSkills,
    recentMistakes,
    instruction: 'Adjust tomorrow’s practice toward weak skills while keeping the current roadmap moving.'
  };
}
