'use client';

import { useState } from 'react';

export default function WorksheetForm({ worksheet }: { worksheet: any }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [writing, setWriting] = useState('');
  const [status, setStatus] = useState('');
  const [feedback, setFeedback] = useState<any>(null);

  function update(id: string, value: string) {
    setAnswers(prev => ({ ...prev, [id]: value }));
  }

  async function submit() {
    setStatus('Submitting worksheet for feedback...');
    const res = await fetch('/api/ai/worksheet-feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: worksheet.date, worksheet, answers, writing })
    });
    const data = await res.json();
    if (!res.ok) {
      setStatus(data.error || 'Feedback failed.');
      return;
    }
    setFeedback(data.feedback);
    setStatus('Feedback ready.');
  }

  return (
    <section className="card">
      <h2>{worksheet.title}</h2>
      <p className="status"><strong>Focus:</strong> {worksheet.focus}</p>
      <p className="small">Estimated time: {worksheet.estimated_minutes} minutes</p>

      {worksheet.sections.map((section: any) => (
        <div key={section.title} className="card">
          <h3>{section.title}</h3>
          <p>{section.instructions}</p>

          {section.items?.map((item: any) => (
            <div className="drill" key={item.id}>
              <strong>{item.prompt}</strong>
              <textarea
                value={answers[item.id] || ''}
                onChange={e => update(item.id, e.target.value)}
                placeholder="Your answer..."
                style={{ minHeight: 80 }}
              />
            </div>
          ))}

          {section.type === 'writing_prompt' && (
            <div className="drill">
              <strong>{section.prompt}</strong>
              <textarea
                value={writing}
                onChange={e => setWriting(e.target.value)}
                placeholder="Write 100–150 words in Spanish..."
              />
            </div>
          )}
        </div>
      ))}

      <button className="secondary" onClick={submit}>Submit Worksheet for Feedback</button>
      <p className="small">{status}</p>

      {feedback && (
        <section className="card">
          <h2>Worksheet Feedback</h2>
          <div className="success"><strong>Overall:</strong> {feedback.overall}</div>
          <h3>Corrections</h3>
          {feedback.corrections?.map((c: any, i: number) => (
            <div className="gold" key={i}>
              <strong>{c.item}</strong>
              <p><strong>Your answer:</strong> {c.original}</p>
              <p><strong>Corrected:</strong> {c.corrected}</p>
              <p className="small">{c.explanation}</p>
            </div>
          ))}
          <h3>Writing Feedback</h3>
          <div className="gold">{feedback.writing_feedback}</div>
          <h3>Next Drills</h3>
          {feedback.next_drills?.map((d: string) => <div className="drill" key={d}>{d}</div>)}
        </section>
      )}
    </section>
  );
}
