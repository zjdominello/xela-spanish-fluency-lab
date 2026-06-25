import AppHeader from '@/components/AppHeader';
import AssessmentForm from '@/components/AssessmentForm';
import { createServerSupabase } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';
import { buildAssessmentSeed } from '@/lib/fluency-lab';

function weekStartIso() {
  const d = new Date();
  const day = d.getDay();
  d.setDate(d.getDate() - day);
  return d.toISOString().slice(0, 10);
}

export default async function AssessmentPage() {
  const supabase = await createServerSupabase();
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) redirect('/');

  const weekStart = weekStartIso();
  const assessment = buildAssessmentSeed(weekStart);

  await supabase.from('weekly_assessments').upsert({
    user_id: sessionData.session.user.id,
    week_start: weekStart,
    assessment
  }, { onConflict: 'user_id,week_start' });

  return (
    <>
      <AppHeader />
      <main className="wrap">
        <section className="card coach-hero">
          <h2>Weekly Fluency Assessment</h2>
          <p className="mission">A real check on grammar, vocab, writing, and speaking — then the app adjusts.</p>
        </section>
        <AssessmentForm assessment={assessment} />
      </main>
    </>
  );
}
