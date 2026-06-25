import { NextResponse } from 'next/server';
import { createRouteSupabase } from '@/lib/supabase-server';
import OpenAI from 'openai';

export async function POST(request: Request) {
  try {
    const supabase = await createRouteSupabase();
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userId = sessionData.session.user.id;
    const { assessment, responses } = await request.json();

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const model = process.env.OPENAI_MODEL || 'gpt-5-mini';

    const completion = await client.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: 'You are Zak’s Spanish assessment coach. Be fair and practical. Return JSON only.' },
        { role: 'user', content: JSON.stringify({
          assessment,
          responses,
          instruction: `Score this assessment. Return strict JSON:
{
 "overall": "summary",
 "skill_scores": [{"skill":"", "score":0-4, "note":""}],
 "corrected_examples": [{"original":"", "corrected":"", "explanation":""}],
 "next_week_priorities": ["priority"],
 "recommended_plan_adjustment": "what to change"
}`
        }) }
      ],
      response_format: { type: 'json_object' }
    });

    const feedback = JSON.parse(completion.choices[0]?.message?.content || '{}');

    const { data: existing } = await supabase.from('weekly_assessments')
      .select('*')
      .eq('user_id', userId)
      .eq('week_start', assessment.week_start)
      .maybeSingle();

    if (existing) {
      await supabase.from('weekly_assessments')
        .update({ responses, feedback })
        .eq('id', existing.id);
    }

    for (const s of feedback.skill_scores || []) {
      await supabase.from('skill_mastery').upsert({
        user_id: userId,
        skill: s.skill,
        score: Math.max(0, Math.min(4, Number(s.score) || 0)),
        evidence: s.note,
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id,skill' });
    }

    return NextResponse.json({ feedback });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Unknown error' }, { status: 500 });
  }
}
