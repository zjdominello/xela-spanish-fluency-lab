'use client';

import { useState } from 'react';
import { createBrowserSupabase } from '@/lib/supabase-browser';

export default function PracticeForm({ plan, existing }: { plan: any; existing: any }) {
  const [answer, setAnswer] = useState(existing?.answer || '');
  const [selfRating, setSelfRating] = useState(existing?.self_rating || 3);
  const [status, setStatus] = useState('');
  const [review, setReview] = useState<any>(null);

  async function save(completed = false) {
    setStatus('Saving...');
    const supabase = createBrowserSupabase();
    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;
    if (!user) {
      setStatus('Not signed in.');
      return;
    }

    const payload = {
      user_id: user.id,
      date: plan.date,
      week: plan.week,
      day: plan.day,
      theme: plan.theme,
      focus: plan.focus,
      answer,
      self_rating: Number(selfRating),
      completed,
      updated_at: new Date().toISOString()
    };

    const { error } = await supabase
      .from('practice_sessions')
      .upsert(payload, { onConflict: 'user_id,date' });

    setStatus(error ? error.message : completed ? 'Saved and marked complete.' : 'Saved.');
  }

  async function submitForReview() {
    await save(true);
    setStatus('Getting AI feedback...');
    const res = await fetch('/api/ai/review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: plan.date, theme: plan.theme, focus: plan.focus, answer })
    });
    const data = await res.json();
    if (!res.ok) {
      setStatus(data.error || 'Review failed.');
      return;
    }
    setReview(data.review);
    setStatus('AI feedback ready.');
  }

  return (
    <section className="card">
      <h2>Your Practice</h2>
      <label>Self-rating</label>
      <select value={selfRating} onChange={e => setSelfRating(Number(e.target.value))}>
        <option value={1}>1 · Hard / I froze</option>
        <option value={2}>2 · Some support needed</option>
        <option value={3}>3 · Okay / usable</option>
        <option value={4}>4 · Automatic</option>
      </select>

      <label>Your writing / notes</label>
      <textarea value={answer} onChange={e => setAnswer(e.target.value)} placeholder="Write today’s Spanish practice here..." />

      <button onClick={() => save(false)}>Save</button>
      <button className="secondary" onClick={submitForReview}>Submit for AI Correction</button>
      <p className="small">{status}</p>

      {review && (
        <div className="card">
          <h2>AI Feedback</h2>
          <h3>Corrected Text</h3>
          <div className="gold">{review.corrected_text}</div>
          <h3>Natural Rewrite</h3>
          <div className="gold">{review.natural_rewrite}</div>
          <h3>Explanation</h3>
          <p>{review.explanation}</p>
          <h3>Error Tags</h3>
          <div>{review.error_tags?.map((t: string) => <span className="pill" key={t}>{t}</span>)}</div>
          <h3>Vocab to Review</h3>
          <div>{review.vocab_to_review?.map((t: string) => <span className="pill" key={t}>{t}</span>)}</div>
        </div>
      )}
    </section>
  );
}
