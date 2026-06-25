'use client';

import { useState } from 'react';

export default function ErrorBankDrillButton({ item }: { item: any }) {
  const [status, setStatus] = useState('');
  const [drills, setDrills] = useState<any[]>([]);

  async function generate() {
    setStatus('Generating drills...');
    const res = await fetch('/api/ai/generate-drills', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ errorBankItem: item })
    });
    const data = await res.json();
    if (!res.ok) {
      setStatus(data.error || 'Failed.');
      return;
    }
    setDrills(data.drills || []);
    setStatus('Drills ready.');
  }

  return (
    <div>
      <button className="ghost" onClick={generate}>Generate 10 drills</button>
      <p className="small">{status}</p>
      {drills.map((d: any, i: number) => (
        <div className="drill" key={i}>
          <strong>{d.prompt}</strong>
          <p className="small"><strong>Answer:</strong> {d.answer}</p>
          <p className="small">{d.explanation}</p>
        </div>
      ))}
    </div>
  );
}
