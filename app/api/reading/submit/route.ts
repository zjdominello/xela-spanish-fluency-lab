import { NextResponse } from 'next/server';
import { createRouteSupabase } from '@/lib/supabase-server';
import OpenAI from 'openai';
import { profileInstruction } from '@/lib/spanish-profile';

export async function POST(request: Request) {
  try {
    const supabase = await createRouteSupabase();
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userId = sessionData.session.user.id;
    const { data: spanishProfile } = await supabase.from('spanish_profiles').select('*').eq('user_id', userId).maybeSingle();
    const { assignment_id, summary } = await request.json();
    if (!summary || summary.trim().length < 5) return NextResponse.json({ error: 'Write a summary first.' }, { status: 400 });

    const { data: assignment } = await supabase.from('reading_assignments').select('*').eq('id', assignment_id).eq('user_id', userId).maybeSingle();
    if (!assignment) return NextResponse.json({ error: 'Assignment not found.' }, { status: 404 });

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const model = process.env.OPENAI_MODEL || 'gpt-5-mini';

    const completion = await client.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: 'You are Zak’s Spanish reading coach. Correct naturally and explain briefly. Return JSON only.' },
        { role: 'user', content: JSON.stringify({
          reading_text: assignment.reading_text,
          student_summary: summary,
          profile: profileInstruction(spanishProfile),
          instruction: `Return strict JSON:
{
 "overall": "brief feedback",
 "corrected_summary": "corrected Spanish summary",
 "natural_rewrite": "more natural version",
 "comprehension": "comment on comprehension",
 "grammar_focus": "one grammar point",
 "vocab_to_keep": ["phrases"]
}`
        }) }
      ],
      response_format: { type: 'json_object' }
    });

    const feedback = JSON.parse(completion.choices[0]?.message?.content || '{}');

    await supabase.from('reading_submissions').insert({
      user_id: userId,
      assignment_id,
      summary,
      feedback
    });

    if (feedback.vocab_to_keep) {
      for (const term of feedback.vocab_to_keep) {
        await supabase.from('vocab_items').upsert({
          user_id: userId,
          term,
          source: 'reading',
          next_review_date: new Date().toISOString().slice(0, 10)
        }, { onConflict: 'user_id,term' });
      }
    }

    return NextResponse.json({ feedback });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Unknown error' }, { status: 500 });
  }
}
