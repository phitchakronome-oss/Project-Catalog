-- Migration 002: Drop legacy username (auser) column from Account
-- Run this in Supabase SQL Editor after deploying the updated code.

alter table "Account" drop column if exists auser;
