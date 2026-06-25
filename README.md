# Xela Spanish Coach Mode v3

Version 3 upgrades the working hosted app into **Coach Mode**.

Features:
- Coach dashboard
- Daily coach check-in
- AI coach review
- Custom drills generated from your mistakes
- Speaking prompt after every submission
- Vocab recycling
- Mastery score updates
- Weekly AI coach review
- Priority skills dashboard

## Upgrade steps
1. Unzip this package.
2. Upload/replace the files in your GitHub repo.
3. Commit changes.
4. Let Vercel redeploy.
5. In Supabase SQL Editor, run `supabase/schema.sql` again. It uses `create table if not exists`, so it should preserve existing data.

## Test text
Mario explicó la lección a mí. Mario lo me explicó. Si tuviera más tiempo, estudiaras español.

Expected: Coach Mode should correct the text, create custom drills, log errors, add vocab, and update mastery scores.


# Version 3.1: Worksheet + Reading Mode

This upgrade adds the two pieces Zak prioritized:

## Daily Worksheet Mode
Route: `/worksheet`

Each day now includes a worksheet-style sequence:
- warm-up
- controlled practice
- translation into Spanish
- error correction
- 100–150 word writing prompt
- submit worksheet for AI feedback

The feedback saves to Supabase and updates:
- worksheet_submissions
- error_log
- skill_mastery

## Reading Mode
Route: `/reading`

Each day now includes a level-appropriate reading assignment:
- literature-inspired public-domain reading OR news-inspired reading from RSS headline/topic
- B1/B2 level Spanish
- vocabulary list
- comprehension questions
- summary prompt
- submit summary for feedback

Important: for news, the app does not copy full copyrighted articles. It uses RSS headline/topic metadata and links to the original source, then generates an original level-appropriate reading passage for practice.

## Upgrade instructions

1. Upload/replace the files in GitHub.
2. Commit changes.
3. Let Vercel redeploy.
4. In Supabase SQL Editor, run the updated `supabase/schema.sql` file again.
5. Test `/worksheet`.
6. Test `/reading`.

## New dependency
This version adds:

fast-xml-parser

Vercel will install it automatically during deployment.


# Version 4: Fluency Lab

This version pushes the app from practice tracker to fluency engine.

## New features

### Speaking Lab
Route: `/speaking`
- daily speaking warm-up
- 2-minute guided prompt
- 5-minute open prompt
- transcript/notes submission
- AI feedback on fluency, grammar, and natural spoken Spanish
- repeat-aloud drills

### Error Bank
Route: `/error-bank`
- turns repeated mistakes into targeted practice
- stores error pattern, corrected pattern, explanation, examples, and severity
- generates 10 new drills for a recurring error

### Weekly Assessment
Route: `/assessment`
- grammar check
- vocabulary check
- writing task
- speaking task
- AI scoring by skill
- mastery score updates

### Recovery Mode
Route: `/recovery`
- detects missed days based on last completed practice
- creates a no-guilt restart session
- prioritizes consistency over overloading

## Upgrade steps

1. Upload/replace files in GitHub.
2. Commit.
3. Wait for Vercel deploy.
4. In Supabase SQL Editor, run `supabase/schema.sql` again.
5. Test `/speaking`, `/error-bank`, `/assessment`, and `/recovery`.

## Important

This version builds on v3.1. It keeps worksheet and reading mode and adds speaking/adaptive accountability.


# Version 4.1: Calendar + One-Day Unlock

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


# Version 4.2: Verb Conjugation Lab

# Version 4.2 Upgrade Guide: Verb Conjugation Lab

## What this adds

New page:

`/verbs`

Daily Verb Lab includes:
- one anchor verb in one target tense
- rapid mixed conjugation retrieval
- sentence fill-ins
- tense transformation
- personal sentence production
- oral recall drill
- AI feedback
- verb error tracking
- tense/family mastery scores

## Why not just one verb per day?

Best practice is a short mixed routine:
1. one anchor verb to build a full pattern
2. rapid retrieval across different persons
3. sentence-level production
4. oral recall
5. adaptive review of weak tenses

That prevents memorizing charts without being able to use the forms in real speech.

## Upgrade steps

1. Unzip this package.
2. Upload/replace files in GitHub.
3. Commit.
4. Let Vercel redeploy.
5. In Supabase SQL Editor, run the updated `supabase/schema.sql` file.
6. Test `/verbs`.

## Recommended daily use

Do Verb Lab before the worksheet.

Time:
- 8–12 minutes
- 1 full conjugation
- 5 rapid forms
- 2 sentence items
- 2 personal sentences
- 1 oral drill


# Version 4.3: Daily Checklist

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


# Version 4.4: Smart Today + Time Mode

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


# Version 4.5: Spanish Profile + Vos Forms

# Version 4.5 Upgrade Guide: Spanish Profile + Vos Forms

## What this adds

New page:

`/profile`

The Spanish Profile lets you personalize the app around:

- target dialect
- whether to include vos forms
- feedback strictness
- reading preference
- preferred practice topics
- personal context for examples

## Why this matters

The app can now generate less generic practice.

Examples can lean toward:
- Guatemala
- Xela
- education leadership
- coffee
- travel
- relationships
- daily routines
- professional Spanish

## Vos mode

If you turn on vos mode, Verb Lab can include occasional vos practice.

Example:

- tú puedes
- vos podés

This is useful for Guatemala, but optional so it does not overload your main grammar practice.

## Feedback strictness

Options:
- Gentle
- Balanced
- Strict

Strict mode should correct more aggressively. Gentle mode should focus on fewer priorities.

## Reading preference

Options:
- Mixed
- News
- Literature
- Guatemala-focused
- Education/leadership

## Upgrade steps

1. Download and unzip this package.
2. Upload/replace files in GitHub.
3. Commit changes.
4. Let Vercel redeploy.
5. Go to Supabase → SQL Editor.
6. Run the updated `supabase/schema.sql` file.
7. Open `/profile`.
8. Save your preferences.
9. Test `/verbs`, `/reading`, `/worksheet`, and `/speaking`.

## Suggested first profile

- Target dialect: Guatemala / Central America
- Include vos: off at first, then turn on after a week
- Feedback strictness: balanced
- Reading preference: mixed or Guatemala-focused
- Topics: Guatemala, education, coffee, travel, leadership, daily routines


# Version 4.6: Haber Perfect Tense Lab

# Version 4.6 Upgrade Guide: Haber Perfect Tense Lab

## What this adds

New page:

`/haber`

This adds daily practice for the forms of **haber** used in perfect tenses.

## Why this is important

You are exactly right: if you memorize haber, you unlock a whole family of tenses.

Core pattern:

`haber + past participle`

Examples:

- he hablado = I have spoken
- había hablado = I had spoken
- habré hablado = I will have spoken
- habría hablado = I would have spoken
- haya hablado = that I have spoken
- hubiera hablado = that I had spoken / if I had spoken

## Daily Haber Lab includes

- full haber chart recall
- rapid haber + participle forms
- translation practice
- contrast practice
- personal sentence production
- oral recall
- AI feedback
- haber mastery tracking
- error bank integration

## The memory stack

- Present: he, has, ha, hemos, han
- Imperfect: había, habías, había, habíamos, habían
- Future: habré, habrás, habrá, habremos, habrán
- Conditional: habría, habrías, habría, habríamos, habrían
- Present subjunctive: haya, hayas, haya, hayamos, hayan
- Imperfect subjunctive: hubiera, hubieras, hubiera, hubiéramos, hubieran

## Daily flow

Recommended:

1. Haber Lab — 6–8 minutes
2. Verb Lab — 8–12 minutes
3. Worksheet — required

On short days, worksheet is still enough. But Haber Lab is designed as a tiny high-impact warm-up.

## Upgrade steps

1. Download and unzip this package.
2. Upload/replace files in GitHub.
3. Commit changes.
4. Let Vercel redeploy.
5. Go to Supabase → SQL Editor.
6. Run the updated `supabase/schema.sql` file.
7. Test:
   - `/haber`
   - `/today`
   - `/calendar`
