'use client';

import { useState } from 'react';

export default function VerbLabForm({ lab, existing }: { lab: any; existing: any }) {
  const [answers, setAnswers] = useState<Record<string, string>>(existing?.answers || {});
  const [status, setStatus] = useState('');
  const [feedback, setFeedback] = useState<any>(existing?.feedback || null);

  function update(id: string, value: string) {
    setAnswers(prev => ({ ...prev, [id]: value }));
  }

  async function submit() {
    setStatus('Checking verb practice...');
    const res = await fetch('/api/ai/verb-feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lab, answers })
    });

    const data = await res.json();
    if (!res.ok) {
      setStatus(data.error || 'Verb feedback failed.');
      return;
    }

    setFeedback(data.feedback);
    setStatus('Verb feedback ready.');
  }

  return (
    <section className="card">
      <h2>{lab.title}</h2>
      <p className="status"><strong>Daily tense:</strong> {lab.daily_tense} · <strong>Anchor verb:</strong> {lab.anchor_verb.infinitive}</p>
      <p className="small">{lab.why_today}</p>
      <div className="warning">{lab.best_practice_note}</div>

      {lab.items.map((item: any) => (
        <div className="drill" key={item.id}>
          <span className="pill">{item.type}</span>
          {item.tense && <span className="pill">{item.tense}</span>}
          {item.infinitive && <span className="pill">{item.infinitive}</span>}
          <p><strong>{item.prompt}</strong></p>
          <textarea
            style={{ minHeight: item.type === 'full_conjugation' ? 130 : 80 }}
            value={answers[item.id] || ''}
            onChange={e => update(item.id, e.target.value)}
            placeholder="Your answer..."
          />
        </div>
      ))}

      <button className="secondary" onClick={submit}>Submit Verb Lab</button>
      <p className="small">{status}</p>

      {feedback && (
        <section className="card">
          <h2>Verb Feedback</h2>
          <div className="success">{feedback.overall}</div>
          <h3>Corrections</h3>
          {feedback.corrections?.map((c: any, i: number) => (
            <div className="gold" key={i}>
              <strong>{c.item}</strong>
              <p><strong>Your answer:</strong> {c.original}</p>
              <p><strong>Correct:</strong> {c.corrected}</p>
              <p className="small">{c.explanation}</p>
            </div>
          ))}
          <h3>Pattern to Remember</h3>
          <p>{feedback.pattern_to_remember}</p>
          <h3>Repeat-Aloud Forms</h3>
          {feedback.repeat_aloud?.map((r: string) => <div className="drill" key={r}>{r}</div>)}
          <h3>Tomorrow's Verb Focus</h3>
          <p>{feedback.tomorrow_focus}</p>
        </section>
      )}
    </section>
  );
}
