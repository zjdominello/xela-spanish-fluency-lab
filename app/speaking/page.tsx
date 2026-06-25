import AppHeader from '@/components/AppHeader';
import SpeakingForm from '@/components/SpeakingForm';
import { createServerSupabase } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';
import { todayIso } from '@/lib/adaptive';
import { buildSpeakingPrompt } from '@/lib/fluency-lab';

export default async function SpeakingPage({ searchParams }: { searchParams: { date?: string } }) {
  const supabase = await createServerSupabase();
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) redirect('/');

  const date = searchParams.date || todayIso();
  const { data: weakSkills } = await supabase
    .from('skill_mastery')
    .select('*')
    .eq('user_id', sessionData.session.user.id)
    .order('score', { ascending: true })
    .limit(3);

  const lab = buildSpeakingPrompt(date, weakSkills || []);

  return (
    <>
      <AppHeader />
      <main className="wrap">
        <section className="card coach-hero">
          <h2>Speaking Lab</h2>
          <p className="mission">The goal is not perfect Spanish. The goal is Spanish that comes out under pressure.</p>
        </section>
        <SpeakingForm lab={lab} />
      </main>
    </>
  );
}
