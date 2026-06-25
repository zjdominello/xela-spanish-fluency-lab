import AppHeader from '@/components/AppHeader';
import HaberLabForm from '@/components/HaberLabForm';
import { createServerSupabase } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';
import { todayIso } from '@/lib/adaptive';
import { buildHaberLab } from '@/lib/haber-lab';

export default async function HaberPage({ searchParams }: { searchParams: { date?: string } }) {
  const supabase = await createServerSupabase();
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) redirect('/');

  const userId = sessionData.session.user.id;
  const date = searchParams.date || todayIso();

  const { data: weakHaber } = await supabase
    .from('haber_mastery')
    .select('*')
    .eq('user_id', userId)
    .order('score', { ascending: true })
    .limit(2);

  const lab = buildHaberLab(date, weakHaber || []);

  let { data: existing } = await supabase
    .from('haber_practice_sessions')
    .select('*')
    .eq('user_id', userId)
    .eq('date', date)
    .maybeSingle();

  if (!existing) {
    const inserted = await supabase.from('haber_practice_sessions').insert({
      user_id: userId,
      date,
      plan: lab
    }).select().single();
    existing = inserted.data;
  }

  return (
    <>
      <AppHeader />
      <main className="wrap">
        <section className="card coach-hero">
          <h2>Haber Perfect Tense Lab</h2>
          <p className="mission">Master haber and you unlock the perfect tenses: he hablado, había hablado, habré hablado, habría hablado, haya hablado, hubiera hablado.</p>
        </section>
        <HaberLabForm lab={lab} existing={existing} />
      </main>
    </>
  );
}
