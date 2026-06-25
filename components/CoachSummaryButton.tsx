'use client';

import { useState } from 'react';

export default function CoachSummaryButton({ date, initialSummary }: { date: string; initialSummary: any }) {
  const [summary, setSummary] = useState(initialSummary);
  const [status, setStatus] = useState('');

  async function generate() {
    setStatus('Generating coach summary...');
    const res = await fetch('/api/day/coach-summary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date })
    });

    const data = await res.json();
    if (!res.ok) {
      setStatus(data.error || 'Could not generate summary.');
      return;
    }

    setSummary(data.summary);
    setStatus('Coach summary ready.');
  }

  return (
    <section className="card">
      <h2>Daily Coach Summary</h2>
      <p className="small">Generate this after the worksheet is submitted. It connects today’s feedback to tomorrow’s plan.</p>

      <button className="secondary" onClick={generate}>Generate Coach Summary</button>
      <p className="small">{status}</p>

      {summary && (
        <div>
          <div className="success"><strong>Today:</strong> {summary.today_summary}</div>
          <h3>Strength</h3>
          <p>{summary.strength}</p>
          <h3>Main Growth Area</h3>
          <p>{summary.growth_area}</p>
          <h3>Tomorrow Adjustment</h3>
          <div className="warning">{summary.tomorrow_adjustment}</div>
          <h3>One Sentence to Repeat</h3>
          <div className="gold">{summary.repeat_sentence}</div>
        </div>
      )}
    </section>
  );
}
