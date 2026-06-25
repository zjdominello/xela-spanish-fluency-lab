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
    const { lab, answers } = await request.json();

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const model = process.env.OPENAI_MODEL || 'gpt-5-mini';

    const completion = await client.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: 'You are Zak’s Spanish coach for haber and perfect tenses. Be precise, practical, and help him memorize the forms. Return JSON only.' },
        { role: 'user', content: JSON.stringify({
          profile: profileInstruction(spanishProfile),
          lab,
          answers,
          instruction: `Check haber perfect-tense practice. Return strict JSON:
{
 "overall": "brief feedback",
 "corrections": [{"item":"item id","original":"student answer","corrected":"correct answer","explanation":"brief explanation"}],
 "accuracy_estimate": 0-100,
 "weak_haber_tenses": ["present|imperfect|future|conditional|present_subjunctive|imperfect_subjunctive"],
 "memory_fix": "one practical mnemonic or contrast",
 "repeat_aloud": ["short forms/sentences to repeat aloud"],
 "tomorrow_focus": "suggested next haber focus",
 "mastery_updates": [{"haber_tense":"", "delta": -1|0|1, "reason":""}]
}`
        }) }
      ],
      response_format: { type: 'json_object' }
    });

    const feedback = JSON.parse(completion.choices[0]?.message?.content || '{}');

    await supabase.from('haber_practice_sessions').upsert({
      user_id: userId,
      date: lab.date,
      plan: lab,
      answers,
      feedback,
      completed: true
    }, { onConflict: 'user_id,date' });

    for (const update of feedback.mastery_updates || []) {
      const { data: row } = await supabase.from('haber_mastery')
        .select('*')
        .eq('user_id', userId)
        .eq('haber_tense', update.haber_tense)
        .maybeSingle();

      const current = row?.score ?? 1.5;
      const next = Math.max(0, Math.min(4, current + (update.delta || 0) * 0.25));

      await supabase.from('haber_mastery').upsert({
        user_id: userId,
        haber_tense: update.haber_tense,
        score: next,
        evidence: update.reason,
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id,haber_tense' });
    }

    for (const tense of feedback.weak_haber_tenses || []) {
      await supabase.from('error_bank_items').upsert({
        user_id: userId,
        skill: `haber_${tense}`,
        error_pattern: `Haber perfect tense: ${tense}`,
        corrected_pattern: feedback.memory_fix,
        explanation: feedback.overall,
        examples: feedback.corrections || [],
        severity: 2,
        last_seen: lab.date,
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id,skill,error_pattern' });
    }

    return NextResponse.json({ feedback });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Unknown error' }, { status: 500 });
  }
}
