import Link from 'next/link';
import SignOutButton from './SignOutButton';
export default function AppHeader(){return <header className="header"><div className="wrap"><div className="eyebrow">The Xela Spanish Manual</div><h1>Fluency Lab</h1><p className="subtitle">Speaking, worksheets, reading, adaptive drills, error bank, recovery mode, and weekly assessment.</p><div className="motto">Pase lo que pase, regresaré. · Hablaré español con fluidez.</div><nav className="nav"><Link href="/dashboard">Dashboard</Link>
          <Link href="/today">Smart Today</Link>
          <Link href="/calendar">Calendar</Link><Link href="/coach">Coach</Link>
          <Link href="/worksheet">Worksheet</Link>
          <Link href="/haber">Haber</Link>
          <Link href="/verbs">Verbs</Link>
          <Link href="/reading">Reading</Link>
          <Link href="/speaking">Speaking</Link>
          <Link href="/error-bank">Error Bank</Link>
          <Link href="/assessment">Assessment</Link>
          <Link href="/recovery">Recovery</Link><Link href="/practice">Practice</Link><Link href="/weekly-review">Weekly Review</Link><Link href="/vocab">Vocab</Link><Link href="/error-log">Error Log</Link><Link href="/progress">Progress</Link><Link href="/profile">Profile</Link>
          <Link href="/settings">Settings</Link><SignOutButton /></nav></div></header>}
