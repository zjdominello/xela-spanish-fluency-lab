import { NextResponse } from 'next/server';
import { createRouteSupabase } from '@/lib/supabase-server';
import { START_DATE } from '@/lib/plan-data';

export async function POST(request: Request) {
  try {
    const supabase = await createRouteSupabase();
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { minutes } = await request.json();
    const allowed = [15, 30, 45, 60];
    const daily_time_goal = allowed.includes(Number(minutes)) ? Number(minutes) : 30;

    const { data, error } = await supabase.from('study_preferences').upsert({
      user_id: sessionData.session.user.id,
      start_date: START_DATE,
      sequential_unlock: true,
      required_daily_task: 'worksheet',
      daily_time_goal,
      preferred_daily_mode: daily_time_goal === 15 ? 'short' : daily_time_goal === 30 ? 'normal' : daily_time_goal === 45 ? 'strong' : 'deep',
      updated_at: new Date().toISOString()
    }, { onConflict: 'user_id' }).select().single();

    if (error) throw error;

    return NextResponse.json({ preferences: data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Unknown error' }, { status: 500 });
  }
}
