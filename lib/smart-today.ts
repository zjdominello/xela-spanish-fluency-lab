export type TimeMode = 15 | 30 | 45 | 60;

export function normalizeTimeMode(value: any): TimeMode {
  const n = Number(value);
  if ([15, 30, 45, 60].includes(n)) return n as TimeMode;
  return 30;
}

export function getTimeModeLabel(minutes: TimeMode) {
  if (minutes === 15) return 'Short day';
  if (minutes === 30) return 'Normal day';
  if (minutes === 45) return 'Strong day';
  return 'Deep work day';
}

export function buildTimeModePlan(minutes: TimeMode, checklist: any) {
  const haber = checklist.items.find((i: any) => i.key === 'haber');
  const verb = checklist.items.find((i: any) => i.key === 'verbs');
  const worksheet = checklist.items.find((i: any) => i.key === 'worksheet');
  const reading = checklist.items.find((i: any) => i.key === 'reading');
  const speaking = checklist.items.find((i: any) => i.key === 'speaking');

  if (minutes === 15) {
    return {
      label: 'Short day',
      total: '15 minutes',
      message: 'Protect the streak. Do the shortest useful version.',
      recommendedKeys: ['worksheet'],
      steps: [
        'Skip extras.',
        'Do the worksheet/writing prompt in a shorter version.',
        'Submit feedback so the next day unlocks.'
      ],
      recommendedNext: worksheet && !worksheet.done ? worksheet : null
    };
  }

  if (minutes === 30) {
    const next = !haber?.done ? haber : !verb?.done ? verb : !worksheet?.done ? worksheet : null;
    return {
      label: 'Normal day',
      total: '30 minutes',
      message: 'Warm up forms, then complete the required worksheet.',
      recommendedKeys: ['haber', 'verbs', 'worksheet'],
      steps: [
        '6–8 minutes: Haber Lab.',
        '6–8 minutes: Haber Lab.',
        '8–10 minutes: Verb Lab.',
        '20–25 minutes: Worksheet + writing prompt.',
        'Submit the worksheet to unlock the next day.'
      ],
      recommendedNext: next
    };
  }

  if (minutes === 45) {
    const next = !haber?.done ? haber : !verb?.done ? verb : !worksheet?.done ? worksheet : !reading?.done ? reading : null;
    return {
      label: 'Strong day',
      total: '45 minutes',
      message: 'Do the core work and add input through reading.',
      recommendedKeys: ['haber', 'verbs', 'worksheet', 'reading'],
      steps: [
        '6–8 minutes: Haber Lab.',
        '8–10 minutes: Verb Lab.',
        '25–30 minutes: Worksheet + writing prompt.',
        '10–15 minutes: Reading + summary.'
      ],
      recommendedNext: next
    };
  }

  const next = !haber?.done ? haber : !verb?.done ? verb : !worksheet?.done ? worksheet : !reading?.done ? reading : !speaking?.done ? speaking : null;
  return {
    label: 'Deep work day',
    total: '60 minutes',
    message: 'Full fluency circuit: forms, writing, input, and speaking.',
    recommendedKeys: ['haber', 'verbs', 'worksheet', 'reading', 'speaking'],
    steps: [
      '6–8 minutes: Haber Lab.',
      '8–12 minutes: Verb Lab.',
      '25–35 minutes: Worksheet + writing prompt.',
      '10–15 minutes: Reading + summary.',
      '10–15 minutes: Speaking Lab.'
    ],
    recommendedNext: next
  };
}

export function calculateProgress(checklist: any, recommendedKeys: string[]) {
  const recommended = checklist.items.filter((i: any) => recommendedKeys.includes(i.key));
  const done = recommended.filter((i: any) => i.done).length;
  const total = Math.max(1, recommended.length);
  return {
    done,
    total,
    percent: Math.round((done / total) * 100)
  };
}

export function getRecommendedNext(checklist: any, timePlan: any) {
  if (timePlan.recommendedNext) return timePlan.recommendedNext;
  const required = checklist.items.find((i: any) => i.required);
  if (required && !required.done) return required;
  const optional = checklist.items.find((i: any) => !i.done);
  return optional || null;
}
