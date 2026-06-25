import { NextResponse } from 'next/server';
import { createRouteSupabase } from '@/lib/supabase-server';
import { getSpanishNewsSeed, getLiteratureSeed } from '@/lib/reading-sources';
import OpenAI from 'openai';
import { profileInstruction } from '@/lib/spanish-profile';

export async function POST(request: Request) {
  try {
    const supabase = await createRouteSupabase();
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userId = sessionData.session.user.id;
    const { data: spanishProfile } = await supabase.from('spanish_profiles').select('*').eq('user_id', userId).maybeSingle();
    const { date, type = 'mixed', level = 'B1' } = await request.json();
    const effectiveType = type === 'mixed' && spanishProfile?.reading_preference ? spanishProfile.reading_preference : type;

    const useNews = effectiveType === 'news' || effectiveType === 'guatemala' || effectiveType === 'education' || (effectiveType === 'mixed' && new Date(date).getDate() % 2 === 0);
    const seed = useNews ? (await getSpanishNewsSeed()) || getLiteratureSeed(date) : getLiteratureSeed(date);

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const model = process.env.OPENAI_MODEL || 'gpt-5-mini';

    const prompt = {
      level,
      seed,
      profile: profileInstruction(spanishProfile),
          instruction: `Create an original Spanish reading passage at ${level}/B1-B2 level for Zak.
If seed is news, do not copy the article. Use the headline/topic as inspiration and link the source.
If seed is literature, create an accessible excerpt-style adaptation inspired by the public-domain work, not a long quote.
Use the learner profile and Guatemalan/Central American-friendly vocabulary where natural.
Return strict JSON:
{
 "reading_text": "180-260 words in Spanish",
 "vocabulary": [{"term":"", "definition":"English meaning", "example":"Spanish example"}],
 "questions": ["5 comprehension questions in Spanish"],
 "summary_prompt": "Prompt asking Zak to summarize in Spanish and give an opinion"
}`
    };

    const completion = await client.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: 'You are a Spanish reading teacher creating level-appropriate reading practice. Return JSON only.' },
        { role: 'user', content: JSON.stringify(prompt) }
      ],
      response_format: { type: 'json_object' }
    });

    const reading = JSON.parse(completion.choices[0]?.message?.content || '{}');

    const { data: assignment, error } = await supabase.from('reading_assignments').upsert({
      user_id: userId,
      date,
      level,
      source_type: seed.source_type || (useNews ? 'news_rss' : 'literature_public_domain'),
      source_title: seed.source_title || seed.source_name,
      source_url: seed.source_url || '',
      reading_text: reading.reading_text,
      vocabulary: reading.vocabulary || [],
      questions: reading.questions || [],
      summary_prompt: reading.summary_prompt || 'Escribe un resumen en español.'
    }, { onConflict: 'user_id,date' }).select().single();

    if (error) throw error;

    return NextResponse.json({ assignment });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Unknown error' }, { status: 500 });
  }
}
