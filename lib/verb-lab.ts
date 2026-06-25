import { getBasePlanForDate } from './adaptive';

export type VerbItem = {
  id: string;
  type: 'full_conjugation' | 'rapid_form' | 'sentence_fill' | 'transformation' | 'personal_sentence' | 'oral_drill';
  infinitive?: string;
  tense?: string;
  person?: string;
  prompt: string;
  answer?: string;
};

export const coreVerbs = [
  { infinitive: 'ser', family: 'irregular_core' },
  { infinitive: 'estar', family: 'irregular_core' },
  { infinitive: 'tener', family: 'irregular_core' },
  { infinitive: 'hacer', family: 'irregular_core' },
  { infinitive: 'ir', family: 'irregular_core' },
  { infinitive: 'venir', family: 'irregular_core' },
  { infinitive: 'poder', family: 'stem_changing' },
  { infinitive: 'querer', family: 'stem_changing' },
  { infinitive: 'decir', family: 'irregular_core' },
  { infinitive: 'dar', family: 'irregular_core' },
  { infinitive: 'saber', family: 'irregular_core' },
  { infinitive: 'poner', family: 'irregular_core' },
  { infinitive: 'salir', family: 'irregular_core' },
  { infinitive: 'hablar', family: 'regular_ar' },
  { infinitive: 'comer', family: 'regular_er' },
  { infinitive: 'vivir', family: 'regular_ir' },
  { infinitive: 'estudiar', family: 'regular_ar' },
  { infinitive: 'aprender', family: 'regular_er' },
  { infinitive: 'volver', family: 'stem_changing' },
  { infinitive: 'sentir', family: 'stem_changing' }
];

export const tenseCycle = [
  'present',
  'preterite',
  'imperfect',
  'future',
  'conditional',
  'present_subjunctive',
  'imperfect_subjunctive',
  'present_perfect',
  'past_perfect'
];

export function pick<T>(arr: T[], seed: number) {
  return arr[Math.abs(seed) % arr.length];
}

export function seedFromDate(date: string) {
  return date.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
}

export function buildVerbLab(date: string, weakVerbMastery: any[] = [], profile: any = null) {
  const seed = seedFromDate(date);
  const base = getBasePlanForDate(date);
  const includeVos = !!profile?.include_vos;

  const weakTense = weakVerbMastery?.[0]?.tense;
  const dailyTense = weakTense || pick(tenseCycle, seed);
  const anchorVerb = pick(coreVerbs, seed + 3);
  const secondVerb = pick(coreVerbs, seed + 7);
  const thirdVerb = pick(coreVerbs, seed + 11);

  const items: VerbItem[] = [
    {
      id: 'anchor_full',
      type: 'full_conjugation',
      infinitive: anchorVerb.infinitive,
      tense: dailyTense,
      prompt: `Conjugate ${anchorVerb.infinitive} in the ${dailyTense} for: yo, tú, él/ella, nosotros, ellos.`
    },
    {
      id: 'rapid_1',
      type: 'rapid_form',
      infinitive: secondVerb.infinitive,
      tense: dailyTense,
      person: 'yo',
      prompt: `${secondVerb.infinitive} — ${dailyTense} — yo`
    },
    {
      id: 'rapid_2',
      type: 'rapid_form',
      infinitive: thirdVerb.infinitive,
      tense: dailyTense,
      person: 'tú',
      prompt: `${thirdVerb.infinitive} — ${dailyTense} — tú`
    },
    {
      id: 'rapid_3',
      type: 'rapid_form',
      infinitive: anchorVerb.infinitive,
      tense: dailyTense,
      person: 'ellos',
      prompt: `${anchorVerb.infinitive} — ${dailyTense} — ellos`
    },
    {
      id: 'rapid_4',
      type: 'rapid_form',
      infinitive: 'tener',
      tense: dailyTense,
      person: 'nosotros',
      prompt: `tener — ${dailyTense} — nosotros`
    },
    {
      id: 'rapid_5',
      type: 'rapid_form',
      infinitive: 'venir',
      tense: dailyTense,
      person: 'él/ella',
      prompt: `venir — ${dailyTense} — él/ella`
    },
    {
      id: 'sentence_1',
      type: 'sentence_fill',
      infinitive: anchorVerb.infinitive,
      tense: dailyTense,
      prompt: `Complete with ${anchorVerb.infinitive} in ${dailyTense}: Cuando estaba en Xela, yo _______ mucho.`
    },
    {
      id: 'sentence_2',
      type: 'sentence_fill',
      infinitive: secondVerb.infinitive,
      tense: dailyTense,
      prompt: `Complete with ${secondVerb.infinitive} in ${dailyTense}: Si tuviera más tiempo, yo _______ más español.`
    },
    {
      id: 'transform_1',
      type: 'transformation',
      tense: dailyTense,
      prompt: `Transform this sentence into ${dailyTense}: Yo estudio español todos los días.`
    },
    {
      id: 'personal_1',
      type: 'personal_sentence',
      tense: dailyTense,
      prompt: `Write one real sentence about Guatemala using ${anchorVerb.infinitive} in ${dailyTense}.`
    },
    {
      id: 'personal_2',
      type: 'personal_sentence',
      tense: dailyTense,
      prompt: `Write one real sentence about work or leadership using ${secondVerb.infinitive} in ${dailyTense}.`
    },
    {
      id: 'oral_1',
      type: 'oral_drill',
      tense: dailyTense,
      prompt: `Say out loud: 5 sentences using ${dailyTense}. Include one about Spanish, one about Guatemala, and one about your future.`
    }
  ];

  if (includeVos) {
    items.splice(6, 0, {
      id: 'vos_1',
      type: 'rapid_form',
      infinitive: anchorVerb.infinitive,
      tense: dailyTense,
      person: 'vos',
      prompt: `${anchorVerb.infinitive} — ${dailyTense} — vos. If you are unsure, try the form and Coach will correct it.`
    });
    items.push({
      id: 'vos_personal',
      type: 'personal_sentence',
      tense: dailyTense,
      prompt: `Write one informal sentence using vos in a Guatemalan/Central American context.`
    });
  }

  return {
    date,
    title: 'Verb Conjugation Lab',
    estimated_minutes: 10,
    daily_tense: dailyTense,
    anchor_verb: anchorVerb,
    why_today: `Today’s verb practice supports your main lesson: ${base.theme} — ${base.focus}.`,
    best_practice_note: includeVos ? 'Vos mode is on. You will see occasional vos forms because they are common in Guatemala, but tú/usted remain the base.' : 'Do not only conjugate one verb. The lab uses one anchor verb plus rapid mixed retrieval, sentence production, and oral recall.',
    items
  };
}
