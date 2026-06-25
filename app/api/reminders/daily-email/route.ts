import { NextResponse } from 'next/server';
import { createAdminSupabase } from '@/lib/supabase-admin';
import { getBasePlanForDate, todayIso } from '@/lib/adaptive';
import { Resend } from 'resend';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const secret = url.searchParams.get('secret');
  if (secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const resendKey = process.env.RESEND_API_KEY;
  if (!resendKey) return NextResponse.json({ error: 'Missing RESEND_API_KEY' }, { status: 500 });

  const supabase = createAdminSupabase();
  const resend = new Resend(resendKey);
  const date = todayIso();
  const plan = getBasePlanForDate(date);

  const { data: settings } = await supabase.from('user_settings').select('*').eq('email_reminders', true);
  const results = [];

  for (const setting of settings || []) {
    const { data: userData } = await supabase.auth.admin.getUserById(setting.user_id);
    const email = userData.user?.email;
    if (!email) continue;

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const result = await resend.emails.send({
      from: process.env.REMINDER_FROM_EMAIL || 'Xela Spanish <onboarding@resend.dev>',
      to: email,
      subject: `Spanish practice: ${plan.theme}`,
      html: `<p><strong>Today's focus:</strong> ${plan.focus}</p><p><strong>Reading:</strong> ${plan.reading}</p><p><a href="${appUrl}/practice">Open today's practice</a></p><p><em>Pase lo que pase, regresaré.</em></p>`
    });
    results.push(result);
  }

  return NextResponse.json({ sent: results.length });
}
