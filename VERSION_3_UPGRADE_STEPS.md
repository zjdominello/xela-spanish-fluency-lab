# Version 3 Coach Mode Upgrade Steps

1. Upload the contents of this folder to your existing GitHub repo, replacing old files. Do not upload the ZIP itself.
2. Commit message: `Upgrade to Coach Mode v3`.
3. Wait for Vercel to redeploy.
4. In Supabase, go to SQL Editor, copy all of `supabase/schema.sql`, paste it, and run it.
5. Open your live app and go to `/coach`.
6. Submit the test text:

Mario explicó la lección a mí. Mario lo me explicó. Si tuviera más tiempo, estudiaras español.
