# Version 4.1 Upgrade Guide: Calendar + One-Day Unlock

## What this adds

- Calendar page at `/calendar`
- Continue page at `/today`
- Missed days stay available
- Future days are locked until the current worksheet is submitted
- Completion is based on submitting the daily worksheet/writing prompt
- Reading and speaking remain available for unlocked/completed dates

## Why this matters

This keeps the app from moving ahead just because the calendar date changed. If you miss a day, the app keeps you on the missed worksheet until you finish it.

## Upgrade steps

1. Unzip this package.
2. Upload/replace all files in your GitHub repo.
3. Commit the changes.
4. Let Vercel redeploy.
5. Go to Supabase → SQL Editor.
6. Run the updated `supabase/schema.sql` file again.
7. Test:
   - `/calendar`
   - `/today`
   - `/worksheet?date=2026-06-23`
   - Try a future date and confirm it says locked.

## How it decides whether a day is complete

A day is complete when there is a row in:

`worksheet_submissions`

for that date.

So the daily worksheet/writing prompt is the required core assignment. Reading and speaking are powerful extras, but the worksheet is what unlocks the next day.
