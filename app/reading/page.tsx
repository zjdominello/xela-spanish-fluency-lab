import AppHeader from '@/components/AppHeader';
import ReadingAssignment from '@/components/ReadingAssignment';
import { createServerSupabase } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';
import { todayIso } from '@/lib/adaptive';

export default async function ReadingPage({ searchParams }: { searchParams: { date?: string, type?: string, level?: string } }) {
  const supabase = await createServerSupabase();
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) redirect('/');

  const date = searchParams.date || todayIso();
  const type = searchParams.type || 'mixed';
  const level = searchParams.level || 'B1';

  let { data: assignment } = await supabase
    .from('reading_assignments')
    .select('*')
    .eq('user_id', sessionData.session.user.id)
    .eq('date', date)
    .maybeSingle();

  if (!assignment) {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || '';
    const res = await fetch(`${appUrl}/api/reading/daily`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', cookie: '' },
      body: JSON.stringify({ date, type, level }),
      cache: 'no-store'
    }).catch(() => null);

    // If server-to-server cookies fail, show a fallback message assignment.
    if (res?.ok) {
      const data = await res.json();
      assignment = data.assignment;
    } else {
      assignment = {
        id: 'fallback',
        date,
        level,
        source_type: 'fallback',
        source_title: 'Reading setup needed',
        source_url: '',
        reading_text: 'Go to the Reading page after logging in and click Generate Reading if this fallback appears.',
        vocabulary: [],
        questions: [],
        summary_prompt: 'Summarize what you read in 5 sentences.'
      };
    }
  }

  return (
    <>
      <AppHeader />
      <main className="wrap">
        <section className="card coach-hero">
          <h2>Reading Mode</h2>
          <p className="mission">Daily level-appropriate reading from literature or news-inspired Spanish, followed by a summary for feedback.</p>
        </section>
        <ReadingAssignment assignment={assignment} />
      </main>
    </>
  );
}
