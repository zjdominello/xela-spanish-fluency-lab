import AppHeader from '@/components/AppHeader';
import VerbLabForm from '@/components/VerbLabForm';
import { createServerSupabase } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';
import { todayIso } from '@/lib/adaptive';
import { buildVerbLab } from '@/lib/verb-lab';

export default async function VerbsPage({ searchParams }: { searchParams: { date?: string } }) {
  const supabase = await createServerSupabase();
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) redirect('/');

  const userId = sessionData.session.user.id;
  const date = searchParams.date || todayIso();

  const [{ data: weakVerbMastery }, { data: profile }] = await Promise.all([
    supabase
      .from('verb_mastery')
      .select('*')
      .eq('user_id', userId)
      .order('score', { ascending: true })
      .limit(3),
    supabase
      .from('spanish_profiles')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle()
  ]);

  const lab = buildVerbLab(date, weakVerbMastery || [], profile);

  let { data: existing } = await supabase
    .from('verb_practice_sessions')
    .select('*')
    .eq('user_id', userId)
    .eq('date', date)
    .maybeSingle();

  if (!existing) {
    const inserted = await supabase.from('verb_practice_sessions').insert({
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
          <h2>Verb Conjugation Lab</h2>
          <p className="mission">Short daily retrieval practice: one anchor verb, mixed forms, sentences, and oral recall.</p>
        </section>
        <VerbLabForm lab={lab} existing={existing} />
      </main>
    </>
  );
}
