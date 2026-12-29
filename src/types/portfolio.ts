import { Database } from './database';
export * from '../types';

export type ProfileRow = Database['public']['Tables']['profiles']['Row'];
export type EducationRow = Database['public']['Tables']['education']['Row'];
export type SkillRow = Database['public']['Tables']['skills']['Row'];
export type ProjectRow = Database['public']['Tables']['projects']['Row'];
export type ExperienceRow = Database['public']['Tables']['experience']['Row'];
export type LeadershipRow = Database['public']['Tables']['leadership']['Row'];
export type CertificationRow = Database['public']['Tables']['certifications']['Row'];
export type AchievementRow = Database['public']['Tables']['achievements']['Row'];
export type LanguageRow = Database['public']['Tables']['languages']['Row'];
export type StatusItemRow = Database['public']['Tables']['status_items']['Row'];
export type AdminUserRow = Database['public']['Tables']['admin_users']['Row'];
export type SiteSettingsRow = Database['public']['Tables']['site_settings']['Row'];

