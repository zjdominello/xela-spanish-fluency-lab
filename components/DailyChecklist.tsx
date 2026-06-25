'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function DailyChecklist({ checklist }: { checklist: any }) {
  const [status, setStatus] = useState('');
  const [complete, setComplete] = useState(checklist.requiredComplete);

  async function markComplete() {
    setStatus('Completing day...');
    const res = await fetch('/api/day/complete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: checklist.date })
    });

    const data = await res.json();
    if (!res.ok) {
      setStatus(data.error || 'Could not complete day.');
      return;
    }

    setComplete(true);
    setStatus('Day marked complete. The next day is unlocked.');
  }

  return (
    <section className="card">
      <h2>Today’s Checklist</h2>
      <p className="small">
        Complete the worksheet to unlock the next day. Verb Lab, Reading, and Speaking are recommended supports.
      </p>

      <div className="daily-checklist">
        {checklist.items.map((item: any) => (
          <div key={item.key} className={`checklist-item ${item.done ? 'done' : ''} ${item.required ? 'required' : ''}`}>
            <div className="check-icon">{item.done ? '✓' : item.required ? '!' : '•'}</div>
            <div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <p className="small">
                {item.estimatedMinutes} {item.required ? ' · Required' : ' · Optional'}
              </p>
              <Link className={item.required ? 'button secondary' : 'button ghost'} href={item.href}>
                {item.done ? 'Review' : 'Start'}
              </Link>
            </div>
          </div>
        ))}
      </div>

      <div className={complete ? 'success' : 'warning'}>
        {complete ? (
          <p><strong>Required work complete.</strong> The next day is unlocked.</p>
        ) : (
          <p><strong>Not unlocked yet.</strong> Submit the worksheet/writing prompt first.</p>
        )}
      </div>

      <button className="secondary" disabled={!checklist.items.find((i: any) => i.key === 'worksheet')?.done || complete} onClick={markComplete}>
        Complete Day
      </button>
      <p className="small">{status}</p>
    </section>
  );
}
