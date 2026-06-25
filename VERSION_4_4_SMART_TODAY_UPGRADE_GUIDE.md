# Version 4.4 Upgrade Guide: Smart Today + Time Mode

## What this adds

The `/today` page is now smarter and more personal.

New features:

- Time Mode: 15, 30, 45, or 60 minutes
- Recommended next step
- Daily progress bar
- Suggested daily flow based on available time
- Daily Coach Summary after worksheet completion
- Study preference saving in Supabase

## Time modes

### 15 minutes — Short day
Required only:
- Worksheet/writing prompt

### 30 minutes — Normal day
Recommended:
- Verb Lab
- Worksheet/writing prompt

### 45 minutes — Strong day
Recommended:
- Verb Lab
- Worksheet/writing prompt
- Reading summary

### 60 minutes — Deep work day
Recommended:
- Verb Lab
- Worksheet/writing prompt
- Reading summary
- Speaking Lab

## Unlock rule

The worksheet/writing prompt is still required to unlock the next date.

## Upgrade steps

1. Download and unzip this package.
2. Upload/replace files in GitHub.
3. Commit changes.
4. Let Vercel redeploy.
5. Go to Supabase → SQL Editor.
6. Run the updated `supabase/schema.sql` file.
7. Test `/today`.

## Test flow

1. Open `/today`.
2. Change Time Mode to 15, 30, 45, and 60.
3. Confirm the recommended flow changes.
4. Complete the worksheet.
5. Return to `/today`.
6. Generate the Daily Coach Summary.
