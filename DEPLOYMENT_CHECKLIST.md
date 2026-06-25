# Deployment Checklist

## Accounts to create
- Vercel
- Supabase
- OpenAI API
- Optional: Resend for email reminders

## Supabase
- [ ] Create project
- [ ] Run `supabase/schema.sql`
- [ ] Copy project URL
- [ ] Copy anon key
- [ ] Copy service role key
- [ ] Add redirect URLs:
  - `http://localhost:3000/auth/callback`
  - `https://YOUR-DOMAIN.vercel.app/auth/callback`

## OpenAI
- [ ] Create API key
- [ ] Add it to `.env.local`
- [ ] Add it to Vercel environment variables

## Vercel
- [ ] Push code to GitHub
- [ ] Import repo
- [ ] Add env vars
- [ ] Deploy
- [ ] Test login
- [ ] Submit a practice item
- [ ] Check Supabase tables

## Optional reminders
- [ ] Create Resend key
- [ ] Verify sending domain or use test sender
- [ ] Add Vercel cron to call `/api/reminders/daily-email?secret=...`
