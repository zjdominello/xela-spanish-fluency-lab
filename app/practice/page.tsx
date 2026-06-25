import AppHeader from '@/components/AppHeader';
import PracticeForm from '@/components/PracticeForm';
import { createServerSupabase } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';
import { getBasePlanForDate, todayIso } from '@/lib/adaptive';

export default async function PracticePage({ searchParams }: { searchParams: { date?: string } }) {
  const supabase = await createServerSupabase();
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) redirect('/');

  const date = searchParams.date || todayIso();
  const plan = getBasePlanForDate(date);
  const { data: existing } = await supabase
    .from('practice_sessions')
    .select('*')
    .eq('user_id', sessionData.session.user.id)
    .eq('date', date)
    .maybeSingle();

  return (
    <>
      <AppHeader />
      <main className="wrap">
        <div className="grid">
          <section className="card">
            <h2>{date} · Week {plan.week}, Day {plan.day}</h2>
            <p className="status"><strong>{plan.dayType}:</strong> {plan.dayInstruction}</p>
            <h3>Focus</h3>
            <p><strong>{plan.focus}</strong></p>
            <h3>Reading</h3>
            <p>{plan.reading}</p>
            <h3>Targets</h3>
            <div>{plan.targets.map(t => <span className="pill" key={t}>{t}</span>)}</div>
            <h3>Examples</h3>
            {plan.examples.map(e => <div className="gold" key={e}>{e}</div>)}
            <h3>Speaking</h3>
            <p>{plan.speaking}</p>
            <h3>Writing</h3>
            <p>{plan.writing}</p>
            <h3>Vocabulary</h3>
            <div>{plan.vocab.map(v => <span className="pill" key={v}>{v}</span>)}</div>
          </section>

          <PracticeForm plan={plan} existing={existing} />
        </div>
      </main>
    </>
  );
}
