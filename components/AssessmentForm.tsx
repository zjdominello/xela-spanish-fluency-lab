'use client';

import { useState } from 'react';

export default function AssessmentForm({ assessment }: { assessment: any }) {
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [status, setStatus] = useState('');
  const [feedback, setFeedback] = useState<any>(null);

  function update(key: string, value: string) {
    setResponses(prev => ({ ...prev, [key]: value }));
  }

  async function submit() {
    setStatus('Scoring assessment...');
    const res = await fetch('/api/ai/assessment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ assessment, responses })
    });
    const data = await res.json();
    if (!res.ok) {
      setStatus(data.error || 'Assessment failed.');
      return;
    }
    setFeedback(data.feedback);
    setStatus('Assessment feedback ready.');
  }

  return (
    <section className="card">
      <h2>{assessment.title}</h2>
      {assessment.sections.map((section: any, si: number) => (
        <div className="card" key={section.title}>
          <h3>{section.title}</h3>
          {section.items?.map((item: string, ii: number) => (
            <div className="drill" key={item}>
              <strong>{item}</strong>
              <textarea style={{minHeight:80}} value={responses[`${si}_${ii}`] || ''} onChange={e => update(`${si}_${ii}`, e.target.value)} />
            </div>
          ))}
          {section.prompt && (
            <div className="drill">
              <strong>{section.prompt}</strong>
              <textarea value={responses[`${si}_prompt`] || ''} onChange={e => update(`${si}_prompt`, e.target.value)} />
            </div>
          )}
        </div>
      ))}
      <button className="secondary" onClick={submit}>Submit Assessment</button>
      <p className="small">{status}</p>

      {feedback && (
        <section className="card">
          <h2>Assessment Results</h2>
          <div className="success">{feedback.overall}</div>
          <h3>Skill Scores</h3>
          {feedback.skill_scores?.map((s: any) => (
            <div key={s.skill}>
              <p><strong>{s.skill}</strong>: {s.score}/4 — {s.note}</p>
              <div className="progressbar"><div style={{width: `${Math.min(100, (s.score/4)*100)}%`}} /></div>
            </div>
          ))}
          <h3>Next Week Priorities</h3>
          <ul>{feedback.next_week_priorities?.map((p: string) => <li key={p}>{p}</li>)}</ul>
        </section>
      )}
    </section>
  );
}
