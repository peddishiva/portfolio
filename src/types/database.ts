export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      admin_users: {
        Row: {
          id: string;
          user_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          created_at?: string;
        };
      };
      profiles: {
        Row: {
          id: string;
          name: string;
          headline: string;
          bio: string;
          email: string;
          location: string;
          github_url: string;
          linkedin_url: string;
          availability: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name?: string;
          headline?: string;
          bio?: string;
          email?: string;
          location?: string;
          github_url?: string;
          linkedin_url?: string;
          availability?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          headline?: string;
          bio?: string;
          email?: string;
          location?: string;
          github_url?: string;
          linkedin_url?: string;
          availability?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      education: {
        Row: {
          id: string;
          degree: string;
          institution: string;
          location: string | null;
          start_year: number;
          end_year: number;
          cgpa: string | null;
          percentage: string | null;
          description: string | null;
          display_order: number;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          degree: string;
          institution: string;
          location?: string | null;
          start_year: number;
          end_year: number;
          cgpa?: string | null;
          percentage?: string | null;
          description?: string | null;
          display_order?: number;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          degree?: string;
          institution?: string;
          location?: string | null;
          start_year?: number;
          end_year?: number;
          cgpa?: string | null;
          percentage?: string | null;
          description?: string | null;
          display_order?: number;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      skills: {
        Row: {
          id: string;
          category: string;
          name: string;
          description: string | null;
          display_order: number;
          is_primary: boolean;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          category: string;
          name: string;
          description?: string | null;
          display_order?: number;
          is_primary?: boolean;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          category?: string;
          name?: string;
          description?: string | null;
          display_order?: number;
          is_primary?: boolean;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      projects: {
        Row: {
          id: string;
          title: string;
          slug: string;
          category: string;
          short_description: string | null;
          description: string;
          technologies: string[];
          github_url: string | null;
          live_url: string | null;
          image_url?: string | null;
          facts: Json;
          metrics: Json;
          architecture: Json;
          display_order: number;
          is_featured: boolean;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          slug: string;
          category: string;
          short_description?: string | null;
          description: string;
          technologies?: string[];
          github_url?: string | null;
          live_url?: string | null;
          image_url?: string | null;
          facts?: Json;
          metrics?: Json;
          architecture?: Json;
          display_order?: number;
          is_featured?: boolean;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          slug?: string;
          category?: string;
          short_description?: string | null;
          description?: string;
          technologies?: string[];
          github_url?: string | null;
          live_url?: string | null;
          image_url?: string | null;
          facts?: Json;
          metrics?: Json;
          architecture?: Json;
          display_order?: number;
          is_featured?: boolean;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      experience: {
        Row: {
          id: string;
          role: string;
          organization: string;
          period: string;
          description: string | null;
          points: Json;
          technical_focus: string[];
          display_order: number;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          role: string;
          organization: string;
          period: string;
          description?: string | null;
          points?: Json;
          technical_focus?: string[];
          display_order?: number;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          role?: string;
          organization?: string;
          period?: string;
          description?: string | null;
          points?: Json;
          technical_focus?: string[];
          display_order?: number;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      leadership: {
        Row: {
          id: string;
          role: string;
          organization: string;
          description: string | null;
          responsibilities: string[];
          display_order: number;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          role: string;
          organization: string;
          description?: string | null;
          responsibilities?: string[];
          display_order?: number;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          role?: string;
          organization?: string;
          description?: string | null;
          responsibilities?: string[];
          display_order?: number;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      certifications: {
        Row: {
          id: string;
          title: string;
          organization: string;
          description: string | null;
          issued_by: string | null;
          verification_label: string | null;
          year: string | null;
          category: string | null;
          display_order: number;
          is_featured: boolean;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          organization: string;
          description?: string | null;
          issued_by?: string | null;
          verification_label?: string | null;
          year?: string | null;
          category?: string | null;
          display_order?: number;
          is_featured?: boolean;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          organization?: string;
          description?: string | null;
          issued_by?: string | null;
          verification_label?: string | null;
          year?: string | null;
          category?: string | null;
          display_order?: number;
          is_featured?: boolean;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      achievements: {
        Row: {
          id: string;
          title: string;
          organization: string;
          description: string | null;
          year: string | null;
          display_order: number;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          organization: string;
          description?: string | null;
          year?: string | null;
          display_order?: number;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          organization?: string;
          description?: string | null;
          year?: string | null;
          display_order?: number;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      languages: {
        Row: {
          id: string;
          language: string;
          proficiency: string;
          display_order: number;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          language: string;
          proficiency: string;
          display_order?: number;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          language?: string;
          proficiency?: string;
          display_order?: number;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      status_items: {
        Row: {
          id: string;
          label: string;
          value: string;
          metadata: string | null;
          display_order: number;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          label: string;
          value: string;
          metadata?: string | null;
          display_order?: number;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          label?: string;
          value?: string;
          metadata?: string | null;
          display_order?: number;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      site_settings: {
        Row: {
          id: string;
          wallpaper_url: string | null;
          resume_url: string | null;
          accent_color: string | null;
          icon_overrides: Json;
          dock_config: Json;
          ui_copy: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          wallpaper_url?: string | null;
          resume_url?: string | null;
          accent_color?: string | null;
          icon_overrides?: Json;
          dock_config?: Json;
          ui_copy?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          wallpaper_url?: string | null;
          resume_url?: string | null;
          accent_color?: string | null;
          icon_overrides?: Json;
          dock_config?: Json;
          ui_copy?: Json;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}
