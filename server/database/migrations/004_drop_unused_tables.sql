-- Migration 004: Drop unused / redundant tables
-- Run this in Supabase SQL Editor.
--
-- 1. pre_projects: Legacy/standalone table (8 rows), zero references anywhere in the codebase.
-- 2. major_subject: Unused junction table (34 rows), zero references anywhere in the codebase.
-- 3. comment: Unused table (0 rows), no comment creation or display feature exists in the app.
-- 4. Favorite: Non-existent legacy table name (favorites use "favsheet").

drop table if exists public.pre_projects cascade;
drop table if exists public.major_subject cascade;
drop table if exists public."comment" cascade;
drop table if exists public."Favorite" cascade;
