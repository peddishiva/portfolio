import { portfolioData as fallbackData } from '../data/portfolioData';
import { PortfolioData } from '../types';
import { createClient } from './supabase/server';
import { applyPortfolioRowsToData } from './portfolioMapping';

/**
 * Server-side data fetcher for public portfolio.
 * Pulls live published records from Supabase tables and falls back to
 * default static portfolioData if Supabase is unavailable or table is empty.
 */
export async function getPortfolioData(): Promise<PortfolioData> {
  try {
    const supabase = await createClient();
    if (!supabase) {
      return fallbackData;
    }

    const timeoutPromise = new Promise<null>((resolve) =>
      setTimeout(() => resolve(null), 3000)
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
  } catch (error) {
    console.error('Error fetching dynamic portfolio data, using fallback:', error);
    return fallbackData;
  }
}
