'use client';

import { useState } from 'react';
import { createBrowserSupabase } from '@/lib/supabase-browser';

export default function SettingsForm({ existing }: { existing: any }) {
  const [dailyReminder, setDailyReminder] = useState(existing?.daily_reminder_time || '19:00');
  const [emailReminders, setEmailReminders] = useState(existing?.email_reminders ?? false);
  const [goal, setGoal] = useState(existing?.goal || 'Become conversationally fluent and return to Guatemala with confidence.');
  const [status, setStatus] = useState('');

  async function save() {
    setStatus('Saving...');
    const supabase = createBrowserSupabase();
    const { data } = await supabase.auth.getUser();
    if (!data.user) return setStatus('Not signed in.');

    const { error } = await supabase.from('user_settings').upsert({
      user_id: data.user.id,
      daily_reminder_time: dailyReminder,
      email_reminders: emailReminders,
      goal,
      updated_at: new Date().toISOString()
    }, { onConflict: 'user_id' });

    setStatus(error ? error.message : 'Settings saved.');
  }

  return (
    <section className="card">
      <h2>Settings</h2>
      <label>Daily reminder time</label>
      <input value={dailyReminder} onChange={e => setDailyReminder(e.target.value)} placeholder="19:00" />
      <label>
        <input style={{width:'auto', marginRight:8}} type="checkbox" checked={emailReminders} onChange={e => setEmailReminders(e.target.checked)} />
        Email me daily practice reminders
      </label>
      <label>Goal</label>
      <textarea value={goal} onChange={e => setGoal(e.target.value)} />
      <button onClick={save}>Save settings</button>
      <p className="small">{status}</p>
    </section>
  );
}
