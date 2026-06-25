import AppHeader from '@/components/AppHeader';
import { createServerSupabase } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';

export default async function ErrorLogPage() {
  const supabase = await createServerSupabase();
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) redirect('/');

  const { data: errors } = await supabase
    .from('error_log')
    .select('*')
    .eq('user_id', sessionData.session.user.id)
    .order('created_at', { ascending: false })
    .limit(100);

  return (
    <>
      <AppHeader />
      <main className="wrap">
        <section className="card">
          <h2>Error Log</h2>
          <p className="small">This is the engine of the adaptive system. Mistakes here influence future practice.</p>
          <table className="table">
            <thead><tr><th>Date</th><th>Skill</th><th>Correction</th><th>Note</th></tr></thead>
            <tbody>
              {errors?.map(e => <tr key={e.id}><td>{e.date}</td><td>{e.skill}</td><td>{e.correction}</td><td>{e.note}</td></tr>)}
            </tbody>
          </table>
        </section>
      </main>
    </>
  );
}
