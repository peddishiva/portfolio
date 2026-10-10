import { portfolioData as fallbackData } from '../data/portfolioData';
import { PortfolioData } from '../types';
import { createClient } from './supabase/server';
import {
  normalizeProject,
  normalizeSkills,
  normalizeExperience,
  normalizeEducation,
  normalizeCertifications,
  normalizeLanguages,
  normalizeStatusBlocks,
} from './normalizers';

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
        const res = await queryPromise;
        return res;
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
    ] = results;

    const result: PortfolioData = JSON.parse(JSON.stringify(fallbackData));

    // 1. Profile Mapping
    if (profileRes?.data) {
      const p = profileRes.data as any;
      result.personal = {
        ...result.personal,
        name: p.name || result.personal.name,
        email: p.email || result.personal.email,
        location: p.location || result.personal.location,
        github: p.github_url || result.personal.github,
        linkedin: p.linkedin_url || result.personal.linkedin,
        availability: p.availability || result.personal.availability,
        tagline: p.headline || result.personal.tagline,
        narrative: p.bio || result.personal.narrative,
      };

      result.contact = {
        ...result.contact,
        email: p.email || result.contact.email,
        github: p.github_url || result.contact.github,
        linkedin: p.linkedin_url || result.contact.linkedin,
      };
    }

    // 2. Education Mapping
    if (educationRes?.data && Array.isArray(educationRes.data) && educationRes.data.length > 0) {
      const normalizedEdu = normalizeEducation(educationRes.data);
      result.about.education = normalizedEdu;

      // Synchronize primary education record to personal summary (Hero & Footer)
      const primaryEdu =
        normalizedEdu.items?.find((item) =>
          item.degree?.includes('B.Tech') || item.degree?.includes('Bachelor')
        ) || normalizedEdu.items?.[0];

      if (primaryEdu) {
        if (primaryEdu.cgpa && primaryEdu.cgpa.trim()) {
          result.personal.cgpa = primaryEdu.cgpa.trim();
        }
        if (primaryEdu.degree && primaryEdu.degree.trim()) {
          result.personal.degree = primaryEdu.degree.trim();
        }
        if (primaryEdu.institution && primaryEdu.institution.trim()) {
          result.personal.college = primaryEdu.institution.trim();
        }
      }
    }

    // 3. Status Items Mapping
    if (statusRes?.data && Array.isArray(statusRes.data) && statusRes.data.length > 0) {
      result.statusBlocks = normalizeStatusBlocks(statusRes.data);
    }

    // 4. Skills Mapping (grouped by category)
    if (skillsRes?.data && Array.isArray(skillsRes.data) && skillsRes.data.length > 0) {
      result.toolkit.categories = normalizeSkills(skillsRes.data);
    }

    // 5. Projects Mapping (guarantees non-empty architectureTabs and safe arrays)
    if (projectsRes?.data && Array.isArray(projectsRes.data) && projectsRes.data.length > 0) {
      result.projects.items = projectsRes.data.map((proj: any, idx: number) =>
        normalizeProject(proj, idx)
      );
    }

    // 6. Experience Mapping
    if (experienceRes?.data && Array.isArray(experienceRes.data) && experienceRes.data.length > 0) {
      result.experience.items = normalizeExperience(experienceRes.data);
    }

    // 7. Leadership Mapping
    if (leadershipRes?.data && Array.isArray(leadershipRes.data) && leadershipRes.data.length > 0) {
      const first = leadershipRes.data[0];
      if (first) {
        result.community = {
          ...result.community,
          leadTitle: first.role || result.community.leadTitle,
          leadRole: first.role || result.community.leadRole,
          organization: first.organization || result.community.organization,
          accomplishments: Array.isArray(first.responsibilities) && first.responsibilities.length > 0
            ? first.responsibilities.map(String)
            : result.community.accomplishments,
        };
      }
    }

    // 8. Certifications Mapping
    if (certificationsRes?.data && Array.isArray(certificationsRes.data) && certificationsRes.data.length > 0) {
      result.signals.credentials = normalizeCertifications(certificationsRes.data);
    }

    // 9. Languages Mapping
    if (languagesRes?.data && Array.isArray(languagesRes.data) && languagesRes.data.length > 0) {
      result.signals.languages = normalizeLanguages(languagesRes.data);
    }

    return result;
  } catch (error) {
    console.error('Error fetching dynamic portfolio data, using fallback:', error);
    return fallbackData;
  }
}
