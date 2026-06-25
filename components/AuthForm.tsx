'use client';

import { useEffect, useState } from 'react';
import { createBrowserSupabase } from '@/lib/supabase-browser';
import { useRouter } from 'next/navigation';

export default function AuthForm() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('');
  const router = useRouter();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const error = params.get('error');
    if (error) setStatus(error);
  }, []);

  async function signIn() {
    if (!email.trim()) {
      setStatus('Enter your email first.');
      return;
    }

    setStatus('Sending magic link...');
    const supabase = createBrowserSupabase();
    const redirectTo = `${location.origin}/auth/callback?next=/dashboard`;

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: redirectTo,
        shouldCreateUser: true
      }
    });

    if (error) setStatus(error.message);
    else setStatus('Check your email for the login link. Use the newest link only.');
  }

  async function checkSession() {
    const supabase = createBrowserSupabase();
    const { data } = await supabase.auth.getSession();
    if (data.session) router.push('/dashboard');
    else setStatus('No active session yet. Try the newest email link or request one new link after the cooldown.');
  }

  return (
    <section className="card">
      <h2>Sign in</h2>
      <p className="small">Use a magic link. No password needed.</p>
      <label>Email</label>
      <input value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
      <button onClick={signIn}>Send magic link</button>
      <button className="ghost" onClick={checkSession}>I clicked the link — check login</button>
      <p className="small">{status}</p>
    </section>
  );
}
