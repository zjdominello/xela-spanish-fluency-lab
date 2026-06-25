import { NextResponse } from 'next/server';
import { createRouteSupabase } from '@/lib/supabase-server';
import OpenAI from 'openai';

export async function POST(request: Request) {
  try {
    const supabase = await createRouteSupabase();
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userId = sessionData.session.user.id;
    const { errorBankItem } = await request.json();

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const model = process.env.OPENAI_MODEL || 'gpt-5-mini';

    const completion = await client.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: 'You create concise Spanish drills for Zak. Use Guatemalan/Central American natural examples when appropriate. Return JSON only.' },
        { role: 'user', content: JSON.stringify({
          errorBankItem,
          instruction: `Generate 10 drills for this exact error pattern. Return JSON:
{"drills":[{"prompt":"", "answer":"", "explanation":""}]}`
        }) }
      ],
      response_format: { type: 'json_object' }
    });

    const parsed = JSON.parse(completion.choices[0]?.message?.content || '{}');
    const drills = parsed.drills || [];

    await supabase.from('generated_drills').insert({
      user_id: userId,
      skill: errorBankItem.skill,
      source_error_bank_id: errorBankItem.id,
      drills
    });

    return NextResponse.json({ drills });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Unknown error' }, { status: 500 });
  }
}
