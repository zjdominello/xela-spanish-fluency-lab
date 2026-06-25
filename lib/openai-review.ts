import OpenAI from 'openai';
import { z } from 'zod';

export const ReviewSchema = z.object({
  corrected_text: z.string(),
  natural_rewrite: z.string(),
  explanation: z.string(),
  error_tags: z.array(z.string()),
  vocab_to_review: z.array(z.string()),
  strengths: z.array(z.string()),
  next_practice_recommendation: z.string(),
  mastery_updates: z.array(z.object({
    skill: z.string(),
    delta: z.number().min(-1).max(1),
    reason: z.string()
  }))
});

export type ReviewResult = z.infer<typeof ReviewSchema>;

export async function reviewSpanishPractice(input: {
  userText: string;
  date: string;
  theme: string;
  focus: string;
  knownWeaknesses: string[];
}) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error('Missing OPENAI_API_KEY');
  const client = new OpenAI({ apiKey });
  const model = process.env.OPENAI_MODEL || 'gpt-5-mini';

  const system = `You are Zak's Spanish coach. He is learning Guatemalan/Central American Spanish after studying in Xela. 
Be direct, warm, and practical. Correct his Spanish naturally. Track recurring issues across categories:
double_pronouns, conditional, imperfect_subjunctive, present_subjunctive, perfect_tenses, por_para,
preterite_imperfect, guatemalan_spanish, education_vocabulary, connectors, relative_pronouns, fluency.
Return strict JSON only.`;

  const prompt = {
    date: input.date,
    theme: input.theme,
    focus: input.focus,
    knownWeaknesses: input.knownWeaknesses,
    studentWork: input.userText,
    outputFormat: {
      corrected_text: 'Corrected Spanish, preserving meaning.',
      natural_rewrite: 'A more natural version in Guatemalan/Central American neutral Spanish where appropriate.',
      explanation: 'Brief explanation of the most important mistakes.',
      error_tags: ['skill tags from the allowed categories'],
      vocab_to_review: ['vocabulary or phrases to recycle'],
      strengths: ['what he did well'],
      next_practice_recommendation: 'what tomorrow should emphasize',
      mastery_updates: [{ skill: 'allowed category', delta: -1, reason: 'why' }]
    }
  };

  const response = await client.chat.completions.create({
    model,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: JSON.stringify(prompt) }
    ],
    response_format: { type: 'json_object' }
  });

  const content = response.choices[0]?.message?.content || '{}';
  return ReviewSchema.parse(JSON.parse(content));
}
