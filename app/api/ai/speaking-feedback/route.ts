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
    const { lab, transcript, selfRating, minutesSpoken } = await request.json();
    if (!transcript || transcript.trim().length < 5) {
      return NextResponse.json({ error: 'Paste a transcript or notes first.' }, { status: 400 });
    }

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const model = process.env.OPENAI_MODEL || 'gpt-5-mini';

    const completion = await client.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: 'You are Zak’s Guatemalan/Central American Spanish speaking coach. Be warm, direct, and practical. Return JSON only.' },
        { role: 'user', content: JSON.stringify({
          lab,
          transcript,
          selfRating,
          minutesSpoken,
          profile: profileInstruction(spanishProfile),
          instruction: `Return strict JSON:
{
 "overall": "brief feedback",
 "corrected_transcript": "corrected Spanish preserving meaning",
 "natural_rewrite": "more natural spoken version",
 "fluency_notes": "feedback on flow, sentence length, and hesitation",
 "grammar_patterns": ["skill tags"],
 "repeat_aloud_drills": ["short sentence to repeat aloud"],
 "vocab_to_recycle": ["phrases"],
 "next_speaking_target": "one concrete target for next session",
 "mastery_updates": [{"skill":"skill tag","delta": -1|0|1,"reason":"why"}]
}`
        }) }
      ],
      response_format: { type: 'json_object' }
    });

    const feedback = JSON.parse(completion.choices[0]?.message?.content || '{}');

    await supabase.from('speaking_sessions').insert({
      user_id: userId,
      date: lab.date,
      prompt: lab.open_prompt,
      transcript,
      self_rating: selfRating,
      minutes_spoken: minutesSpoken,
      feedback
    });

    for (const skill of feedback.grammar_patterns || []) {
      await supabase.from('error_log').insert({
        user_id: userId,
        date: lab.date,
        skill,
        original_text: transcript,
        correction: feedback.corrected_transcript,
        note: feedback.fluency_notes
      });

      await supabase.from('error_bank_items').upsert({
        user_id: userId,
        skill,
        error_pattern: skill,
        corrected_pattern: feedback.corrected_transcript,
        explanation: feedback.fluency_notes,
        examples: [{ original: transcript, corrected: feedback.corrected_transcript }],
        severity: 2,
        last_seen: lab.date,
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id,skill,error_pattern' });
    }

    for (const term of feedback.vocab_to_recycle || []) {
      await supabase.from('vocab_items').upsert({
        user_id: userId,
        term,
        source: 'speaking',
        next_review_date: new Date().toISOString().slice(0, 10)
      }, { onConflict: 'user_id,term' });
    }

    for (const update of feedback.mastery_updates || []) {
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

    return NextResponse.json({ feedback });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Unknown error' }, { status: 500 });
  }
}
