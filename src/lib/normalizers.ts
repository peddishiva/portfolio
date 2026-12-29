import { portfolioData as fallbackData } from '../data/portfolioData';
import {
  PortfolioData,
  ProjectItem,
  ProjectArchitectureTab,
  SkillCategory,
  ExperienceItem,
  AchievementItem,
  LanguageItem,
  StatusBlock,
  EducationEntry,
} from '../types';

/**
 * Normalizes a ProjectArchitectureTab with complete fallback defaults.
 */
export function normalizeArchitectureTab(
  tab: any,
  index = 0,
  defaultDescription = ''
): ProjectArchitectureTab {
  if (!tab || typeof tab !== 'object') {
    return {
      id: `tab-${index + 1}`,
      label: `TAB 0${index + 1}`,
      description: defaultDescription || 'Architecture details will be added soon.',
      steps: [],
    };
  }

  const id = typeof tab.id === 'string' && tab.id.trim() ? tab.id.trim() : `tab-${index + 1}`;
  const label = typeof tab.label === 'string' && tab.label.trim() ? tab.label.trim() : 'OVERVIEW';
  const description =
    typeof tab.description === 'string' && tab.description.trim()
      ? tab.description.trim()
      : defaultDescription || 'Architecture details will be added soon.';

  const steps = Array.isArray(tab.steps)
    ? tab.steps
        .filter((st: any) => st && typeof st === 'object')
        .map((st: any, sIdx: number) => ({
          step: typeof st.step === 'string' ? st.step : `0${sIdx + 1}`,
          title: typeof st.title === 'string' ? st.title : `Step 0${sIdx + 1}`,
          detail: typeof st.detail === 'string' ? st.detail : '',
          tag: typeof st.tag === 'string' ? st.tag : undefined,
        }))
    : [];

  const specDetails = Array.isArray(tab.specDetails)
    ? tab.specDetails
        .filter((sd: any) => sd && typeof sd === 'object' && sd.key)
        .map((sd: any) => ({
          key: String(sd.key),
          value: String(sd.value ?? ''),
        }))
    : undefined;

  let outputPreview: ProjectArchitectureTab['outputPreview'] = undefined;
  if (tab.outputPreview && typeof tab.outputPreview === 'object') {
    const previewType = ['metric', 'log', 'report', 'flow'].includes(tab.outputPreview.type)
      ? tab.outputPreview.type
      : 'flow';
    outputPreview = {
      type: previewType as 'metric' | 'log' | 'report' | 'flow',
      content: tab.outputPreview.content ?? '',
    };
  }

  return {
    id,
    label,
    description,
    steps,
    specDetails,
    outputPreview,
  };
}

/**
 * Normalizes a raw project record from Supabase into a strict frontend ProjectItem.
 * Guarantees that architectureTabs is NEVER empty and that all nested arrays are valid.
 */
export function normalizeProject(proj: any, index = 0): ProjectItem {
  if (!proj || typeof proj !== 'object') {
    return {
      id: `proj-${index + 1}`,
      number: String(index + 1).padStart(2, '0'),
      title: 'Untitled Project',
      category: 'Applied AI / Systems',
      description: 'Project details will be provided soon.',
      technologies: [],
      verifiedFacts: [],
      githubUrl: 'https://github.com/peddishiva',
      architectureTabs: [
        {
          id: 'overview',
          label: 'OVERVIEW',
          description: 'Project architecture details will be added soon.',
          steps: [],
        },
      ],
      visualFlow: [],
    };
  }

  const existingFallback = fallbackData.projects.items.find(
    (p) => p.title.toLowerCase() === String(proj.title ?? '').trim().toLowerCase()
  );

  const id = String(proj.id ?? `proj-${index + 1}`);
  const number = String(index + 1).padStart(2, '0');
  const title = typeof proj.title === 'string' && proj.title.trim() ? proj.title.trim() : 'Untitled Project';
  const category =
    typeof proj.category === 'string' && proj.category.trim()
      ? proj.category.trim()
      : existingFallback?.category ?? 'Applied AI / Systems';
  const description =
    typeof proj.description === 'string' && proj.description.trim()
      ? proj.description.trim()
      : typeof proj.short_description === 'string' && proj.short_description.trim()
      ? proj.short_description.trim()
      : existingFallback?.description ?? '';

  // Technologies
  let technologies: string[] = [];
  if (Array.isArray(proj.technologies)) {
    technologies = proj.technologies.map(String).filter(Boolean);
  } else if (existingFallback?.technologies) {
    technologies = [...existingFallback.technologies];
  }

  // Verified Facts / Key Highlights
  let verifiedFacts: string[] = [];
  if (Array.isArray(proj.facts)) {
    verifiedFacts = proj.facts.map(String).filter(Boolean);
  } else if (existingFallback?.verifiedFacts) {
    verifiedFacts = [...existingFallback.verifiedFacts];
  }

  // URLs
  const githubUrl =
    typeof proj.github_url === 'string' && proj.github_url.trim()
      ? proj.github_url.trim()
      : existingFallback?.githubUrl ?? 'https://github.com/peddishiva';

  const liveUrl =
    typeof proj.live_url === 'string' && proj.live_url.trim()
      ? proj.live_url.trim()
      : existingFallback?.liveUrl ?? undefined;

  const imageUrl =
    typeof proj.image_url === 'string' && proj.image_url.trim()
      ? proj.image_url.trim()
      : typeof proj.imageUrl === 'string' && proj.imageUrl.trim()
      ? proj.imageUrl.trim()
      : existingFallback?.imageUrl ?? undefined;

  // Visual Flow (metrics or visual_flow column in DB)
  let visualFlow: string[] = [];
  if (Array.isArray(proj.metrics) && proj.metrics.length > 0) {
    visualFlow = proj.metrics.map(String).filter(Boolean);
  } else if (Array.isArray(proj.visual_flow) && proj.visual_flow.length > 0) {
    visualFlow = proj.visual_flow.map(String).filter(Boolean);
  } else if (existingFallback?.visualFlow) {
    visualFlow = [...existingFallback.visualFlow];
  }

  // Architecture Tabs (CRITICAL CONTRACT: MUST ALWAYS BE NON-EMPTY)
  let architectureTabs: ProjectArchitectureTab[] = [];
  const rawArch = Array.isArray(proj.architecture)
    ? proj.architecture
    : Array.isArray(proj.architectureTabs)
    ? proj.architectureTabs
    : null;

  if (rawArch && rawArch.length > 0) {
    architectureTabs = rawArch.map((tab: any, tIdx: number) =>
      normalizeArchitectureTab(tab, tIdx, description)
    );
  } else if (existingFallback?.architectureTabs && existingFallback.architectureTabs.length > 0) {
    architectureTabs = existingFallback.architectureTabs.map((tab, tIdx) =>
      normalizeArchitectureTab(tab, tIdx, description)
    );
  }

  // Absolute safety fallback: if still empty, generate standard overview tab
  if (architectureTabs.length === 0) {
    architectureTabs = [
      {
        id: 'overview',
        label: 'OVERVIEW',
        description: description || 'Project architecture details will be added soon.',
        steps:
          visualFlow.length > 0
            ? visualFlow.map((step, sIdx) => ({
                step: `0${sIdx + 1}`,
                title: step,
                detail: `Pipeline processing stage: ${step}`,
                tag: 'PIPELINE',
              }))
            : [],
      },
    ];
  }

  return {
    id,
    number,
    title,
    category,
    description,
    technologies,
    verifiedFacts,
    githubUrl,
    liveUrl,
    imageUrl,
    architectureTabs,
    visualFlow,
  };
}

/**
 * Normalizes skills list grouped by category.
 */
export function normalizeSkills(skillsRows: any[]): SkillCategory[] {
  if (!Array.isArray(skillsRows) || skillsRows.length === 0) {
    return fallbackData.toolkit.categories;
  }

  const categoryMap = new Map<string, { name: string; highlight?: boolean; tag?: string }[]>();

  for (const row of skillsRows) {
    if (!row) continue;
    const cat = (typeof row.category === 'string' && row.category.trim()) || 'Core Technologies';
    if (!categoryMap.has(cat)) {
      categoryMap.set(cat, []);
    }
    categoryMap.get(cat)!.push({
      name: String(row.name || '').trim(),
      highlight: Boolean(row.is_primary),
      tag: row.description ? String(row.description).trim() : undefined,
    });
  }

  if (categoryMap.size === 0) {
    return fallbackData.toolkit.categories;
  }

  const categories: SkillCategory[] = [];
  let catIndex = 1;
  for (const [title, skillsList] of categoryMap.entries()) {
    categories.push({
      id: `cat-${catIndex}`,
      number: String(catIndex).padStart(2, '0'),
      title,
      skills: skillsList.filter((s) => s.name.length > 0),
    });
    catIndex++;
  }

  return categories;
}

/**
 * Normalizes experience records.
 */
export function normalizeExperience(experienceRows: any[]): ExperienceItem[] {
  if (!Array.isArray(experienceRows) || experienceRows.length === 0) {
    return fallbackData.experience.items;
  }

  return experienceRows.map((exp, idx): ExperienceItem => {
    let accomplishments: string[] = [];
    if (Array.isArray(exp.points)) {
      accomplishments = exp.points.map(String).filter(Boolean);
    } else if (typeof exp.description === 'string' && exp.description.trim()) {
      accomplishments = [exp.description.trim()];
    }

    let technicalScope: string[] = [];
    if (Array.isArray(exp.technical_focus)) {
      technicalScope = exp.technical_focus.map(String).filter(Boolean);
    }

    return {
      id: String(exp.id ?? `exp-${idx + 1}`),
      role: String(exp.role ?? 'Engineering Role'),
      organization: String(exp.organization ?? ''),
      subheading: exp.subheading ? String(exp.subheading) : undefined,
      period: String(exp.period ?? ''),
      accomplishments,
      technicalScope,
    };
  });
}

/**
 * Normalizes certifications / credentials list.
 */
export function normalizeCertifications(certRows: any[]): AchievementItem[] {
  if (!Array.isArray(certRows) || certRows.length === 0) {
    return fallbackData.signals.credentials;
  }

  return certRows.map((cert, idx): AchievementItem => ({
    id: String(cert.id ?? `cert-${idx + 1}`),
    number: String(idx + 1).padStart(2, '0'),
    title: String(cert.title ?? 'Credential'),
    organization: cert.organization ? String(cert.organization) : undefined,
    issuer: String(cert.issued_by || cert.organization || 'External Authority'),
    issuedBy: cert.issued_by ? String(cert.issued_by) : cert.organization ? String(cert.organization) : undefined,
    description: cert.description ? String(cert.description) : undefined,
    verifiedLabel: cert.verification_label ? String(cert.verification_label) : 'VERIFIED CREDENTIAL',
    featured: Boolean(cert.is_featured),
    category: cert.category ? String(cert.category) : undefined,
    year: cert.year ? String(cert.year) : undefined,
  }));
}

/**
 * Normalizes language proficiencies.
 */
export function normalizeLanguages(langRows: any[]): LanguageItem[] {
  if (!Array.isArray(langRows) || langRows.length === 0) {
    return fallbackData.signals.languages;
  }

  return langRows.map((lang): LanguageItem => ({
    name: String(lang.language || lang.name || 'Language'),
    proficiency: String(lang.proficiency || 'Proficient'),
    level: String(lang.level || lang.proficiency || 'Professional'),
  }));
}

/**
 * Normalizes status items into hero status blocks.
 */
export function normalizeStatusBlocks(statusRows: any[]): StatusBlock[] {
  if (!Array.isArray(statusRows) || statusRows.length === 0) {
    return fallbackData.statusBlocks;
  }

  return statusRows.map((item, idx): StatusBlock => ({
    number: String(idx + 1).padStart(2, '0'),
    category: String(item.label || item.category || `STATUS ${idx + 1}`),
    detail: String(item.value || item.detail || ''),
  }));
}

/**
 * Normalizes education records.
 */
export function normalizeEducation(educationRows: any[]) {
  const current = { ...fallbackData.about.education };

  const fallbackItems: EducationEntry[] = [
    {
      degree: fallbackData.about.education.degree,
      institution: fallbackData.about.education.institution,
      period: fallbackData.about.education.period,
      cgpa: fallbackData.about.education.cgpa,
      score: `CGPA: ${fallbackData.about.education.cgpa}`,
      display_order: 1,
      is_published: true,
    },
    {
      degree: fallbackData.about.education.intermediate.degree,
      institution: fallbackData.about.education.intermediate.institution,
      period: fallbackData.about.education.intermediate.period,
      score: fallbackData.about.education.intermediate.score,
      percentage: fallbackData.about.education.intermediate.score,
      display_order: 2,
      is_published: true,
    },
  ];

  if (!Array.isArray(educationRows) || educationRows.length === 0) {
    current.items = fallbackItems;
    return current;
  }

  // Filter only published records (exclude explicitly unpublished rows)
  const publishedRows = educationRows.filter(
    (e) => e && e.is_published !== false
  );

  if (publishedRows.length === 0) {
    current.items = fallbackItems;
    return current;
  }

  // Sort by display_order ascending, with fallback to start_year or index
  publishedRows.sort((a, b) => {
    const orderA = a.display_order !== undefined && a.display_order !== null ? Number(a.display_order) : 999;
    const orderB = b.display_order !== undefined && b.display_order !== null ? Number(b.display_order) : 999;
    return orderA - orderB;
  });

  const normalizedItems: EducationEntry[] = publishedRows.map((e, idx) => {
    const period =
      e.start_year && e.end_year
        ? `${e.start_year} – ${e.end_year}`
        : e.start_year
        ? `${e.start_year}`
        : '';
    const score = e.percentage || (e.cgpa ? `CGPA: ${e.cgpa}` : '') || '';
    return {
      id: e.id ? String(e.id) : `edu-${idx + 1}`,
      degree: String(e.degree || '').trim(),
      institution: String(e.institution || '').trim(),
      location: e.location ? String(e.location).trim() : undefined,
      period,
      start_year: e.start_year ? Number(e.start_year) : undefined,
      end_year: e.end_year ? Number(e.end_year) : undefined,
      cgpa: e.cgpa ? String(e.cgpa).trim() : undefined,
      percentage: e.percentage ? String(e.percentage).trim() : undefined,
      score: score ? String(score).trim() : undefined,
      description: e.description ? String(e.description).trim() : undefined,
      display_order: e.display_order !== undefined && e.display_order !== null ? Number(e.display_order) : idx + 1,
      is_published: e.is_published !== false,
    };
  });

  current.items = normalizedItems;

  // Backward compatibility: Populate primary btech and intermediate slots
  const btech =
    publishedRows.find((e) => e.degree?.includes('B.Tech') || e.degree?.includes('Bachelor')) ||
    publishedRows[0];
  const intermediate =
    publishedRows.find((e) => e.degree?.includes('Intermediate') || e.institution?.includes('Kakatiya')) ||
    (publishedRows.length > 1 ? publishedRows.find((e) => e !== btech) : undefined);

  if (btech) {
    current.degree = String(btech.degree || current.degree);
    current.institution = String(btech.institution || current.institution);
    if (btech.start_year && btech.end_year) {
      current.period = `${btech.start_year} – ${btech.end_year}`;
    }
    if (btech.cgpa) {
      current.cgpa = String(btech.cgpa);
    }
  }

  if (intermediate) {
    current.intermediate = {
      degree: String(intermediate.degree || current.intermediate.degree),
      institution: String(intermediate.institution || current.intermediate.institution),
      period:
        intermediate.start_year && intermediate.end_year
          ? `${intermediate.start_year} – ${intermediate.end_year}`
          : current.intermediate.period,
      score: String(intermediate.percentage || intermediate.cgpa || current.intermediate.score),
    };
  }

  return current;
}
