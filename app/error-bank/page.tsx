import AppHeader from '@/components/AppHeader';
import ErrorBankDrillButton from '@/components/ErrorBankDrillButton';
import { createServerSupabase } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';

export default async function ErrorBankPage() {
  const supabase = await createServerSupabase();
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) redirect('/');

  const { data: items } = await supabase
    .from('error_bank_items')
    .select('*')
    .eq('user_id', sessionData.session.user.id)
    .order('updated_at', { ascending: false })
    .limit(100);

  const { data: logs } = await supabase
    .from('error_log')
    .select('*')
    .eq('user_id', sessionData.session.user.id)
    .order('created_at', { ascending: false })
    .limit(20);

  return (
    <>
      <AppHeader />
      <main className="wrap">
        <section className="card coach-hero">
          <h2>Personal Error Bank</h2>
          <p className="mission">Repeated mistakes become targeted drills until they stop being mistakes.</p>
        </section>

        {(!items || items.length === 0) && (
          <section className="card">
            <h2>No error bank items yet</h2>
            <p>Submit speaking, worksheet, or reading work to populate the bank.</p>
          </section>
        )}

        {items?.map(item => (
          <section className="card" key={item.id}>
            <h2>{item.skill}</h2>
            <p><strong>Error pattern:</strong> {item.error_pattern}</p>
            <p><strong>Corrected pattern:</strong> {item.corrected_pattern}</p>
            <p>{item.explanation}</p>
            <span className="pill">severity {item.severity}/5</span>
            <span className="pill">last seen {item.last_seen}</span>
            <ErrorBankDrillButton item={item} />
          </section>
        ))}

        <section className="card">
          <h2>Recent Raw Error Log</h2>
          {logs?.map(log => (
            <div className="warning" key={log.id}>
              <strong>{log.skill}</strong>
              <p>{log.note}</p>
            </div>
          ))}
        </section>
      </main>
    </>
  );
}
