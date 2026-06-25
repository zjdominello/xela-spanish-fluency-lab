import AppHeader from '@/components/AppHeader';
import StudyCalendar from '@/components/StudyCalendar';
import { createServerSupabase } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';
import { buildStudyCalendar, todayIsoLocal } from '@/lib/progression';
import { START_DATE } from '@/lib/plan-data';

export default async function CalendarPage() {
  const supabase = await createServerSupabase();
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) redirect('/');

  const userId = sessionData.session.user.id;

  const { data: prefs } = await supabase
    .from('study_preferences')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (!prefs) {
    await supabase.from('study_preferences').upsert({
      user_id: userId,
      start_date: START_DATE,
      sequential_unlock: true,
      required_daily_task: 'worksheet'
    }, { onConflict: 'user_id' });
  }

  const startDate = prefs?.start_date || START_DATE;

  const { data: submissions } = await supabase
    .from('worksheet_submissions')
    .select('date')
    .eq('user_id', userId);

  const completedDates = new Set((submissions || []).map((s: any) => s.date));
  const { firstIncomplete, calendar } = buildStudyCalendar(completedDates, startDate, todayIsoLocal(), 56);

  return (
    <>
      <AppHeader />
      <main className="wrap">
        <section className="card coach-hero">
          <h2>Calendar + Catch-Up</h2>
          <p className="mission">Missed days stay open. The next day unlocks when the worksheet is submitted.</p>
        </section>

        <section className="card">
          <h2>Current Day</h2>
          <p><strong>Next required worksheet:</strong> {firstIncomplete}</p>
          <a className="button secondary" href={`/worksheet?date=${firstIncomplete}`}>Continue</a>
          <a className="button ghost" href="/recovery">Recovery mode</a>
        </section>

        <StudyCalendar calendar={calendar} firstIncomplete={firstIncomplete} />
      </main>
    </>
  );
}
