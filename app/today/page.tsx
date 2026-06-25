import AppHeader from '@/components/AppHeader';
import DailyChecklist from '@/components/DailyChecklist';
import TimeModeSelector from '@/components/TimeModeSelector';
import SmartTodayPanel from '@/components/SmartTodayPanel';
import CoachSummaryButton from '@/components/CoachSummaryButton';
import { createServerSupabase } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';
import { buildStudyCalendar, todayIsoLocal } from '@/lib/progression';
import { START_DATE } from '@/lib/plan-data';
import { buildDailyChecklist } from '@/lib/daily-checklist';
import { buildTimeModePlan, calculateProgress, normalizeTimeMode } from '@/lib/smart-today';
import { getBasePlanForDate } from '@/lib/adaptive';

export default async function TodayPage() {
  const supabase = await createServerSupabase();
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) redirect('/');

  const userId = sessionData.session.user.id;

  let { data: prefs } = await supabase.from('study_preferences').select('*').eq('user_id', userId).maybeSingle();

  if (!prefs) {
    const inserted = await supabase.from('study_preferences').upsert({
      user_id: userId,
      start_date: START_DATE,
      sequential_unlock: true,
      required_daily_task: 'worksheet',
      daily_time_goal: 30,
      preferred_daily_mode: 'normal'
    }, { onConflict: 'user_id' }).select().single();
    prefs = inserted.data;
  }

  const startDate = prefs?.start_date || START_DATE;
  const dailyTimeGoal = normalizeTimeMode(prefs?.daily_time_goal || 30);

  const { data: worksheetSubmissions } = await supabase
    .from('worksheet_submissions')
    .select('date')
    .eq('user_id', userId);

  const completedDates = new Set((worksheetSubmissions || []).map((s: any) => s.date));
  const { firstIncomplete } = buildStudyCalendar(completedDates, startDate, todayIsoLocal(), 56);
  const date = firstIncomplete;
  const plan = getBasePlanForDate(date);

  const [
    { data: haberSession },
    { data: verbSession },
    { data: worksheetSession },
    { data: readingSubmission },
    { data: speakingSession },
    { data: completionRow },
    { data: coachSummary }
  ] = await Promise.all([
    supabase.from('haber_practice_sessions').select('*').eq('user_id', userId).eq('date', date).eq('completed', true).maybeSingle(),
    supabase.from('verb_practice_sessions').select('*').eq('user_id', userId).eq('date', date).eq('completed', true).maybeSingle(),
    supabase.from('worksheet_submissions').select('*').eq('user_id', userId).eq('date', date).maybeSingle(),
    supabase.from('reading_submissions').select('*, reading_assignments!inner(date)').eq('user_id', userId).eq('reading_assignments.date', date).limit(1).maybeSingle(),
    supabase.from('speaking_sessions').select('*').eq('user_id', userId).eq('date', date).limit(1).maybeSingle(),
    supabase.from('daily_completions').select('*').eq('user_id', userId).eq('date', date).maybeSingle(),
    supabase.from('daily_coach_summaries').select('*').eq('user_id', userId).eq('date', date).maybeSingle()
  ]);

  const checklist = buildDailyChecklist({
    date,
    firstIncomplete,
    haberDone: !!haberSession,
    verbDone: !!verbSession,
    worksheetDone: !!worksheetSession,
    readingDone: !!readingSubmission,
    speakingDone: !!speakingSession
  });

  const timePlan = buildTimeModePlan(dailyTimeGoal, checklist);
  const progress = calculateProgress(checklist, timePlan.recommendedKeys);

  await supabase.from('daily_completions').upsert({
    user_id: userId,
    date,
    verb_lab_done: !!verbSession,
    worksheet_done: !!worksheetSession,
    reading_done: !!readingSubmission,
    speaking_done: !!speakingSession,
    required_complete: !!worksheetSession || !!completionRow?.required_complete,
    completed_at: (!!worksheetSession || completionRow?.required_complete) ? (completionRow?.completed_at || new Date().toISOString()) : null,
    updated_at: new Date().toISOString()
  }, { onConflict: 'user_id,date' });

  return (
    <>
      <AppHeader />
      <main className="wrap">
        <section className="card coach-hero">
          <h2>Smart Today</h2>
          <p className="mission">{plan.theme}: {plan.focus}</p>
          <p className="small">Current required date: {date} · Time mode: {dailyTimeGoal} minutes</p>
        </section>

        <div className="grid">
          <SmartTodayPanel timePlan={timePlan} progress={progress} requiredComplete={!!worksheetSession} />
          <TimeModeSelector initialMinutes={dailyTimeGoal} />
        </div>

        <div className="grid">
          <DailyChecklist checklist={checklist} />

          <section className="card">
            <h2>Today’s Focus</h2>
            <p><strong>Theme:</strong> {plan.theme}</p>
            <p><strong>Focus:</strong> {plan.focus}</p>
            <h3>Targets</h3>
            <div>{plan.targets.map((t: string) => <span className="pill" key={t}>{t}</span>)}</div>
            <h3>Rule</h3>
            <p>The worksheet/writing prompt is required. Everything else makes the day stronger, but the worksheet unlocks the next date.</p>
            <a className="button ghost" href="/calendar">Open calendar</a>
            <a className="button ghost" href="/recovery">Recovery mode</a>
          </section>
        </div>

        <CoachSummaryButton date={date} initialSummary={coachSummary?.summary || null} />
      </main>
    </>
  );
}
