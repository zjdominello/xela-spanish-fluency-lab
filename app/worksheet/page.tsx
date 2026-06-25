import AppHeader from '@/components/AppHeader';
import WorksheetForm from '@/components/WorksheetForm';
import { createServerSupabase } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';
import { todayIso } from '@/lib/adaptive';
import { buildWorksheetSeed } from '@/lib/worksheet-builder';
import { buildStudyCalendar, todayIsoLocal } from '@/lib/progression';
import { START_DATE } from '@/lib/plan-data';

export default async function WorksheetPage({ searchParams }: { searchParams: { date?: string } }) {
  const supabase = await createServerSupabase();
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) redirect('/');

  const userId = sessionData.session.user.id;
  const requestedDate = searchParams.date || todayIso();

  const { data: prefs } = await supabase.from('study_preferences').select('*').eq('user_id', userId).maybeSingle();
  const startDate = prefs?.start_date || START_DATE;
  const sequential = prefs?.sequential_unlock ?? true;

  const { data: submissions } = await supabase
    .from('worksheet_submissions')
    .select('date')
    .eq('user_id', userId);

  const completedDates = new Set((submissions || []).map((s: any) => s.date));
  const { firstIncomplete } = buildStudyCalendar(completedDates, startDate, todayIsoLocal(), 56);

  const isCompleted = completedDates.has(requestedDate);
  const isUnlocked = !sequential || isCompleted || requestedDate === firstIncomplete;

  if (!isUnlocked) {
    return (
      <>
        <AppHeader />
        <main className="wrap">
          <section className="card coach-hero">
            <h2>Day Locked</h2>
            <p className="mission">This app is set to one worksheet day at a time.</p>
          </section>
          <section className="card">
            <h2>Finish the current day first</h2>
            <p>You tried to open <strong>{requestedDate}</strong>, but your current required worksheet is <strong>{firstIncomplete}</strong>.</p>
            <a className="button secondary" href={`/worksheet?date=${firstIncomplete}`}>Go to current worksheet</a>
            <a className="button ghost" href="/calendar">Open calendar</a>
          </section>
        </main>
      </>
    );
  }

  let worksheet = buildWorksheetSeed(requestedDate);

  const { data: existing } = await supabase
    .from('daily_worksheets')
    .select('*')
    .eq('user_id', userId)
    .eq('date', requestedDate)
    .maybeSingle();

  if (existing) {
    worksheet = existing.worksheet;
  } else {
    await supabase.from('daily_worksheets').insert({
      user_id: userId,
      date: requestedDate,
      theme: worksheet.theme,
      focus: worksheet.focus,
      worksheet
    });
  }

  return (
    <>
      <AppHeader />
      <main className="wrap">
        <section className="card coach-hero">
          <h2>Worksheet Mode</h2>
          <p className="mission">One required worksheet per day. Submit it to unlock the next date.</p>
        </section>
        <section className="card">
          <a className="button ghost" href="/calendar">Back to calendar</a>
          {isCompleted && <span className="pill">Already completed ✓</span>}
        </section>
        <WorksheetForm worksheet={worksheet} />
      </main>
    </>
  );
}
