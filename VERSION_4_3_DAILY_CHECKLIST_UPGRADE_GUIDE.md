# Version 4.3 Upgrade Guide: Daily Checklist

## What this adds

The `/today` page is now the central daily hub.

It shows the full daily checklist in order:

1. Verb Lab
2. Worksheet + Writing
3. Reading + Summary
4. Speaking Lab
5. Complete Day

## Unlock rule

The worksheet/writing prompt is still the required core assignment.

A day unlocks when the worksheet has been submitted. The Complete Day button will not work until the worksheet is done.

## Optional work

Verb Lab, Reading, and Speaking are recommended but optional.

This keeps the system realistic:
- short day: worksheet only
- good day: verbs + worksheet
- strong day: verbs + worksheet + reading/speaking

## Upgrade steps

1. Download and unzip this package.
2. Upload/replace files in GitHub.
3. Commit changes.
4. Let Vercel redeploy.
5. Go to Supabase → SQL Editor.
6. Run the updated `supabase/schema.sql` file.
7. Test:
   - `/today`
   - `/verbs`
   - `/worksheet`
   - `/calendar`

## Test flow

1. Open `/today`.
2. Start Verb Lab.
3. Return to `/today`.
4. Start Worksheet.
5. Submit worksheet feedback.
6. Return to `/today`.
7. Click Complete Day.
8. Open `/calendar` and confirm the next date is unlocked.
