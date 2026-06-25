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
        { role: 'system', content: 'You are Zak’s Spanish verb conjugation coach. Be precise, concise, and practical. Return JSON only.' },
        { role: 'user', content: JSON.stringify({
          lab,
          answers,
          profile: profileInstruction(spanishProfile),
          instruction: `Check the conjugations. Return strict JSON:
{
 "overall": "brief feedback",
 "corrections": [{"item":"item id","original":"student answer","corrected":"correct form or corrected sentence","explanation":"brief rule"}],
 "accuracy_estimate": 0-100,
 "weak_tenses": ["tense tags"],
 "weak_verbs": ["infinitives"],
 "verb_errors": [{"infinitive":"","tense":"","person":"","student_answer":"","correct_answer":"","note":""}],
 "pattern_to_remember": "one key pattern",
 "repeat_aloud": ["forms or sentences to repeat aloud"],
 "tomorrow_focus": "suggested next tense/verb focus",
 "mastery_updates": [{"tense":"", "verb_family":"", "delta": -1|0|1, "reason":""}]
}`
        }) }
      ],
      response_format: { type: 'json_object' }
    });

    const feedback = JSON.parse(completion.choices[0]?.message?.content || '{}');

    await supabase.from('verb_practice_sessions').upsert({
      user_id: userId,
      date: lab.date,
      plan: lab,
      answers,
      feedback,
      completed: true
    }, { onConflict: 'user_id,date' });

    for (const e of feedback.verb_errors || []) {
      await supabase.from('verb_errors').insert({
        user_id: userId,
        date: lab.date,
        infinitive: e.infinitive,
        tense: e.tense,
        person: e.person,
        student_answer: e.student_answer,
        correct_answer: e.correct_answer,
        note: e.note
      });
    }

    for (const update of feedback.mastery_updates || []) {
      const { data: row } = await supabase.from('verb_mastery')
        .select('*')
        .eq('user_id', userId)
        .eq('tense', update.tense)
        .eq('verb_family', update.verb_family)
        .maybeSingle();

      const current = row?.score ?? 1.5;
      const next = Math.max(0, Math.min(4, current + (update.delta || 0) * 0.25));

      await supabase.from('verb_mastery').upsert({
        user_id: userId,
        tense: update.tense,
        verb_family: update.verb_family,
        score: next,
        evidence: update.reason,
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id,tense,verb_family' });
    }

    // Also add major tense issues to the general error bank.
    for (const tense of feedback.weak_tenses || []) {
      await supabase.from('error_bank_items').upsert({
        user_id: userId,
        skill: `verb_${tense}`,
        error_pattern: `Verb conjugation: ${tense}`,
        corrected_pattern: feedback.pattern_to_remember,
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
