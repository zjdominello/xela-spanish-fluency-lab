import { NextResponse } from 'next/server';
import { createRouteSupabase } from '@/lib/supabase-server';

export async function POST(request: Request) {
  try {
    const supabase = await createRouteSupabase();
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userId = sessionData.session.user.id;
    const body = await request.json();

    const allowedStrictness = ['gentle', 'balanced', 'strict'];
    const allowedReading = ['mixed', 'news', 'literature', 'guatemala', 'education'];

    const profile = {
      user_id: userId,
      target_dialect: body.target_dialect || 'Guatemala / Central America',
      include_vos: !!body.include_vos,
      feedback_strictness: allowedStrictness.includes(body.feedback_strictness) ? body.feedback_strictness : 'balanced',
      reading_preference: allowedReading.includes(body.reading_preference) ? body.reading_preference : 'mixed',
      preferred_topics: Array.isArray(body.preferred_topics) ? body.preferred_topics.slice(0, 10) : ['Guatemala','education','coffee','travel','leadership'],
      personal_context: body.personal_context || '',
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase.from('spanish_profiles').upsert(profile, { onConflict: 'user_id' }).select().single();
    if (error) throw error;

    await supabase.from('study_preferences').upsert({
      user_id: userId,
      include_vos: profile.include_vos,
      reading_preference: profile.reading_preference,
      feedback_strictness: profile.feedback_strictness,
      updated_at: new Date().toISOString()
    }, { onConflict: 'user_id' });

    return NextResponse.json({ profile: data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Unknown error' }, { status: 500 });
  }
}
