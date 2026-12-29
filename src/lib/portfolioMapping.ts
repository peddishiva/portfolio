import type { PortfolioData } from '../types';
import {
  normalizeProject,
  normalizeSkills,
  normalizeExperience,
  normalizeEducation,
  normalizeCertifications,
  normalizeLanguages,
  normalizeStatusBlocks,
} from './normalizers';

import { normalizeSiteSettings, safeAssetUrl } from './siteSettings';

export interface PortfolioRawRows {
  profile?: Record<string, any> | null;
  education?: Record<string, any>[] | null;
  skills?: Record<string, any>[] | null;
  projects?: Record<string, any>[] | null;
  experience?: Record<string, any>[] | null;
  leadership?: Record<string, any>[] | null;
  certifications?: Record<string, any>[] | null;
  achievements?: Record<string, any>[] | null;
  languages?: Record<string, any>[] | null;
  statusItems?: Record<string, any>[] | null;
  siteSettings?: Record<string, any> | null;
}

/** Allow only http:// and https:// URLs for external links rendered in href attributes. */
export function safeHttpUrl(raw: unknown, fallback = ''): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return fallback;
  } catch {
    return fallback;
  }
}

/**
 * Splits a profile name into first/last parts so saving "Shiva Peddi" in the admin
 * panel never renders a duplicated surname like "Shiva Peddi PEDDI".
 */
export function splitProfileName(
  rawName: unknown,
  fallbackFirst: string,
  fallbackSurname: string
): { name: string; surname: string; fullName: string; displayName: string; monogram: string } {
  const cleaned = typeof rawName === 'string' ? rawName.trim().replace(/\s+/g, ' ') : '';
  if (!cleaned) {
    return {
      name: fallbackFirst,
      surname: fallbackSurname,
      fullName: `${fallbackFirst} ${fallbackSurname}`.trim(),
      displayName: `${fallbackFirst} ${fallbackSurname ? `${fallbackSurname[0]}.` : ''}`.trim(),
      monogram: `${fallbackFirst[0] ?? 'S'}${fallbackSurname[0] ?? 'P'}`.toUpperCase(),
    };
  }

  const parts = cleaned.split(' ');
  if (parts.length >= 2) {
    const first = parts[0];
    const rest = parts.slice(1).join(' ');
    return {
      name: first,
      surname: rest,
      fullName: cleaned,
      displayName: `${first} ${rest[0]?.toUpperCase() ?? ''}.`.trim(),
      monogram: `${first[0] ?? ''}${rest[0] ?? ''}`.toUpperCase(),
    };
  }

  // Single word entered (e.g. "SHIVA"): keep existing surname only if it matches the default first name
  const keepSurname =
    cleaned.toUpperCase() === fallbackFirst.toUpperCase() ? fallbackSurname : '';
  const combined = keepSurname ? `${cleaned} ${keepSurname}` : cleaned;
  return {
    name: cleaned,
    surname: keepSurname,
    fullName: combined,
    displayName: keepSurname ? `${cleaned} ${keepSurname[0]}.` : cleaned,
    monogram: (keepSurname ? `${cleaned[0] ?? ''}${keepSurname[0] ?? ''}` : cleaned.slice(0, 2)).toUpperCase(),
  };
}

export function splitBioParagraphs(rawBio: unknown, fallbackParagraphs: string[]): string[] {
  if (typeof rawBio !== 'string' || !rawBio.trim()) return fallbackParagraphs;
  const paras = rawBio
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (paras.length > 0) return paras;
  return [rawBio.trim()];
}

/**
 * Pure mapper from Supabase table rows into the unified PortfolioData structure
 * consumed by the macOS-style desktop website and its windows.
 */
export function applyPortfolioRowsToData(
  fallbackData: PortfolioData,
  rows: PortfolioRawRows
): PortfolioData {
  const result: PortfolioData = JSON.parse(JSON.stringify(fallbackData));

  // 1. Profile -> About window, Mobile header, Dock social links, Email/Outlook target
  if (rows.profile) {
    const p = rows.profile;
    const nameParts = splitProfileName(p.name, result.personal.name, result.personal.surname);
    const email =
      typeof p.email === 'string' && p.email.trim() ? p.email.trim() : result.personal.email;
    const location =
      typeof p.location === 'string' && p.location.trim()
        ? p.location.trim()
        : result.personal.location;
    const github = safeHttpUrl(p.github_url, result.personal.github);
    const linkedin = safeHttpUrl(p.linkedin_url, result.personal.linkedin);
    const availability =
      typeof p.availability === 'string' && p.availability.trim()
        ? p.availability.trim()
        : result.personal.availability;
    const tagline =
      typeof p.headline === 'string' && p.headline.trim()
        ? p.headline.trim()
        : result.personal.tagline;
    const narrative =
      typeof p.bio === 'string' && p.bio.trim() ? p.bio.trim() : result.personal.narrative;

    const cityLabel = location.split(',')[0]?.trim().toUpperCase();
    const metaLocation = cityLabel
      ? `${cityLabel} · ${result.personal.gradYear}`
      : result.personal.metaLocation;

    result.personal = {
      ...result.personal,
      name: nameParts.name,
      surname: nameParts.surname,
      fullName: nameParts.fullName,
      displayName: nameParts.displayName,
      monogram: nameParts.monogram,
      metaLocation,
      email,
      location,
      github,
      linkedin,
      availability,
      tagline,
      narrative,
    };

    result.about = {
      ...result.about,
      location,
      bio: splitBioParagraphs(p.bio, result.about.bio),
    };

    result.contact = {
      ...result.contact,
      email,
      github,
      linkedin,
    };
  }

  // 2. Education -> Education window + About degree summary
  if (Array.isArray(rows.education) && rows.education.length > 0) {
    const normalizedEdu = normalizeEducation(rows.education);
    result.about.education = normalizedEdu;

    const primaryEdu =
      normalizedEdu.items?.find(
        (item) => item.degree?.includes('B.Tech') || item.degree?.includes('Bachelor')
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

  // 3. Status Items (kept synced for backward compatibility / optional notes)
  if (Array.isArray(rows.statusItems) && rows.statusItems.length > 0) {
    result.statusBlocks = normalizeStatusBlocks(rows.statusItems);
  }

  // 4. Skills -> Tech Stack desktop icon, Dock Py/Nl/Fs/n8n tiles, Tech Stack window
  if (Array.isArray(rows.skills) && rows.skills.length > 0) {
    result.toolkit.categories = normalizeSkills(rows.skills);
  }

  // 5. Projects -> Dock Projects window + first 2 pinned desktop project icons
  if (Array.isArray(rows.projects) && rows.projects.length > 0) {
    result.projects.items = rows.projects.map((proj, idx) => {
      const normalized = normalizeProject(proj, idx);
      return {
        ...normalized,
        githubUrl: safeHttpUrl(normalized.githubUrl, 'https://github.com/peddishiva'),
        liveUrl: normalized.liveUrl ? safeHttpUrl(normalized.liveUrl, '') || undefined : undefined,
        imageUrl: normalized.imageUrl ? safeAssetUrl(normalized.imageUrl, '') || undefined : undefined,
      };
    });
  }

  // 6. Experience -> INFOSYS AI icon + Dock Experience window
  if (Array.isArray(rows.experience) && rows.experience.length > 0) {
    result.experience.items = normalizeExperience(rows.experience);
  }

  // 7. Leadership -> GDGoC LEAD & KLH 24H HACK icons + Leadership & Hackathon window
  if (Array.isArray(rows.leadership) && rows.leadership.length > 0) {
    const primary = rows.leadership[0];
    if (primary) {
      const responsibilities =
        Array.isArray(primary.responsibilities) && primary.responsibilities.length > 0
          ? primary.responsibilities.map(String).filter(Boolean)
          : typeof primary.description === 'string' && primary.description.trim()
          ? [primary.description.trim()]
          : result.community.accomplishments;

      result.community = {
        ...result.community,
        leadTitle: primary.role || result.community.leadTitle,
        leadRole: primary.role || result.community.leadRole,
        organization: primary.organization || result.community.organization,
        period:
          typeof primary.period === 'string' && primary.period.trim()
            ? primary.period.trim()
            : result.community.period,
        accomplishments: responsibilities,
      };
    }

    // Optional second leadership entry maps cleanly into the Hackathon highlight card
    const secondary = rows.leadership.length > 1 ? rows.leadership[1] : null;
    if (secondary) {
      const secDesc =
        typeof secondary.description === 'string' && secondary.description.trim()
          ? secondary.description.trim()
          : Array.isArray(secondary.responsibilities) && secondary.responsibilities.length > 0
          ? secondary.responsibilities.map(String).filter(Boolean).join(' ')
          : result.community.hackathonHighlight.description;

      result.community.hackathonHighlight = {
        ...result.community.hackathonHighlight,
        title: secondary.role || result.community.hackathonHighlight.title,
        event: secondary.organization || result.community.hackathonHighlight.event,
        date:
          typeof secondary.period === 'string' && secondary.period.trim()
            ? secondary.period.trim()
            : result.community.hackathonHighlight.date,
        description: secDesc,
      };
    }
  }

  // 8. Certifications -> N CREDENTIALS icon + Credentials & Recognition window
  if (Array.isArray(rows.certifications) && rows.certifications.length > 0) {
    result.signals.credentials = normalizeCertifications(rows.certifications);
  }

  // 9. Achievements -> Featured Legend Tier banner inside Credentials & Recognition window
  if (Array.isArray(rows.achievements) && rows.achievements.length > 0) {
    const featured = rows.achievements[0];
    if (featured) {
      result.signals.legendTier = {
        ...result.signals.legendTier,
        title:
          typeof featured.title === 'string' && featured.title.trim()
            ? featured.title.trim()
            : result.signals.legendTier.title,
        issuer:
          typeof featured.organization === 'string' && featured.organization.trim()
            ? featured.organization.trim()
            : result.signals.legendTier.issuer,
        cohort:
          typeof featured.year === 'string' && featured.year.trim()
            ? featured.year.trim()
            : result.signals.legendTier.cohort,
        description:
          typeof featured.description === 'string' && featured.description.trim()
            ? featured.description.trim()
            : result.signals.legendTier.description,
      };
    }
  }

  // 10. Languages -> N LANGUAGES icon + Languages window
  if (Array.isArray(rows.languages) && rows.languages.length > 0) {
    result.signals.languages = normalizeLanguages(rows.languages);
  }

  // 11. Site settings -> wallpaper, resume PDF, accent color, icon/dock overrides, safe UI copy
  const settings = normalizeSiteSettings(rows.siteSettings ?? null);
  result.settings = settings;
  if (settings.uiCopy.aboutHeadline) {
    result.about.headline = settings.uiCopy.aboutHeadline;
  }
  if (settings.uiCopy.projectsHeadline) {
    result.projects.headline = settings.uiCopy.projectsHeadline;
  }
  if (settings.uiCopy.projectsSupportingText) {
    result.projects.supportingText = settings.uiCopy.projectsSupportingText;
  }
  if (settings.uiCopy.toolkitHeadline) {
    result.toolkit.headline = settings.uiCopy.toolkitHeadline;
  }
  if (settings.uiCopy.experienceHeadline) {
    result.experience.headline = settings.uiCopy.experienceHeadline;
  }
  if (settings.uiCopy.communityHeadline) {
    result.community.headline = settings.uiCopy.communityHeadline;
  }
  if (settings.uiCopy.credentialsHeadline) {
    result.signals.headline = settings.uiCopy.credentialsHeadline;
  }
  if (settings.uiCopy.primaryFocus && settings.uiCopy.primaryFocus.length > 0) {
    result.about.primaryFocus = settings.uiCopy.primaryFocus;
  }

  return result;
}
