'use client';

import { useState } from 'react';

export default function SpeakingForm({ lab }: { lab: any }) {
  const [transcript, setTranscript] = useState('');
  const [selfRating, setSelfRating] = useState(3);
  const [minutesSpoken, setMinutesSpoken] = useState(3);
  const [status, setStatus] = useState('');
  const [feedback, setFeedback] = useState<any>(null);

  async function submit() {
    setStatus('Submitting speaking session...');
    const res = await fetch('/api/ai/speaking-feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lab, transcript, selfRating, minutesSpoken })
    });
    const data = await res.json();
    if (!res.ok) {
      setStatus(data.error || 'Speaking feedback failed.');
      return;
    }
    setFeedback(data.feedback);
    setStatus('Speaking feedback ready.');
  }

  return (
    <section className="card">
      <h2>{lab.title}</h2>
      <p className="status"><strong>Focus:</strong> {lab.focus}</p>

      <h3>Warm-up</h3>
      <ul>{lab.warmup.map((w: string) => <li key={w}>{w}</li>)}</ul>

      <h3>Required Targets</h3>
      <div>{lab.required_targets.map((t: string) => <span className="pill" key={t}>{t}</span>)}</div>

      <h3>2-Minute Guided Prompt</h3>
      <div className="warning">{lab.guided_prompt}</div>

      <h3>5-Minute Open Prompt</h3>
      <div className="gold">{lab.open_prompt}</div>

      <h3>Reflection</h3>
      <ul>{lab.reflection_questions.map((q: string) => <li key={q}>{q}</li>)}</ul>

      <div className="grid3">
        <div>
          <label>Self-rating</label>
          <select value={selfRating} onChange={e => setSelfRating(Number(e.target.value))}>
            <option value={1}>1 · Froze</option>
            <option value={2}>2 · Hard</option>
            <option value={3}>3 · Okay</option>
            <option value={4}>4 · Good</option>
            <option value={5}>5 · Flowing</option>
          </select>
        </div>
        <div>
          <label>Minutes spoken</label>
          <select value={minutesSpoken} onChange={e => setMinutesSpoken(Number(e.target.value))}>
            <option value={1}>1</option>
            <option value={2}>2</option>
            <option value={3}>3</option>
            <option value={5}>5</option>
            <option value={8}>8</option>
          </select>
        </div>
      </div>

      <label>Paste transcript, rough notes, or what you remember saying</label>
      <textarea value={transcript} onChange={e => setTranscript(e.target.value)} placeholder="Paste your transcript or type what you said..." />

      <button className="secondary" onClick={submit}>Submit Speaking for Feedback</button>
      <p className="small">{status}</p>

      {feedback && (
        <section className="card">
          <h2>Speaking Feedback</h2>
          <div className="success">{feedback.overall}</div>
          <h3>Corrected Transcript</h3>
          <div className="gold">{feedback.corrected_transcript}</div>
          <h3>More Natural Version</h3>
          <div className="gold">{feedback.natural_rewrite}</div>
          <h3>Fluency Notes</h3>
          <p>{feedback.fluency_notes}</p>
          <h3>Repeat-Aloud Drills</h3>
          {feedback.repeat_aloud_drills?.map((d: string) => <div className="drill" key={d}>{d}</div>)}
          <h3>Next Speaking Target</h3>
          <p>{feedback.next_speaking_target}</p>
        </section>
      )}
    </section>
  );
}
