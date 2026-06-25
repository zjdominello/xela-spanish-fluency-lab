export const haberForms = {
  present: {
    label: 'Present perfect',
    cue: 'I have spoken',
    forms: { yo: 'he', tu: 'has', el: 'ha', nosotros: 'hemos', ellos: 'han' },
    example: 'He estudiado español.'
  },
  imperfect: {
    label: 'Past perfect / pluperfect',
    cue: 'I had spoken',
    forms: { yo: 'había', tu: 'habías', el: 'había', nosotros: 'habíamos', ellos: 'habían' },
    example: 'Había estudiado antes de viajar.'
  },
  future: {
    label: 'Future perfect',
    cue: 'I will have spoken',
    forms: { yo: 'habré', tu: 'habrás', el: 'habrá', nosotros: 'habremos', ellos: 'habrán' },
    example: 'Habré mejorado antes de regresar.'
  },
  conditional: {
    label: 'Conditional perfect',
    cue: 'I would have spoken',
    forms: { yo: 'habría', tu: 'habrías', el: 'habría', nosotros: 'habríamos', ellos: 'habrían' },
    example: 'Habría practicado más si hubiera tenido tiempo.'
  },
  present_subjunctive: {
    label: 'Present perfect subjunctive',
    cue: 'that I have spoken',
    forms: { yo: 'haya', tu: 'hayas', el: 'haya', nosotros: 'hayamos', ellos: 'hayan' },
    example: 'Espero que hayas aprendido mucho.'
  },
  imperfect_subjunctive: {
    label: 'Past perfect subjunctive',
    cue: 'that I had spoken',
    forms: { yo: 'hubiera', tu: 'hubieras', el: 'hubiera', nosotros: 'hubiéramos', ellos: 'hubieran' },
    alternate: { yo: 'hubiese', tu: 'hubieses', el: 'hubiese', nosotros: 'hubiésemos', ellos: 'hubiesen' },
    example: 'Si hubiera practicado más, habría hablado mejor.'
  }
};

export const participles = [
  { infinitive: 'hablar', participle: 'hablado' },
  { infinitive: 'comer', participle: 'comido' },
  { infinitive: 'vivir', participle: 'vivido' },
  { infinitive: 'hacer', participle: 'hecho' },
  { infinitive: 'decir', participle: 'dicho' },
  { infinitive: 'ver', participle: 'visto' },
  { infinitive: 'escribir', participle: 'escrito' },
  { infinitive: 'volver', participle: 'vuelto' },
  { infinitive: 'poner', participle: 'puesto' },
  { infinitive: 'abrir', participle: 'abierto' }
];

function seedFromDate(date: string) {
  return date.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
}

function pick<T>(arr: T[], seed: number) {
  return arr[Math.abs(seed) % arr.length];
}

export function buildHaberLab(date: string, weakHaber: any[] = []) {
  const seed = seedFromDate(date);
  const tenseKeys = Object.keys(haberForms);
  const weak = weakHaber?.[0]?.haber_tense;
  const dailyTense = weak && haberForms[weak as keyof typeof haberForms] ? weak : pick(tenseKeys, seed);
  const tense = haberForms[dailyTense as keyof typeof haberForms];
  const p1 = pick(participles, seed + 1);
  const p2 = pick(participles, seed + 2);
  const p3 = pick(participles, seed + 3);

  return {
    date,
    title: 'Haber Perfect Tense Lab',
    estimated_minutes: 8,
    daily_tense: dailyTense,
    label: tense.label,
    cue: tense.cue,
    forms: tense.forms,
    alternate: 'alternate' in tense ? tense.alternate : null,
    example: tense.example,
    why: 'If you know haber + past participle, you unlock a whole family of tenses: he hablado, había hablado, habré hablado, habría hablado, haya hablado, hubiera hablado.',
    memory_stack: [
      'Present: he, has, ha, hemos, han',
      'Imperfect: había, habías, había, habíamos, habían',
      'Future: habré, habrás, habrá, habremos, habrán',
      'Conditional: habría, habrías, habría, habríamos, habrían',
      'Present subjunctive: haya, hayas, haya, hayamos, hayan',
      'Imperfect subjunctive: hubiera, hubieras, hubiera, hubiéramos, hubieran'
    ],
    items: [
      {
        id: 'chart_recall',
        type: 'chart_recall',
        prompt: `Write the five haber forms for ${tense.label}: yo, tú, él/ella, nosotros, ellos.`
      },
      {
        id: 'rapid_1',
        type: 'rapid_form',
        prompt: `I ${tense.cue.replace('I ', '')}: yo + ${p1.infinitive}`,
        answer_hint: `${p1.participle}`
      },
      {
        id: 'rapid_2',
        type: 'rapid_form',
        prompt: `you ${tense.cue.replace('I ', '')}: tú + ${p2.infinitive}`,
        answer_hint: `${p2.participle}`
      },
      {
        id: 'rapid_3',
        type: 'rapid_form',
        prompt: `we ${tense.cue.replace('I ', '')}: nosotros + ${p3.infinitive}`,
        answer_hint: `${p3.participle}`
      },
      {
        id: 'translation_1',
        type: 'translation',
        prompt: 'Translate naturally: I have studied Spanish in Guatemala.'
      },
      {
        id: 'translation_2',
        type: 'translation',
        prompt: 'Translate naturally: I had already eaten before class.'
      },
      {
        id: 'translation_3',
        type: 'translation',
        prompt: 'Translate naturally: If I had practiced more, I would have spoken better.'
      },
      {
        id: 'contrast',
        type: 'contrast',
        prompt: 'Explain the difference in English or Spanish: he estudiado vs. había estudiado.'
      },
      {
        id: 'personal_1',
        type: 'personal_sentence',
        prompt: `Write one true sentence about your Spanish learning using ${tense.label}.`
      },
      {
        id: 'personal_2',
        type: 'personal_sentence',
        prompt: 'Write one true sentence about Guatemala, work, coffee, or travel using haber + participle.'
      },
      {
        id: 'oral_1',
        type: 'oral',
        prompt: 'Say the full haber stack out loud once, then say 5 perfect-tense sentences out loud.'
      }
    ]
  };
}
