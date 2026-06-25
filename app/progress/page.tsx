import AppHeader from '@/components/AppHeader';
import { createServerSupabase } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';
import { skillLabels } from '@/lib/adaptive';

export default async function ProgressPage() {
  const supabase = await createServerSupabase();
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) redirect('/');

  const userId = sessionData.session.user.id;
  const [{ data: mastery }, { data: sessions }] = await Promise.all([
    supabase.from('skill_mastery').select('*').eq('user_id', userId).order('score', { ascending: true }),
    supabase.from('practice_sessions').select('*').eq('user_id', userId).order('date', { ascending: false }).limit(60)
  ]);

  return (
    <>
      <AppHeader />
      <main className="wrap">
        <div className="grid">
          <section className="card">
            <h2>Skill Mastery</h2>
            {mastery?.map(row => (
              <div key={row.skill}>
                <p><strong>{skillLabels[row.skill as keyof typeof skillLabels] || row.skill}</strong>: {row.score}/4</p>
                <div className="progressbar"><div style={{ width: `${Math.min(100, (row.score / 4) * 100)}%` }} /></div>
                <p className="small">{row.evidence}</p>
              </div>
            ))}
          </section>
          <section className="card">
            <h2>Recent Sessions</h2>
            <table className="table">
              <thead><tr><th>Date</th><th>Theme</th><th>Rating</th><th>Done</th></tr></thead>
              <tbody>
                {sessions?.map(s => <tr key={s.id}><td>{s.date}</td><td>{s.theme}</td><td>{s.self_rating}</td><td>{s.completed ? '✓' : ''}</td></tr>)}
              </tbody>
            </table>
          </section>
        </div>
      </main>
    </>
  );
}
