export type DailyChecklist = {
  date: string;
  firstIncomplete: string;
  isCurrentDay: boolean;
  requiredComplete: boolean;
  items: {
    key: string;
    title: string;
    description: string;
    href: string;
    done: boolean;
    required: boolean;
    estimatedMinutes: string;
  }[];
};

export function buildDailyChecklist({
  date,
  firstIncomplete,
  verbDone,
  worksheetDone,
  readingDone,
  speakingDone,
  haberDone = false
}: {
  date: string;
  firstIncomplete: string;
  verbDone: boolean;
  worksheetDone: boolean;
  readingDone: boolean;
  speakingDone: boolean;
  haberDone?: boolean;
}): DailyChecklist {
  return {
    date,
    firstIncomplete,
    isCurrentDay: date === firstIncomplete,
    requiredComplete: worksheetDone,
    items: [
      {
        key: 'haber',
        title: '0. Haber Lab',
        description: 'Daily perfect-tense warm-up: he, has, ha, hemos, han — plus the full haber stack.',
        href: `/haber?date=${date}`,
        done: haberDone,
        required: false,
        estimatedMinutes: '6–8 min'
      },
      {
        key: 'verbs',
        title: '1. Verb Lab',
        description: 'Quick conjugation retrieval: anchor verb, mixed forms, sentences, and oral recall.',
        href: `/verbs?date=${date}`,
        done: verbDone,
        required: false,
        estimatedMinutes: '8–12 min'
      },
      {
        key: 'worksheet',
        title: '2. Worksheet + Writing',
        description: 'The required daily assignment. Submit this to unlock the next day.',
        href: `/worksheet?date=${date}`,
        done: worksheetDone,
        required: true,
        estimatedMinutes: '25–35 min'
      },
      {
        key: 'reading',
        title: '3. Reading + Summary',
        description: 'Level-appropriate Spanish reading with summary feedback.',
        href: `/reading?date=${date}`,
        done: readingDone,
        required: false,
        estimatedMinutes: '10–20 min'
      },
      {
        key: 'speaking',
        title: '4. Speaking Lab',
        description: 'Guided speaking prompt, transcript/notes, and fluency feedback.',
        href: `/speaking?date=${date}`,
        done: speakingDone,
        required: false,
        estimatedMinutes: '5–15 min'
      }
    ]
  };
}
