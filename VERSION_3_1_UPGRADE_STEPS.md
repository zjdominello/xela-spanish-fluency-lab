# Version 3.1 Upgrade: Worksheet + Reading Mode

## What this adds

- Daily worksheet-style practice
- Writing prompt for feedback
- Reading prompt from Spanish literature or news-inspired source
- Summary submission with feedback
- New database tables for worksheets and readings

## Steps

1. Unzip the package.
2. Upload/replace all files in your GitHub repo.
3. Commit changes.
4. Let Vercel redeploy.
5. Go to Supabase → SQL Editor.
6. Open `supabase/schema.sql` from this package.
7. Copy the whole file and run it.
8. Test these pages:
   - `/worksheet`
   - `/reading`

## Important note about news

The app links to the original news source but does not reproduce the full article. It generates a level-appropriate original Spanish reading based on the topic/headline, which is safer and better for learning.
