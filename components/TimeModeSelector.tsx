'use client';

import { useState } from 'react';

export default function TimeModeSelector({ initialMinutes }: { initialMinutes: number }) {
  const [minutes, setMinutes] = useState(initialMinutes || 30);
  const [status, setStatus] = useState('');

  async function save(next: number) {
    setMinutes(next);
    setStatus('Saving...');
    const res = await fetch('/api/preferences/time-mode', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ minutes: next })
    });
    const data = await res.json();
    if (!res.ok) {
      setStatus(data.error || 'Could not save.');
      return;
    }
    setStatus('Saved. Refreshing...');
    window.location.reload();
  }

  return (
    <section className="card">
      <h2>Time Mode</h2>
      <p className="small">Choose how much time you realistically have today. The checklist adapts around that.</p>
      <div className="time-mode-grid">
        {[15, 30, 45, 60].map(option => (
          <button
            key={option}
            className={minutes === option ? 'secondary' : 'ghost'}
            onClick={() => save(option)}
          >
            {option} min
          </button>
        ))}
      </div>
      <p className="small">{status}</p>
    </section>
  );
}
