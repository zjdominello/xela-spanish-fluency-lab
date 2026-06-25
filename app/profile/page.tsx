import AppHeader from '@/components/AppHeader';
import SpanishProfileForm from '@/components/SpanishProfileForm';
import { createServerSupabase } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';
import { defaultSpanishProfile } from '@/lib/spanish-profile';

export default async function ProfilePage() {
  const supabase = await createServerSupabase();
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) redirect('/');

  const userId = sessionData.session.user.id;

  let { data: profile } = await supabase
    .from('spanish_profiles')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (!profile) {
    const inserted = await supabase.from('spanish_profiles').upsert({
      user_id: userId,
      ...defaultSpanishProfile
    }, { onConflict: 'user_id' }).select().single();
    profile = inserted.data;
  }

  return (
    <>
      <AppHeader />
      <main className="wrap">
        <section className="card coach-hero">
          <h2>Spanish Profile</h2>
          <p className="mission">Make the app sound like your Spanish life: Guatemala, education, coffee, leadership, travel, and real conversations.</p>
        </section>

        <div className="grid">
          <SpanishProfileForm initialProfile={profile} />

          <section className="card">
            <h2>How this changes practice</h2>
            <ul>
              <li><strong>Verb Lab:</strong> can include vos forms and Guatemalan usage notes.</li>
              <li><strong>Worksheet:</strong> examples can use your real topics.</li>
              <li><strong>Reading:</strong> can lean news, literature, Guatemala, or education.</li>
              <li><strong>Feedback:</strong> can be gentle, balanced, or strict.</li>
              <li><strong>Speaking:</strong> prompts can feel less generic.</li>
            </ul>

            <div className="warning">
              <strong>Vos note:</strong>
              <p>Guatemala uses vos often in informal speech. You do not need to master it immediately, but recognizing it will help you understand people better.</p>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
