'use client';

import { useState } from 'react';

export default function HaberLabForm({ lab, existing }: { lab: any; existing: any }) {
  const [answers, setAnswers] = useState<Record<string, string>>(existing?.answers || {});
  const [status, setStatus] = useState('');
  const [feedback, setFeedback] = useState<any>(existing?.feedback || null);
  const [showStack, setShowStack] = useState(false);

  function update(id: string, value: string) {
    setAnswers(prev => ({ ...prev, [id]: value }));
  }

  async function submit() {
    setStatus('Checking haber practice...');
    const res = await fetch('/api/ai/haber-feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lab, answers })
    });
    const data = await res.json();
    if (!res.ok) {
      setStatus(data.error || 'Haber feedback failed.');
      return;
    }
    setFeedback(data.feedback);
    setStatus('Haber feedback ready.');
  }

  return (
    <section className="card">
      <h2>{lab.title}</h2>
      <p className="status"><strong>Daily focus:</strong> {lab.label}</p>
      <p>{lab.why}</p>

      <div className="warning">
        <strong>Today’s example:</strong>
        <p>{lab.example}</p>
      </div>

      <button className="ghost" onClick={() => setShowStack(!showStack)}>
        {showStack ? 'Hide haber stack' : 'Show haber stack'}
      </button>

      {showStack && (
        <div className="gold">
          {lab.memory_stack.map((line: string) => <p key={line}>{line}</p>)}
        </div>
      )}

      <h3>Today’s Haber Forms</h3>
      <div className="haber-grid">
        {Object.entries(lab.forms).map(([person, form]: any) => (
          <div className="metric" key={person}>
            <strong>{person}</strong>
            <p>{form}</p>
          </div>
        ))}
      </div>

      {lab.alternate && (
        <>
          <h3>Alternate Forms</h3>
          <p className="small">These are also correct, but the app will focus on hubiera first.</p>
          <div className="haber-grid">
            {Object.entries(lab.alternate).map(([person, form]: any) => (
              <div className="metric" key={person}>
                <strong>{person}</strong>
                <p>{form}</p>
              </div>
            ))}
          </div>
        </>
      )}

      {lab.items.map((item: any) => (
        <div className="drill" key={item.id}>
          <span className="pill">{item.type}</span>
          <p><strong>{item.prompt}</strong></p>
          {item.answer_hint && <p className="small">Participle hint: {item.answer_hint}</p>}
          <textarea
            value={answers[item.id] || ''}
            onChange={e => update(item.id, e.target.value)}
            placeholder="Your answer..."
            style={{ minHeight: item.type === 'chart_recall' ? 130 : 80 }}
          />
        </div>
      ))}

      <button className="secondary" onClick={submit}>Submit Haber Lab</button>
      <p className="small">{status}</p>

      {feedback && (
        <section className="card">
          <h2>Haber Feedback</h2>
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

          <h3>Memory Fix</h3>
          <div className="warning">{feedback.memory_fix}</div>

          <h3>Repeat-Aloud Stack</h3>
          {feedback.repeat_aloud?.map((r: string) => <div className="drill" key={r}>{r}</div>)}

          <h3>Tomorrow’s Haber Focus</h3>
          <p>{feedback.tomorrow_focus}</p>
        </section>
      )}
    </section>
  );
}
