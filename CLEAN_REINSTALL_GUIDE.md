# Clean Reinstall Guide — Xela Spanish Fluency Lab v4.6

This package is GitHub-ready. The files inside this ZIP should sit directly at the root of your GitHub repo.

Your repo root should look like this:

app/
components/
lib/
supabase/
package.json
README.md
next.config.js
tsconfig.json

## Clean reinstall option

The current deployment errors came from files being uploaded into the wrong place, such as root-level `.tsx` files containing CSS or markdown.

To cleanly reinstall:

1. Open your GitHub repo.
2. Delete accidental root-level files like:
   - AppHeader.tsx
   - AssessmentForm.tsx
   - DailyChecklist.tsx
   - HaberLabForm.tsx
   - VerbLabForm.tsx
   - any other random `.tsx` file at the repo root

3. Replace/upload the folders and files from this ZIP:
   - app/
   - components/
   - lib/
   - supabase/
   - package.json
   - README.md
   - next.config.js
   - tsconfig.json

4. Commit:
   Clean reinstall v4.6 Haber Lab

5. Let Vercel redeploy.

6. In Supabase SQL Editor, run:
   supabase/schema.sql

## Easier option if GitHub is messy

Create a brand-new GitHub repo and upload the contents of this ZIP there.
Then in Vercel, create a new project from that new repo and copy the same environment variables from the old Vercel project.

That avoids old misplaced files completely.
