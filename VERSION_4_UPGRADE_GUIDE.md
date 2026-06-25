# Version 4 Upgrade Guide: Fluency Lab

## What this adds

- Speaking Lab
- Personal Error Bank
- Drill Generator
- Weekly Fluency Assessment
- Recovery Mode
- Better dashboard/nav for the full system

## Upgrade

1. Download and unzip the package.
2. Upload/replace all files in your GitHub repo.
3. Commit the changes.
4. Let Vercel redeploy.
5. Go to Supabase → SQL Editor.
6. Run the updated `supabase/schema.sql` file.
7. Test:
   - `/speaking`
   - `/error-bank`
   - `/assessment`
   - `/recovery`

## Recommended testing script

1. Go to `/speaking`.
2. Paste this as a transcript:
   `Yo quiero hablar español con más fluidez porque quiero volver a Guatemala. A veces lo me cuesta, pero sigo practicando.`
3. Submit.
4. Go to `/error-bank`.
5. Generate drills from any error that appears.
6. Go to `/assessment`.
7. Complete one or two items and submit.
8. Go to `/recovery` to confirm the page loads.

## How you can support making the app better

The app improves fastest if you collect:
- screenshots of confusing pages
- exact errors from Vercel or Supabase
- examples of your real Spanish writing
- feedback on whether a worksheet felt too easy, too hard, or useful
- your preferred daily study time and realistic available minutes
