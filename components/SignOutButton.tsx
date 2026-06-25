'use client';

import { createBrowserSupabase } from '@/lib/supabase-browser';
import { useRouter } from 'next/navigation';

export default function SignOutButton() {
  const router = useRouter();
  async function signOut() {
    const supabase = createBrowserSupabase();
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  }
  return <button onClick={signOut}>Sign out</button>;
}
