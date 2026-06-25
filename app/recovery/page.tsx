import AppHeader from '@/components/AppHeader';
import { createServerSupabase } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';
import { todayIso } from '@/lib/adaptive';
import { buildRecoveryPlan } from '@/lib/fluency-lab';

function daysBetween(a: string, b: string) {
  return Math.floor((new Date(b + 'T00:00:00').getTime() - new Date(a + 'T00:00:00').getTime()) / 86400000);
}

export default async function RecoveryPage() {
  const supabase = await createServerSupabase();
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) redirect('/');

  const userId = sessionData.session.user.id;
  const today = todayIso();

  const [{ data: lastSession }, { data: weakest }] = await Promise.all([
    supabase.from('practice_sessions').select('*').eq('user_id', userId).eq('completed', true).order('date', { ascending: false }).limit(1).maybeSingle(),
    supabase.from('skill_mastery').select('*').eq('user_id', userId).order('score', { ascending: true }).limit(1).maybeSingle()
  ]);

  const missed = lastSession?.date ? Math.max(0, daysBetween(lastSession.date, today) - 1) : 0;
  const plan = buildRecoveryPlan(today, missed, weakest?.skill);

  await supabase.from('recovery_plans').upsert({
    user_id: userId,
    date: today,
    missed_days: missed,
    plan
  }, { onConflict: 'user_id,date' });

  return (
    <>
      <AppHeader />
      <main className="wrap">
        <section className="card coach-hero">
          <h2>{plan.title}</h2>
          <p className="mission">{plan.message}</p>
        </section>
        <section className="card">
          <h2>Today’s Recovery Plan</h2>
          <p><strong>Missed days:</strong> {missed}</p>
          <p><strong>Focus:</strong> {plan.focus}</p>
          <p><strong>Estimated time:</strong> {plan.estimated_minutes} minutes</p>
          <ol>{plan.steps.map((s: string) => <li key={s}>{s}</li>)}</ol>
          <a className="button secondary" href="/worksheet">Do worksheet</a>
          <a className="button ghost" href="/speaking">Do speaking lab</a>
        </section>
      </main>
    </>
  );
}
