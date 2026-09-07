-- ============================================================
-- SUPABASE POSTGRESQL SCHEMA & INITIAL MIGRATION
-- Project: Shiva Peddi Portfolio + Admin System
-- ============================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------
-- 1. admin_users
-- Authorized administrators table. A Supabase Auth user must have
-- their auth.users.id recorded here to access the admin dashboard.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------
-- 2. profiles
-- Primary profile information
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL DEFAULT 'Shiva Peddi',
  headline TEXT NOT NULL,
  bio TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT 'peddishiva63@gmail.com',
  location TEXT NOT NULL DEFAULT 'Hyderabad, Telangana, India',
  github_url TEXT NOT NULL DEFAULT 'https://github.com/peddishiva',
  linkedin_url TEXT NOT NULL DEFAULT 'https://www.linkedin.com/in/shivapeddi/',
  availability TEXT NOT NULL DEFAULT 'AVAILABLE FOR SDE / AI-ML / SOFTWARE ENG. ROLES',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------
-- 3. education
-- Academic history
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.education (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  degree TEXT NOT NULL,
  institution TEXT NOT NULL,
  location TEXT,
  start_year INTEGER NOT NULL,
  end_year INTEGER NOT NULL,
  cgpa TEXT,
  percentage TEXT,
  description TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------
-- 4. skills
-- Technical toolkit and categories
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_primary BOOLEAN NOT NULL DEFAULT false,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------
-- 5. projects
-- Featured and published projects
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  short_description TEXT,
  description TEXT NOT NULL,
  technologies TEXT[] NOT NULL DEFAULT '{}',
  github_url TEXT,
  live_url TEXT,
  facts JSONB DEFAULT '[]'::jsonb,
  metrics JSONB DEFAULT '[]'::jsonb,
  architecture JSONB DEFAULT '[]'::jsonb,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------
-- 6. experience
-- Work history & internships
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.experience (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role TEXT NOT NULL,
  organization TEXT NOT NULL,
  period TEXT NOT NULL,
  description TEXT,
  points JSONB DEFAULT '[]'::jsonb,
  technical_focus TEXT[] NOT NULL DEFAULT '{}',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------
-- 7. leadership
-- Leadership and community roles
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.leadership (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role TEXT NOT NULL,
  organization TEXT NOT NULL,
  description TEXT,
  responsibilities TEXT[] NOT NULL DEFAULT '{}',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------
-- 8. certifications
-- Verified certifications (No Drive/view URLs in accordance with policy)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.certifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  organization TEXT NOT NULL,
  description TEXT,
  issued_by TEXT,
  verification_label TEXT DEFAULT 'VERIFIED CREDENTIAL',
  year TEXT,
  category TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------
-- 9. achievements
-- Signals and competitive recognitions
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  organization TEXT NOT NULL,
  description TEXT,
  year TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------
-- 10. languages
-- Linguistic proficiencies
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.languages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  language TEXT NOT NULL,
  proficiency TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------
-- 11. status_items
-- Current focus blocks on hero/status strip
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.status_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  label TEXT NOT NULL,
  value TEXT NOT NULL,
  metadata TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- INDEXES FOR OPTIMAL QUERY PERFORMANCE
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_admin_users_user_id ON public.admin_users(user_id);
CREATE INDEX IF NOT EXISTS idx_education_published_order ON public.education(is_published, display_order);
CREATE INDEX IF NOT EXISTS idx_skills_published_order ON public.skills(is_published, category, display_order);
CREATE INDEX IF NOT EXISTS idx_projects_published_order ON public.projects(is_published, display_order);
CREATE INDEX IF NOT EXISTS idx_projects_slug ON public.projects(slug);
CREATE INDEX IF NOT EXISTS idx_experience_published_order ON public.experience(is_published, display_order);
CREATE INDEX IF NOT EXISTS idx_leadership_published_order ON public.leadership(is_published, display_order);
CREATE INDEX IF NOT EXISTS idx_certifications_published_order ON public.certifications(is_published, display_order);
CREATE INDEX IF NOT EXISTS idx_achievements_published_order ON public.achievements(is_published, display_order);
CREATE INDEX IF NOT EXISTS idx_languages_published_order ON public.languages(is_published, display_order);
CREATE INDEX IF NOT EXISTS idx_status_items_published_order ON public.status_items(is_published, display_order);

-- ============================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experience ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leadership ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.languages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.status_items ENABLE ROW LEVEL SECURITY;

-- Security helper function: is_admin()
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE admin_users.user_id = auth.uid()
  );
$$;

-- 1. admin_users policies
CREATE POLICY "Admin users can view admin status"
  ON public.admin_users FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

-- 2. profiles policies
CREATE POLICY "Public read profiles"
  ON public.profiles FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admin manage profiles"
  ON public.profiles FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 3. education policies
CREATE POLICY "Public read published education"
  ON public.education FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admin manage education"
  ON public.education FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 4. skills policies
CREATE POLICY "Public read published skills"
  ON public.skills FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admin manage skills"
  ON public.skills FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 5. projects policies
CREATE POLICY "Public read published projects"
  ON public.projects FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admin manage projects"
  ON public.projects FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 6. experience policies
CREATE POLICY "Public read published experience"
  ON public.experience FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admin manage experience"
  ON public.experience FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 7. leadership policies
CREATE POLICY "Public read published leadership"
  ON public.leadership FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admin manage leadership"
  ON public.leadership FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 8. certifications policies
CREATE POLICY "Public read published certifications"
  ON public.certifications FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admin manage certifications"
  ON public.certifications FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 9. achievements policies
CREATE POLICY "Public read published achievements"
  ON public.achievements FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admin manage achievements"
  ON public.achievements FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 10. languages policies
CREATE POLICY "Public read published languages"
  ON public.languages FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admin manage languages"
  ON public.languages FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 11. status_items policies
CREATE POLICY "Public read published status items"
  ON public.status_items FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admin manage status items"
  ON public.status_items FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================================
-- SEED DATA: Verified Information for Shiva Peddi
-- ============================================================

-- Profile
INSERT INTO public.profiles (
  id, name, headline, bio, email, location, github_url, linkedin_url, availability
) VALUES (
  'a0000000-0000-0000-0000-000000000001',
  'Shiva Peddi',
  'Computer Science undergraduate focused on applied AI/ML, NLP and full-stack development.',
  'I build practical AI systems and full-stack applications, from data pipelines and intelligent automation to production-oriented user interfaces.',
  'peddishiva63@gmail.com',
  'Hyderabad, Telangana, India',
  'https://github.com/peddishiva',
  'https://www.linkedin.com/in/shivapeddi/',
  'AVAILABLE FOR SDE / AI-ML / SOFTWARE ENG. ROLES'
) ON CONFLICT (id) DO NOTHING;

-- Education (Verified: Intermediate 2021-2023, B.Tech 2023-2027, CGPA 7.63 / 10)
INSERT INTO public.education (
  degree, institution, location, start_year, end_year, cgpa, percentage, description, display_order, is_published
) VALUES
(
  'B.Tech — Computer Science & Engineering (AI-ML)',
  'CMR Institute of Technology',
  'Hyderabad, Telangana',
  2023,
  2027,
  '7.63 / 10',
  NULL,
  'Specialization in Artificial Intelligence & Machine Learning. Hands-on focus in applied ML, deep learning, NLP, data structures, algorithms, and full-stack engineering.',
  1,
  true
),
(
  'Intermediate (MPC)',
  'Sri Kakatiya Junior College',
  'Nizamabad, Telangana',
  2021,
  2023,
  NULL,
  '80%',
  'Mathematics, Physics, Chemistry stream under Telangana State Board of Intermediate Education.',
  2,
  true
) ON CONFLICT DO NOTHING;

-- Status Items
INSERT INTO public.status_items (label, value, metadata, display_order, is_published) VALUES
('COMPUTER SCIENCE', 'CSE (AI-ML)', 'B.Tech 2023-2027', 1, true),
('AI / ML', 'NLP & INTELLIGENT SYSTEMS', 'Applied Models', 2, true),
('FULL-STACK', 'WEB & API DEVELOPMENT', 'Next.js & FastAPI', 3, true),
('AUTOMATION', 'N8N & AI-ASSISTED WORKFLOWS', 'Pipelines', 4, true)
ON CONFLICT DO NOTHING;

-- Skills
INSERT INTO public.skills (category, name, description, display_order, is_primary, is_published) VALUES
('Programming & Core', 'Python', 'Primary', 1, true, true),
('Programming & Core', 'C', NULL, 2, false, true),
('Programming & Core', 'JavaScript', 'Web', 3, true, true),
('Programming & Core', 'Data Structures & Algorithms', 'Core', 4, true, true),

('AI / ML & NLP', 'Machine Learning', 'Core', 5, true, true),
('AI / ML & NLP', 'NLP', 'Focus', 6, true, true),
('AI / ML & NLP', 'NLTK', NULL, 7, false, true),
('AI / ML & NLP', 'spaCy', 'Library', 8, true, true),
('AI / ML & NLP', 'Pandas', 'Data', 9, false, true),
('AI / ML & NLP', 'NumPy', 'Data', 10, false, true),

('Full-Stack & Web', 'React.js', 'Frontend', 11, true, true),
('Full-Stack & Web', 'HTML', NULL, 12, false, true),
('Full-Stack & Web', 'CSS', NULL, 13, false, true),
('Full-Stack & Web', 'Django', 'Backend', 14, true, true),
('Full-Stack & Web', 'Next.js', 'SSR', 15, true, true),
('Full-Stack & Web', 'FastAPI', 'APIs', 16, true, true),

('Tools & Automation', 'Git', NULL, 17, false, true),
('Tools & Automation', 'GitHub', 'VCS', 18, true, true),
('Tools & Automation', 'N8N Automation', 'Workflows', 19, true, true),
('Tools & Automation', 'Tableau', 'BI', 20, false, true),
('Tools & Automation', 'Claude', 'AI Assistant', 21, false, true),
('Tools & Automation', 'ChatGPT', 'AI Assistant', 22, false, true),
('Tools & Automation', 'AI-assisted Development Workflows', 'Productivity', 23, true, true),

('Applied AI Systems', 'Whisper', 'Speech', 24, true, true),
('Applied AI Systems', 'Speaker Diarization', 'Audio', 25, true, true),
('Applied AI Systems', 'FAISS', 'Vector DB', 26, true, true),
('Applied AI Systems', 'LangChain', 'RAG', 27, true, true),
('Applied AI Systems', 'Gemini', 'LLM', 28, true, true),
('Applied AI Systems', 'SQLite', 'Database', 29, false, true),
('Applied AI Systems', 'Eel', 'Desktop GUI', 30, false, true)
ON CONFLICT DO NOTHING;

-- Projects (Verified: AI Call Auditor, AI Career Advisor, JARVIS, Financial Fraud Detector)
INSERT INTO public.projects (
  title, slug, category, short_description, description, technologies, github_url, live_url, facts, metrics, display_order, is_featured, is_published
) VALUES
(
  'AI Call Auditor',
  'ai-call-auditor',
  'Applied AI & Speech Intelligence',
  'Automated end-to-end customer call analysis with Whisper speech recognition, PyAnnote speaker diarization, and LLM scoring.',
  'End-to-end automated speech-to-text audit system built for customer support operations. Ingests stereo/mono call recordings, isolates agent and caller speech channels using diarization, and generates structured compliance and QA reports.',
  ARRAY['Python', 'Whisper', 'PyAnnote Audio', 'Gemini API', 'FastAPI', 'FFmpeg'],
  'https://github.com/peddishiva/AI-Call-Auditor',
  NULL,
  '["Separates speaker audio channels using PyAnnote diarization", "Transcribes multi-speaker conversations with Whisper", "Evaluates sentiment, compliance checklists, and tone via LLM analysis"]'::jsonb,
  '["Audio Ingest -> Diarization", "Transcription via Whisper", "QA Compliance Scoring via Gemini"]'::jsonb,
  1,
  true,
  true
),
(
  'AI Career Advisor',
  'ai-career-advisor',
  'NLP & Retrieval Augmented Generation',
  'Career mentoring engine matching resumes against target job specs using FAISS vector similarity and automated gap analysis.',
  'Intelligent career roadmapping and resume evaluation platform. Analyzes candidate profiles against target roles, identifies missing technical proficiencies, and suggests prioritized project recommendations.',
  ARRAY['Python', 'LangChain', 'FAISS', 'Gemini', 'FastAPI', 'Tailwind CSS'],
  'https://github.com/peddishiva/Ai-Career-Advisor',
  NULL,
  '["Parses PDF resumes into structured skill and achievement vectors", "Matches skills against real job descriptions using FAISS indexing", "Generates targeted learning paths and resume improvement points"]'::jsonb,
  '["Resume Parsing -> Vector Embeddings", "FAISS Similarity Search", "Skill Gap & Career Roadmap Generation"]'::jsonb,
  2,
  true,
  true
),
(
  'JARVIS',
  'jarvis',
  'Voice AI & Desktop Automation',
  'Offline-capable Python desktop assistant with voice control, natural language commands, and OS-level application scripting.',
  'Desktop assistant integrating speech recognition and system automation for hands-free computing. Executes system diagnostics, application launches, and contextual tasks through custom voice commands.',
  ARRAY['Python', 'SpeechRecognition', 'pyttsx3', 'Eel', 'HTML/CSS/JS'],
  'https://github.com/peddishiva/JARVIS',
  NULL,
  '["Handles local speech-to-text processing for hands-free computer control", "Executes system-level shell tasks and automation workflows", "Dual interface: voice-driven background service + Eel desktop UI"]'::jsonb,
  '["Voice Input Capture", "Intent Classification", "OS Task & Workflow Automation"]'::jsonb,
  3,
  true,
  true
),
(
  'Financial Fraud Detector',
  'financial-fraud-detector',
  'Machine Learning & Anomaly Detection',
  'High-precision financial transaction fraud detector utilizing Random Forest and XGBoost with SMOTE class rebalancing.',
  'Supervised learning pipeline trained on imbalanced financial transaction data to detect fraudulent transfers in real time while minimizing false rejections of legitimate transactions.',
  ARRAY['Python', 'Scikit-learn', 'XGBoost', 'SMOTE', 'Pandas', 'NumPy'],
  'https://github.com/peddishiva/Financial_Fraud_Detection',
  NULL,
  '["Addresses severe class imbalance using SMOTE oversampling", "Achieves high ROC-AUC on fraudulent transaction classification", "Optimized decision threshold to reduce false positive rejection rates"]'::jsonb,
  '["Transaction Data Pipeline", "SMOTE Balancing", "Ensemble Anomaly Classification"]'::jsonb,
  4,
  true,
  true
) ON CONFLICT (slug) DO NOTHING;

-- Experience
INSERT INTO public.experience (
  role, organization, period, description, points, technical_focus, display_order, is_published
) VALUES
(
  'AI Developer Intern',
  'Infosys Springboard',
  '2025',
  'Engineered applied AI solutions, participating in intensive enterprise AI development cohorts.',
  '["Developed AI-driven application modules incorporating natural language understanding", "Collaborated on data preparation, model evaluation, and deployment workflows", "Gained practical experience with enterprise software lifecycle and testing standards"]'::jsonb,
  ARRAY['Python', 'AI / ML', 'NLP', 'Software Engineering'],
  1,
  true
),
(
  'SDET Intern',
  'ECNODEV',
  '2025',
  'Authored automated test suites, functional tests, and API validation pipelines.',
  '["Built automated test scripts to validate API endpoints and system workflows", "Identified edge cases and regressions across core web application flows", "Implemented continuous integration validation checks to improve software reliability"]'::jsonb,
  ARRAY['Python', 'Automation Testing', 'API Testing', 'Quality Assurance'],
  2,
  true
),
(
  'Videography & Photography Lead',
  'Google Developer Groups on Campus',
  '2025–2026',
  'Led visual storytelling, event coverage, and creative technical media production for student developer communities.',
  '["Spearheaded digital content creation and live coverage for developer meetups and workshops", "Documented technical presentations, hackathons, and community initiatives", "Coordinated with organizing team to amplify student tech engagement across campuses"]'::jsonb,
  ARRAY['Creative Direction', 'Community Leadership', 'Media Production'],
  3,
  true
) ON CONFLICT DO NOTHING;

-- Leadership
INSERT INTO public.leadership (
  role, organization, description, responsibilities, display_order, is_published
) VALUES
(
  'Videography & Photography Lead',
  'Google Developer Groups on Campus',
  'Leading visual communication and community engagement for technical developer events.',
  ARRAY[
    'Directing media coverage for student developer workshops, hackathons, and technical speaker sessions',
    'Producing high-impact visual media documenting campus engineering initiatives',
    'Collaborating with student leads to facilitate inclusive, technology-focused learning communities'
  ],
  1,
  true
) ON CONFLICT DO NOTHING;

-- Certifications (Verified list with NO Drive links or view certificates)
INSERT INTO public.certifications (
  title, organization, description, issued_by, verification_label, year, category, display_order, is_featured, is_published
) VALUES
(
  'Google Cloud Arcade (Legend Tier · Cohort 2)',
  'Google Cloud Skills Boost',
  'Recognized as a Legend Player in Google Cloud Arcade 2025 Cohort 2 for hands-on mastery in cloud infrastructure, Kubernetes, IAM policies, and cloud solution deployment.',
  'Google Cloud Skills Boost',
  'VERIFIED CLOUD SKILLS',
  '2025',
  'Cloud Architecture',
  1,
  true,
  true
),
(
  'Oracle AI Certification',
  'Oracle',
  'Completed Oracle''s AI certification program demonstrating core competencies in machine learning and artificial intelligence principles.',
  'Oracle',
  'VERIFIED CREDENTIAL',
  '2024',
  'AI & Data Science',
  2,
  false,
  true
),
(
  'Google Associate Cloud Engineer',
  'Google Cloud',
  'Preparation and coursework completed for Google Cloud infrastructure, compute, networking, and security services.',
  'Google Cloud',
  'VERIFIED CREDENTIAL',
  '2024',
  'Cloud Engineering',
  3,
  false,
  true
),
(
  'Python for Data Science',
  'NPTEL / IIT',
  'Rigorous academic coursework covering data manipulation, numerical computing, algorithm design, and statistical data science.',
  'NPTEL / IIT',
  'VERIFIED CREDENTIAL',
  '2024',
  'Data Science',
  4,
  false,
  true
),
(
  'Natural Language Processing',
  'NPTEL / IIT',
  'Advanced academic curriculum in NLP, language models, tokenization, semantic analysis, and sequence-to-sequence algorithms.',
  'NPTEL / IIT',
  'VERIFIED CREDENTIAL',
  '2024',
  'NLP',
  5,
  false,
  true
),
(
  'AI Developer Intern Certification',
  'Infosys Springboard 6.0',
  'Completed structured internship curriculum and project deliverables in applied artificial intelligence.',
  'Infosys Springboard',
  'VERIFIED CREDENTIAL',
  '2025',
  'Applied AI',
  6,
  false,
  true
),
(
  'Agentforce Specialist',
  'Salesforce',
  'Specialist training in autonomous AI agents, enterprise workflow automation, and agentic process integration.',
  'Salesforce',
  'VERIFIED CREDENTIAL',
  '2024',
  'Autonomous Agents',
  7,
  false,
  true
),
(
  'Go for Gold',
  'Academic & Technical Achievement',
  'Technical distinction awarded for excellence in engineering and computer science practical problem solving.',
  'CMR Institute of Technology',
  'VERIFIED CREDENTIAL',
  '2024',
  'Academic',
  8,
  false,
  true
) ON CONFLICT DO NOTHING;

-- Achievements
INSERT INTO public.achievements (
  title, organization, description, year, display_order, is_published
) VALUES
(
  'Google Cloud Arcade Legend Player',
  'Google Cloud',
  'Recognized as Legend Tier in Google Cloud Arcade Cohort 2.',
  '2025',
  1,
  true
),
(
  'Hackathon Top Contender',
  'Smart India Hackathon Internal Round',
  'Architected prototype for speech analytics under real-time constraints.',
  '2024',
  2,
  true
) ON CONFLICT DO NOTHING;

-- Languages
INSERT INTO public.languages (language, proficiency, display_order, is_published) VALUES
('English', 'Professional Working Proficiency', 1, true),
('Telugu', 'Native / Bilingual Proficiency', 2, true),
('Hindi', 'Professional Working Proficiency', 3, true)
ON CONFLICT DO NOTHING;
