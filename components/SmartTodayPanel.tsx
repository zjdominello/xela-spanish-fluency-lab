import Link from 'next/link';

export default function SmartTodayPanel({ timePlan, progress, requiredComplete }: { timePlan: any; progress: any; requiredComplete: boolean }) {
  const next = timePlan.recommendedNext;

  return (
    <section className="card smart-today">
      <h2>{timePlan.label}</h2>
      <p className="mission">{timePlan.message}</p>

      <div className="progress-row">
        <div>
          <strong>{progress.percent}%</strong>
          <p className="small">{progress.done} of {progress.total} recommended tasks done</p>
        </div>
        <div className="progressbar wide">
          <div style={{ width: `${progress.percent}%` }} />
        </div>
      </div>

      <h3>Recommended Flow</h3>
      <ol>{timePlan.steps.map((s: string) => <li key={s}>{s}</li>)}</ol>

      <h3>Recommended Next Step</h3>
      {next ? (
        <div className="warning">
          <strong>{next.title}</strong>
          <p>{next.description}</p>
          <Link className={next.required ? 'button secondary' : 'button'} href={next.href}>Start next step</Link>
        </div>
      ) : (
        <div className="success">
          <strong>Recommended flow complete.</strong>
          <p>{requiredComplete ? 'Your required daily work is complete.' : 'Submit the worksheet to unlock the next day.'}</p>
        </div>
      )}
    </section>
  );
}
