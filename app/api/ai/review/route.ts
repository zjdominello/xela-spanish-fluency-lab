import { NextResponse } from 'next/server';
import { createRouteSupabase } from '@/lib/supabase-server';
import { reviewSpanishPractice } from '@/lib/openai-review';

export async function POST(request: Request) {
  try {
    const supabase = await createRouteSupabase();
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userId = sessionData.session.user.id;
    const body = await request.json();
    const { date, theme, focus, answer } = body;

    if (!answer || answer.trim().length < 3) {
      return NextResponse.json({ error: 'Write some Spanish first.' }, { status: 400 });
    }

    const { data: mastery } = await supabase.from('skill_mastery').select('*').eq('user_id', userId);
    const weak = (mastery || []).filter((m: any) => m.score < 2.5).map((m: any) => m.skill);

    const review = await reviewSpanishPractice({
      userText: answer,
      date,
      theme,
      focus,
      knownWeaknesses: weak
    });

    const { data: saved, error: reviewError } = await supabase
      .from('ai_reviews')
      .insert({
        user_id: userId,
        date,
        theme,
        focus,
        original_text: answer,
        corrected_text: review.corrected_text,
        natural_rewrite: review.natural_rewrite,
        explanation: review.explanation,
        error_tags: review.error_tags,
        vocab_to_review: review.vocab_to_review,
        strengths: review.strengths,
        next_practice_recommendation: review.next_practice_recommendation
      })
      .select()
      .single();

    if (reviewError) throw reviewError;

    await supabase
      .from('practice_sessions')
      .update({ completed: true, ai_review_id: saved.id, updated_at: new Date().toISOString() })
      .eq('user_id', userId)
      .eq('date', date);

    for (const tag of review.error_tags) {
      await supabase.from('error_log').insert({
        user_id: userId,
        date,
        skill: tag,
        original_text: answer,
        correction: review.corrected_text,
        note: review.explanation
      });
    }

    for (const item of review.vocab_to_review) {
      await supabase.from('vocab_items').upsert({
        user_id: userId,
        term: item,
        source: 'ai_review',
        next_review_date: new Date().toISOString().slice(0, 10)
      }, { onConflict: 'user_id,term' });
    }

    for (const update of review.mastery_updates) {
      const skill = update.skill;
      const { data: row } = await supabase.from('skill_mastery').select('*').eq('user_id', userId).eq('skill', skill).maybeSingle();
      const current = row?.score ?? 1.5;
      const next = Math.max(0, Math.min(4, current + update.delta * 0.25));
      await supabase.from('skill_mastery').upsert({
        user_id: userId,
        skill,
        score: next,
        evidence: update.reason,
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id,skill' });
    }

    return NextResponse.json({ review });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Unknown error' }, { status: 500 });
  }
}
