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
