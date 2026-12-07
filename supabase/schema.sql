-- Supabase PostgreSQL Schema for Pakornkiat Vonma Portfolio
-- Run this first in Supabase Dashboard -> SQL Editor

CREATE TABLE IF NOT EXISTS public.profile (
  id INTEGER PRIMARY KEY DEFAULT 1,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.skill_groups (
  id TEXT PRIMARY KEY,
  icon TEXT NOT NULL DEFAULT 'ri-code-s-slash-line',
  title_th TEXT NOT NULL,
  title_en TEXT NOT NULL,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.projects (
  id TEXT PRIMARY KEY,
  group_type TEXT NOT NULL DEFAULT 'personal',
  kind TEXT NOT NULL DEFAULT 'Personal',
  is_spotlight BOOLEAN NOT NULL DEFAULT FALSE,
  icon TEXT NOT NULL DEFAULT 'ri-window-line',
  preview_type TEXT NOT NULL DEFAULT 'browser',
  preview_style TEXT NOT NULL DEFAULT 'sky',
  preview_headline TEXT NOT NULL DEFAULT '',
  preview_subline TEXT NOT NULL DEFAULT '',
  address_url TEXT NOT NULL DEFAULT '',
  category_th TEXT NOT NULL DEFAULT '',
  category_en TEXT NOT NULL DEFAULT '',
  title_th TEXT NOT NULL,
  title_en TEXT NOT NULL,
  desc_th TEXT NOT NULL DEFAULT '',
  desc_en TEXT NOT NULL DEFAULT '',
  tech JSONB NOT NULL DEFAULT '[]'::jsonb,
  features JSONB NOT NULL DEFAULT '{"th":[],"en":[]}'::jsonb,
  learnings JSONB NOT NULL DEFAULT '{"th":[],"en":[]}'::jsonb,
  links JSONB NOT NULL DEFAULT '{}'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.internships (
  id TEXT PRIMARY KEY,
  year_number INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'coming_soon',
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.internships ENABLE ROW LEVEL SECURITY;

-- Public read policies (portfolio visitors can read)
DROP POLICY IF EXISTS "Public read profile" ON public.profile;
CREATE POLICY "Public read profile" ON public.profile FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read skill_groups" ON public.skill_groups;
CREATE POLICY "Public read skill_groups" ON public.skill_groups FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read projects" ON public.projects;
CREATE POLICY "Public read projects" ON public.projects FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read internships" ON public.internships;
CREATE POLICY "Public read internships" ON public.internships FOR SELECT USING (true);

-- Authenticated write policies (only signed-in admin users can edit)
DROP POLICY IF EXISTS "Auth insert profile" ON public.profile;
CREATE POLICY "Auth insert profile" ON public.profile FOR INSERT WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Auth update profile" ON public.profile;
CREATE POLICY "Auth update profile" ON public.profile FOR UPDATE USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Auth delete profile" ON public.profile;
CREATE POLICY "Auth delete profile" ON public.profile FOR DELETE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Auth insert skill_groups" ON public.skill_groups;
CREATE POLICY "Auth insert skill_groups" ON public.skill_groups FOR INSERT WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Auth update skill_groups" ON public.skill_groups;
CREATE POLICY "Auth update skill_groups" ON public.skill_groups FOR UPDATE USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Auth delete skill_groups" ON public.skill_groups;
CREATE POLICY "Auth delete skill_groups" ON public.skill_groups FOR DELETE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Auth insert projects" ON public.projects;
CREATE POLICY "Auth insert projects" ON public.projects FOR INSERT WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Auth update projects" ON public.projects;
CREATE POLICY "Auth update projects" ON public.projects FOR UPDATE USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Auth delete projects" ON public.projects;
CREATE POLICY "Auth delete projects" ON public.projects FOR DELETE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Auth insert internships" ON public.internships;
CREATE POLICY "Auth insert internships" ON public.internships FOR INSERT WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Auth update internships" ON public.internships;
CREATE POLICY "Auth update internships" ON public.internships FOR UPDATE USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Auth delete internships" ON public.internships;
CREATE POLICY "Auth delete internships" ON public.internships FOR DELETE USING (auth.role() = 'authenticated');
