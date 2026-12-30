export interface ProjectArchitectureTab {
  id: string;
  label: string;
  description: string;
  steps?: {
    step: string;
    title: string;
    detail: string;
    tag?: string;
  }[];
  specDetails?: {
    key: string;
    value: string;
  }[];
  outputPreview?: {
    type: 'metric' | 'log' | 'report' | 'flow';
    content: string | Record<string, unknown> | string[];
  };
}

export interface ProjectItem {
  id: string;
  number: string;
  title: string;
  category: string;
  description: string;
  technologies: string[];
  verifiedFacts: string[];
  githubUrl: string;
  liveUrl?: string;
  imageUrl?: string;
  architectureTabs: ProjectArchitectureTab[];
  visualFlow: string[];
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  subheading?: string;
  period: string;
  accomplishments: string[];
  technicalScope: string[];
}

export interface SkillCategory {
  id: string;
  number: string;
  title: string;
  description?: string;
  isProjectLevel?: boolean;
  skills: {
    name: string;
    highlight?: boolean;
    tag?: string;
  }[];
}

export interface AchievementItem {
  id: string;
  number?: string;
  title: string;
  organization?: string;
  issuer: string;
  category?: string;
  year?: string;
  featuredLabel?: string;
  tier?: string;
  description?: string;
  issuedBy?: string;
  verifiedLabel?: string;
  badge?: string;
  source?: 'RESUME' | 'LINKEDIN';
  featured?: boolean;
  featuredBadge?: string;
}

export interface LanguageItem {
  name: string;
  proficiency: string;
  level: string;
}

export interface StatusBlock {
  number: string;
  category: string;
  detail: string;
}

export interface EducationEntry {
  id?: string;
  degree: string;
  institution: string;
  location?: string;
  period: string;
  start_year?: number;
  end_year?: number;
  cgpa?: string;
  percentage?: string;
  score?: string;
  description?: string;
  display_order?: number;
  is_published?: boolean;
}

export interface PortfolioData {
  personal: {
    name: string;
    fullName: string;
    surname: string;
    monogram: string;
    displayName: string;
    metaLocation: string;
    gradYear: string;
    location: string;
    phone: string;
    email: string;
    linkedin: string;
    github: string;
    degree: string;
    college: string;
    cgpa: string;
    tagline: string;
    narrative: string;
    engineeringFocus: string[];
    availability: string;
  };
  statusBlocks: StatusBlock[];
  about: {
    sectionLabel: string;
    headline: string;
    bio: string[];
    engineeringPerspective: string;
    education: {
      degree: string;
      institution: string;
      period: string;
      cgpa: string;
      intermediate: {
        degree: string;
        institution: string;
        period: string;
        score: string;
      };
      items?: EducationEntry[];
    };
    location: string;
    primaryFocus: string[];
  };
  toolkit: {
    sectionLabel: string;
    headline: string;
    categories: SkillCategory[];
  };
  projects: {
    sectionLabel: string;
    headline: string;
    supportingText: string;
    items: ProjectItem[];
  };
  experience: {
    sectionLabel: string;
    headline: string;
    items: ExperienceItem[];
  };
  community: {
    sectionLabel: string;
    headline: string;
    leadTitle: string;
    leadRole: string;
    organization: string;
    period: string;
    accomplishments: string[];
    scopeChips: string[];
    hackathonHighlight: {
      title: string;
      event: string;
      date: string;
      project: string;
      description: string;
      role: string;
    };
  };
  signals: {
    sectionLabel: string;
    headline: string;
    legendTier: {
      title: string;
      tier: string;
      cohort: string;
      issuer: string;
      description: string;
    };
    credentials: AchievementItem[];
    languages: LanguageItem[];
  };
  contact: {
    sectionLabel: string;
    headlinePart1: string;
    headlinePart2: string;
    headlinePart3: string;
    supportingText: string;
    email: string;
    linkedin: string;
    github: string;
  };
  settings?: SiteSettings;
}

export interface DesktopIconOverride {
  label?: string;
  subtitle?: string;
  hidden?: boolean;
  order?: number;
  imageUrl?: string;
  videoUrl?: string;
  isCustom?: boolean;
  targetType?: 'window' | 'external';
  windowKind?: string;
  refId?: string;
  href?: string;
  artwork?: string;
  shape?: 'square' | 'wide' | 'portrait';
  posX?: number;
  posY?: number;
  labelTone?: 'dark' | 'light';
}

export interface DockIconOverride {
  label?: string;
  badgeText?: string;
  imageUrl?: string;
  href?: string;
  hideOnMobile?: boolean;
}

export interface CustomDockItem {
  id: string;
  label: string;
  group: 'stack' | 'apps' | 'social';
  targetType: 'window' | 'external';
  windowKind?: string;
  refId?: string;
  href?: string;
  imageUrl?: string;
  badgeText?: string;
  hideOnMobile?: boolean;
}

export interface DockConfig {
  hiddenIds: string[];
  deletedIds?: string[];
  order: string[];
  overrides?: Record<string, DockIconOverride>;
  customItems?: CustomDockItem[];
}

export interface IconSizeSettings {
  homeIconSize: number;
  dockIconSize: number;
}

export interface SiteUiCopy {
  aboutHeadline?: string;
  projectsHeadline?: string;
  projectsSupportingText?: string;
  toolkitHeadline?: string;
  experienceHeadline?: string;
  communityHeadline?: string;
  credentialsHeadline?: string;
  primaryFocus?: string[];
  iconSizes?: IconSizeSettings;
  deletedDesktopIds?: string[];
}

export interface SiteSettings {
  wallpaperUrl: string;
  resumeUrl?: string;
  accentColor: string;
  iconOverrides: Record<string, DesktopIconOverride>;
  dockConfig: DockConfig;
  uiCopy: SiteUiCopy;
}
