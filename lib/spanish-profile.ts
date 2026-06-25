export const defaultSpanishProfile = {
  target_dialect: 'Guatemala / Central America',
  include_vos: false,
  feedback_strictness: 'balanced',
  reading_preference: 'mixed',
  preferred_topics: ['Guatemala', 'education', 'coffee', 'travel', 'leadership'],
  personal_context: ''
};

export function profileInstruction(profile: any) {
  const p = profile || defaultSpanishProfile;
  return `Spanish learner profile:
- Target dialect: ${p.target_dialect || defaultSpanishProfile.target_dialect}
- Include vos forms: ${p.include_vos ? 'yes, include vos notes and occasional vos practice' : 'no, focus on tú/usted unless vos is culturally useful'}
- Feedback strictness: ${p.feedback_strictness || 'balanced'}
- Reading preference: ${p.reading_preference || 'mixed'}
- Preferred topics: ${(p.preferred_topics || defaultSpanishProfile.preferred_topics).join(', ')}
- Personal context: ${p.personal_context || 'Spanish learner who studied in Xela, Guatemala and wants practical fluency.'}

Use this profile to make examples feel personal and useful.`;
}

export const topicOptions = [
  'Guatemala',
  'Xela',
  'education',
  'school leadership',
  'coffee',
  'travel',
  'relationships',
  'family',
  'fitness',
  'food',
  'immigration',
  'history',
  'politics',
  'daily routines',
  'professional Spanish'
];

export const feedbackStrictnessOptions = [
  { value: 'gentle', label: 'Gentle' },
  { value: 'balanced', label: 'Balanced' },
  { value: 'strict', label: 'Strict' }
];

export const readingPreferenceOptions = [
  { value: 'mixed', label: 'Mixed' },
  { value: 'news', label: 'News' },
  { value: 'literature', label: 'Literature' },
  { value: 'guatemala', label: 'Guatemala-focused' },
  { value: 'education', label: 'Education/leadership' }
];
