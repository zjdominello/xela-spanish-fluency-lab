import { NextResponse } from 'next/server';
import { createRouteSupabase } from '@/lib/supabase-server';

export async function POST(request: Request) {
  try {
    const supabase = await createRouteSupabase();
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userId = sessionData.session.user.id;
    const { date } = await request.json();

    const { data: worksheetSubmission } = await supabase
      .from('worksheet_submissions')
      .select('*')
      .eq('user_id', userId)
      .eq('date', date)
      .maybeSingle();

    if (!worksheetSubmission) {
      return NextResponse.json({
        error: 'Submit the worksheet/writing prompt first. That is the required daily assignment.'
      }, { status: 400 });
    }

    const [
      { data: verbSession },
      { data: readingSubmission },
      { data: speakingSession }
    ] = await Promise.all([
      supabase.from('verb_practice_sessions').select('*').eq('user_id', userId).eq('date', date).eq('completed', true).maybeSingle(),
      supabase.from('reading_submissions').select('*, reading_assignments!inner(date)').eq('user_id', userId).eq('reading_assignments.date', date).limit(1).maybeSingle(),
      supabase.from('speaking_sessions').select('*').eq('user_id', userId).eq('date', date).limit(1).maybeSingle()
    ]);

    const { data, error } = await supabase.from('daily_completions').upsert({
      user_id: userId,
      date,
      verb_lab_done: !!verbSession,
      worksheet_done: true,
      reading_done: !!readingSubmission,
      speaking_done: !!speakingSession,
      required_complete: true,
      completed_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }, { onConflict: 'user_id,date' }).select().single();

    if (error) throw error;

    return NextResponse.json({ completion: data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Unknown error' }, { status: 500 });
  }
}
