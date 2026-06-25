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
    const { date, worksheet, answers, writing } = await request.json();

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const model = process.env.OPENAI_MODEL || 'gpt-5-mini';

    const completion = await client.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: 'You are Zak’s Spanish worksheet coach. Be practical, warm, and direct. Return JSON only.' },
        { role: 'user', content: JSON.stringify({
          worksheet,
          answers,
          writing,
          profile: profileInstruction(spanishProfile),
          instruction: `Correct the worksheet and writing. Return strict JSON:
{
 "overall": "brief overall feedback",
 "corrections": [{"item":"item id or prompt","original":"student answer","corrected":"corrected Spanish","explanation":"brief explanation"}],
 "writing_feedback": "feedback on writing with 2-3 priorities",
 "top_error_patterns": ["skill tags"],
 "next_drills": ["3 short drills"],
 "mastery_updates": [{"skill":"skill tag","delta": -1|0|1,"reason":"why"}]
}`
        }) }
      ],
      response_format: { type: 'json_object' }
    });

    const feedback = JSON.parse(completion.choices[0]?.message?.content || '{}');

    const { data: worksheetRow } = await supabase.from('daily_worksheets').select('*').eq('user_id', userId).eq('date', date).maybeSingle();

    await supabase.from('worksheet_submissions').insert({
      user_id: userId,
      date,
      worksheet_id: worksheetRow?.id,
      answers,
      writing_response: writing,
      feedback
    });

    if (feedback.top_error_patterns) {
      for (const skill of feedback.top_error_patterns) {
        await supabase.from('error_log').insert({
          user_id: userId,
          date,
          skill,
          original_text: JSON.stringify({ answers, writing }),
          correction: JSON.stringify(feedback.corrections || []),
          note: feedback.writing_feedback || feedback.overall
        });
      }
    }

    if (feedback.mastery_updates) {
      for (const update of feedback.mastery_updates) {
        const { data: row } = await supabase.from('skill_mastery').select('*').eq('user_id', userId).eq('skill', update.skill).maybeSingle();
        const current = row?.score ?? 1.5;
        const next = Math.max(0, Math.min(4, current + (update.delta || 0) * 0.25));
        await supabase.from('skill_mastery').upsert({
          user_id: userId,
          skill: update.skill,
          score: next,
          evidence: update.reason,
          updated_at: new Date().toISOString()
        }, { onConflict: 'user_id,skill' });
      }
    }

    return NextResponse.json({ feedback });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Unknown error' }, { status: 500 });
  }
}
