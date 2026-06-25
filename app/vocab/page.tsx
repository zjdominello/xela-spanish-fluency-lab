import AppHeader from '@/components/AppHeader';
import { createServerSupabase } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';

export default async function VocabPage() {
  const supabase = await createServerSupabase();
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) redirect('/');

  const { data: vocab } = await supabase
    .from('vocab_items')
    .select('*')
    .eq('user_id', sessionData.session.user.id)
    .order('next_review_date', { ascending: true })
    .limit(100);

  return (
    <>
      <AppHeader />
      <main className="wrap">
        <section className="card">
          <h2>Vocabulary Deck</h2>
          <p className="small">Words and phrases are added from AI reviews and manual targets.</p>
          <table className="table">
            <thead><tr><th>Term</th><th>Source</th><th>Strength</th><th>Next Review</th></tr></thead>
            <tbody>
              {vocab?.map(v => <tr key={v.id}><td>{v.term}</td><td>{v.source}</td><td>{v.strength}</td><td>{v.next_review_date}</td></tr>)}
            </tbody>
          </table>
        </section>
      </main>
    </>
  );
}
