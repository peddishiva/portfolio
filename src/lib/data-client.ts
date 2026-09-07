import { portfolioData as fallbackData } from '../data/portfolioData';
import { PortfolioData } from '../types';
import { createClient, getSupabaseEnv } from './supabase/client';
import {
  normalizeProject,
  normalizeSkills,
  normalizeExperience,
  normalizeEducation,
  normalizeCertifications,
  normalizeLanguages,
  normalizeStatusBlocks,
} from './normalizers';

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

    if (educationRes?.data && Array.isArray(educationRes.data) && educationRes.data.length > 0) {
      result.about.education = normalizeEducation(educationRes.data);
    }

    if (statusRes?.data && Array.isArray(statusRes.data) && statusRes.data.length > 0) {
      result.statusBlocks = normalizeStatusBlocks(statusRes.data);
    }

    if (skillsRes?.data && Array.isArray(skillsRes.data) && skillsRes.data.length > 0) {
      result.toolkit.categories = normalizeSkills(skillsRes.data);
    }

    if (projectsRes?.data && Array.isArray(projectsRes.data) && projectsRes.data.length > 0) {
      result.projects.items = projectsRes.data.map((p: any, idx: number) =>
        normalizeProject(p, idx)
      );
    }

    if (experienceRes?.data && Array.isArray(experienceRes.data) && experienceRes.data.length > 0) {
      result.experience.items = normalizeExperience(experienceRes.data);
    }

    if (leadershipRes?.data && Array.isArray(leadershipRes.data) && leadershipRes.data.length > 0) {
      const lead = leadershipRes.data[0];
      if (lead) {
        result.community = {
          ...result.community,
          leadTitle: lead.role || result.community.leadTitle,
          leadRole: lead.role || result.community.leadRole,
          organization: lead.organization || result.community.organization,
          accomplishments: Array.isArray(lead.responsibilities) && lead.responsibilities.length > 0
            ? lead.responsibilities.map(String)
            : result.community.accomplishments,
        };
      }
    }

    if (certificationsRes?.data && Array.isArray(certificationsRes.data) && certificationsRes.data.length > 0) {
      result.signals.credentials = normalizeCertifications(certificationsRes.data);
    }

    if (languagesRes?.data && Array.isArray(languagesRes.data) && languagesRes.data.length > 0) {
      result.signals.languages = normalizeLanguages(languagesRes.data);
    }

    return result;
  } catch (err) {
    console.error('Error fetching data from Supabase client:', err);
    return fallbackData;
  }
}
