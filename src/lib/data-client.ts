import { portfolioData as fallbackData } from '../data/portfolioData';
import { PortfolioData } from '../types';
import { createClient, getSupabaseEnv } from './supabase/client';
import { applyPortfolioRowsToData } from './portfolioMapping';

export async function getClientPortfolioData(): Promise<PortfolioData> {
  try {
    const { url, key } = getSupabaseEnv();
    if (!url || !key) {
      return fallbackData;
    }

    const supabase = createClient();
    if (!supabase) {
      return fallbackData;
    }

    const timeoutPromise = new Promise<null>((resolve) =>
      setTimeout(() => resolve(null), 2000)
    );

    const safeFetch = async (queryPromise: PromiseLike<any>) => {
      try {
        return await queryPromise;
      } catch {
        return null;
      }
    };

    const queryPromise = Promise.all([
      safeFetch(supabase.from('profiles').select('*').limit(1).maybeSingle()),
      safeFetch(supabase.from('education').select('*').eq('is_published', true).order('display_order', { ascending: true })),
      safeFetch(supabase.from('skills').select('*').eq('is_published', true).order('display_order', { ascending: true })),
      safeFetch(supabase.from('projects').select('*').eq('is_published', true).order('display_order', { ascending: true })),
      safeFetch(supabase.from('experience').select('*').eq('is_published', true).order('display_order', { ascending: true })),
      safeFetch(supabase.from('leadership').select('*').eq('is_published', true).order('display_order', { ascending: true })),
      safeFetch(supabase.from('certifications').select('*').eq('is_published', true).order('display_order', { ascending: true })),
      safeFetch(supabase.from('achievements').select('*').eq('is_published', true).order('display_order', { ascending: true })),
      safeFetch(supabase.from('languages').select('*').eq('is_published', true).order('display_order', { ascending: true })),
      safeFetch(supabase.from('status_items').select('*').eq('is_published', true).order('display_order', { ascending: true })),
      safeFetch(supabase.from('site_settings').select('*').eq('id', 'default').maybeSingle()),
    ]);

    const results = await Promise.race([queryPromise, timeoutPromise]);
    if (!results) {
      return fallbackData;
    }

    const [
      profileRes,
      educationRes,
      skillsRes,
      projectsRes,
      experienceRes,
      leadershipRes,
      certificationsRes,
      achievementsRes,
      languagesRes,
      statusRes,
      siteSettingsRes,
    ] = results;

    return applyPortfolioRowsToData(fallbackData, {
      profile: profileRes?.data ?? null,
      education: educationRes?.data ?? null,
      skills: skillsRes?.data ?? null,
      projects: projectsRes?.data ?? null,
      experience: experienceRes?.data ?? null,
      leadership: leadershipRes?.data ?? null,
      certifications: certificationsRes?.data ?? null,
      achievements: achievementsRes?.data ?? null,
      languages: languagesRes?.data ?? null,
      statusItems: statusRes?.data ?? null,
      siteSettings: siteSettingsRes?.data ?? null,
    });
  } catch (err) {
    console.error('Error fetching data from Supabase client:', err);
    return fallbackData;
  }
}
