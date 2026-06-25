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
    const { date } = await request.json();

    const [
      { data: worksheet },
      { data: aiReviews },
      { data: verbSession },
      { data: readingSubmission },
      { data: speakingSession },
      { data: errors },
      { data: mastery }
    ] = await Promise.all([
      supabase.from('worksheet_submissions').select('*').eq('user_id', userId).eq('date', date).maybeSingle(),
      supabase.from('ai_reviews').select('*').eq('user_id', userId).eq('date', date).order('created_at', { ascending: false }).limit(3),
      supabase.from('verb_practice_sessions').select('*').eq('user_id', userId).eq('date', date).maybeSingle(),
      supabase.from('reading_submissions').select('*, reading_assignments(*)').eq('user_id', userId).eq('reading_assignments.date', date).limit(1).maybeSingle(),
      supabase.from('speaking_sessions').select('*').eq('user_id', userId).eq('date', date).limit(1).maybeSingle(),
      supabase.from('error_log').select('*').eq('user_id', userId).eq('date', date).order('created_at', { ascending: false }).limit(10),
      supabase.from('skill_mastery').select('*').eq('user_id', userId).order('score', { ascending: true }).limit(6)
    ]);

    if (!worksheet) {
      return NextResponse.json({ error: 'Submit the worksheet first, then generate the daily coach summary.' }, { status: 400 });
    }

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const model = process.env.OPENAI_MODEL || 'gpt-5-mini';

    const completion = await client.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: 'You are Zak’s Spanish coach. Be warm, direct, practical, and focused on tomorrow’s improvement. Return JSON only.' },
        { role: 'user', content: JSON.stringify({
          date,
          worksheet,
          aiReviews,
          verbSession,
          readingSubmission,
          speakingSession,
          errors,
          mastery,
          profile: profileInstruction(spanishProfile),
          instruction: `Return strict JSON:
{
 "today_summary": "2-3 sentence summary of today",
 "strength": "one clear strength",
 "growth_area": "one clear growth area",
 "tomorrow_adjustment": "specific change for tomorrow's plan",
 "repeat_sentence": "one natural Spanish sentence Zak should repeat aloud",
 "recommended_time_mode": 15|30|45|60,
 "priority_skill": "skill tag"
}`
        }) }
      ],
      response_format: { type: 'json_object' }
    });

    const summary = JSON.parse(completion.choices[0]?.message?.content || '{}');

    await supabase.from('daily_coach_summaries').upsert({
      user_id: userId,
      date,
      summary
    }, { onConflict: 'user_id,date' });

    if (summary.priority_skill) {
      await supabase.from('coach_notes').insert({
        user_id: userId,
        note_type: 'daily_summary',
        title: `${date} Daily Coach Summary`,
        body: `${summary.today_summary}\nTomorrow: ${summary.tomorrow_adjustment}`
      });
    }

    return NextResponse.json({ summary });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Unknown error' }, { status: 500 });
  }
}
