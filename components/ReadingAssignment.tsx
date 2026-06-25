'use client';

import { useState } from 'react';

export default function ReadingAssignment({ assignment }: { assignment: any }) {
  const [summary, setSummary] = useState('');
  const [status, setStatus] = useState('');
  const [feedback, setFeedback] = useState<any>(null);

  async function submit() {
    setStatus('Submitting summary...');
    const res = await fetch('/api/reading/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ assignment_id: assignment.id, summary })
    });
    const data = await res.json();
    if (!res.ok) {
      setStatus(data.error || 'Submission failed.');
      return;
    }
    setFeedback(data.feedback);
    setStatus('Feedback ready.');
  }

  return (
    <section className="card">
      <h2>Reading of the Day</h2>
      <p className="status"><strong>Level:</strong> {assignment.level} · <strong>Source:</strong> {assignment.source_type}</p>
      <h3>{assignment.source_title}</h3>
      {assignment.source_url && <p><a className="button ghost" href={assignment.source_url} target="_blank">Open original source</a></p>}

      <div className="gold" style={{ whiteSpace: 'pre-wrap' }}>{assignment.reading_text}</div>

      <h3>Vocabulary</h3>
      <div>
        {assignment.vocabulary?.map((v: any, i: number) => (
          <span className="pill" key={i}>{typeof v === 'string' ? v : `${v.term}: ${v.definition}`}</span>
        ))}
      </div>

      <h3>Comprehension Questions</h3>
      <ol>
        {assignment.questions?.map((q: string, i: number) => <li key={i}>{q}</li>)}
      </ol>

      <h3>Summary Prompt</h3>
      <p>{assignment.summary_prompt}</p>
      <textarea value={summary} onChange={e => setSummary(e.target.value)} placeholder="Write your summary in Spanish..." />
      <button className="secondary" onClick={submit}>Submit Reading Summary</button>
      <p className="small">{status}</p>

      {feedback && (
        <section className="card">
          <h2>Reading Feedback</h2>
          <div className="success">{feedback.overall}</div>
          <h3>Corrected Summary</h3>
          <div className="gold">{feedback.corrected_summary}</div>
          <h3>Natural Rewrite</h3>
          <div className="gold">{feedback.natural_rewrite}</div>
          <h3>Comprehension</h3>
          <p>{feedback.comprehension}</p>
          <h3>Vocab to Keep</h3>
          <div>{feedback.vocab_to_keep?.map((v: string) => <span className="pill" key={v}>{v}</span>)}</div>
        </section>
      )}
    </section>
  );
}
