import { createServerSupabase } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';
import AuthForm from '@/components/AuthForm';

export default async function Home() {
  const supabase = await createServerSupabase();
  const { data } = await supabase.auth.getSession();

  if (data.session) redirect('/dashboard');

  return (
    <>
      <header className="header">
        <div className="wrap">
          <div className="eyebrow">The Xela Spanish Manual</div>
          <h1>Xela Spanish Coach Mode</h1>
          <p className="subtitle">Version 3 · Your personal Spanish coach.</p>
          <div className="motto">Pase lo que pase, regresaré.</div>
        </div>
      </header>
      <main className="wrap">
        <div className="grid">
          <section className="card">
            <h2>What this version does</h2>
            <ul>
              <li>Creates a login-based daily Spanish practice system.</li>
              <li>Saves your writing, notes, completion, and scores.</li>
              <li>Uses AI to correct your practice and tag recurring mistakes.</li>
              <li>Builds an error log and updates skill mastery scores.</li>
              <li>Generates custom drills, adaptive warm-ups, and weekly coach reviews.</li>
              <li>Tracks vocabulary and phrases you should recycle.</li>
            </ul>
          </section>
          <AuthForm />
        </div>
      </main>
    </>
  );
}
