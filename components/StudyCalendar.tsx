import Link from 'next/link';
import { getDateLabel } from '@/lib/progression';

export default function StudyCalendar({ calendar, firstIncomplete }: { calendar: any[]; firstIncomplete: string }) {
  return (
    <section className="card">
      <h2>Study Calendar</h2>
      <p className="small">
        The app unlocks one worksheet day at a time. Missed days stay available. The next day unlocks after you submit the worksheet.
      </p>

      <div className="calendar-grid">
        {calendar.map(day => (
          <div key={day.date} className={`calendar-day ${day.completed ? 'done' : ''} ${day.isCurrent ? 'current' : ''} ${!day.unlocked ? 'locked' : ''}`}>
            <div className="calendar-date">{getDateLabel(day.date)}</div>
            <div className="small">{day.date}</div>
            {day.completed && <span className="pill">Complete ✓</span>}
            {day.isCurrent && !day.completed && <span className="pill">Current</span>}
            {!day.unlocked && <span className="pill">Locked</span>}

            <div style={{ marginTop: 8 }}>
              {day.unlocked ? (
                <>
                  <Link className="button" href={`/worksheet?date=${day.date}`}>{day.completed ? 'Review' : 'Do worksheet'}</Link>
                  <Link className="button ghost" href={`/reading?date=${day.date}`}>Reading</Link>
                  <Link className="button ghost" href={`/haber?date=${day.date}`}>Haber</Link>
                  <Link className="button ghost" href={`/verbs?date=${day.date}`}>Verbs</Link>
                  <Link className="button ghost" href={`/speaking?date=${day.date}`}>Speaking</Link>
                </>
              ) : (
                <Link className="button ghost" href={`/worksheet?date=${firstIncomplete}`}>Finish current day</Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
