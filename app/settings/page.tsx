import AppHeader from '@/components/AppHeader';
import SettingsForm from '@/components/SettingsForm';
import { createServerSupabase } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';

export default async function SettingsPage() {
  const supabase = await createServerSupabase();
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) redirect('/');

  const { data: existing } = await supabase
    .from('user_settings')
    .select('*')
    .eq('user_id', sessionData.session.user.id)
    .maybeSingle();

  return (
    <>
      <AppHeader />
      <main className="wrap">
        <SettingsForm existing={existing} />
      </main>
    </>
  );
}
