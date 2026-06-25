import { NextResponse } from 'next/server';
import { createRouteSupabase } from '@/lib/supabase-server';
import { getBasePlanForDate } from '@/lib/adaptive';
import OpenAI from 'openai';

function addDays(date: string, days: number) {
  const d = new Date(date + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export async function POST(request: Request) {
  try {
    const supabase = await createRouteSupabase();
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userId = sessionData.session.user.id;
    const { date } = await request.json();
    const tomorrow = addDays(date, 1);
    const base = getBasePlanForDate(tomorrow);

    const [{ data: mastery }, { data: errors }] = await Promise.all([
      supabase.from('skill_mastery').select('*').eq('user_id', userId).order('score', { ascending: true }).limit(5),
      supabase.from('error_log').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(10)
    ]);

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const model = process.env.OPENAI_MODEL || 'gpt-5-mini';

    const prompt = {
      basePlan: base,
      weakSkills: mastery,
      recentErrors: errors,
      instruction: 'Create a concise adaptive practice plan for tomorrow. Return JSON only with reading, focus, examples, vocab, writing_task, speaking_task, micro_drills.'
    };

    const completion = await client.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: 'You are Zak’s Spanish coach. Use Guatemalan/Central American Spanish when appropriate. Return strict JSON only.' },
        { role: 'user', content: JSON.stringify(prompt) }
      ],
      response_format: { type: 'json_object' }
    });

    const plan = JSON.parse(completion.choices[0]?.message?.content || '{}');

    await supabase.from('adaptive_daily_plans').upsert({
      user_id: userId,
      date: tomorrow,
      plan,
      generated_from_date: date
    }, { onConflict: 'user_id,date' });

    return NextResponse.json({ date: tomorrow, plan });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Unknown error' }, { status: 500 });
  }
}
