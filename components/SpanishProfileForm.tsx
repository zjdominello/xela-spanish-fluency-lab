'use client';

import { useState } from 'react';
import { topicOptions, feedbackStrictnessOptions, readingPreferenceOptions } from '@/lib/spanish-profile';

export default function SpanishProfileForm({ initialProfile }: { initialProfile: any }) {
  const [targetDialect, setTargetDialect] = useState(initialProfile?.target_dialect || 'Guatemala / Central America');
  const [includeVos, setIncludeVos] = useState(!!initialProfile?.include_vos);
  const [feedbackStrictness, setFeedbackStrictness] = useState(initialProfile?.feedback_strictness || 'balanced');
  const [readingPreference, setReadingPreference] = useState(initialProfile?.reading_preference || 'mixed');
  const [topics, setTopics] = useState<string[]>(initialProfile?.preferred_topics || ['Guatemala','education','coffee','travel','leadership']);
  const [personalContext, setPersonalContext] = useState(initialProfile?.personal_context || '');
  const [status, setStatus] = useState('');

  function toggleTopic(topic: string) {
    setTopics(prev => prev.includes(topic) ? prev.filter(t => t !== topic) : [...prev, topic]);
  }

  async function save() {
    setStatus('Saving profile...');
    const res = await fetch('/api/profile/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        target_dialect: targetDialect,
        include_vos: includeVos,
        feedback_strictness: feedbackStrictness,
        reading_preference: readingPreference,
        preferred_topics: topics,
        personal_context: personalContext
      })
    });

    const data = await res.json();
    if (!res.ok) {
      setStatus(data.error || 'Could not save profile.');
      return;
    }

    setStatus('Profile saved. The app will use this to shape examples, readings, feedback, and verb practice.');
  }

  return (
    <section className="card">
      <h2>My Spanish Profile</h2>
      <p className="small">This tells the app what kind of Spanish you want and what topics should show up in practice.</p>

      <label>Target dialect</label>
      <select value={targetDialect} onChange={e => setTargetDialect(e.target.value)}>
        <option>Guatemala / Central America</option>
        <option>Latin American neutral</option>
        <option>Mexico</option>
        <option>Spain</option>
      </select>

      <label className="check-row">
        <input type="checkbox" checked={includeVos} onChange={e => setIncludeVos(e.target.checked)} />
        Include vos forms and Guatemalan usage notes
      </label>
      <p className="small">Example: tú puedes → vos podés. This is useful for Guatemala, but optional so it does not overload you.</p>

      <label>Feedback strictness</label>
      <select value={feedbackStrictness} onChange={e => setFeedbackStrictness(e.target.value)}>
        {feedbackStrictnessOptions.map(o => <option value={o.value} key={o.value}>{o.label}</option>)}
      </select>

      <label>Reading preference</label>
      <select value={readingPreference} onChange={e => setReadingPreference(e.target.value)}>
        {readingPreferenceOptions.map(o => <option value={o.value} key={o.value}>{o.label}</option>)}
      </select>

      <h3>Preferred Topics</h3>
      <div className="topic-grid">
        {topicOptions.map(topic => (
          <button
            type="button"
            key={topic}
            className={topics.includes(topic) ? 'secondary' : 'ghost'}
            onClick={() => toggleTopic(topic)}
          >
            {topic}
          </button>
        ))}
      </div>

      <label>Personal context for examples</label>
      <textarea
        value={personalContext}
        onChange={e => setPersonalContext(e.target.value)}
        placeholder="Example: I work in education leadership, studied in Xela, like coffee, and want natural Guatemalan Spanish."
      />

      <button className="secondary" onClick={save}>Save Spanish Profile</button>
      <p className="small">{status}</p>
    </section>
  );
}
