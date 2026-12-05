-- =====================================================================
-- Explicit table permissions (GRANTs) — run after 0001_initial_schema.sql
--
-- Why this exists: newer Supabase projects do NOT automatically let the
-- website's roles use tables created in the SQL Editor. Postgres then
-- answers "permission denied for table ...".
--
-- Two locks protect every table:
--   GRANT  = may this role use the table at all?      (this file)
--   RLS    = which ROWS may it see or change?           (0001, section 3)
-- Both must allow an action. Here we grant the minimum each role needs;
-- RLS still decides the rows (e.g. visitors only ever see visible products,
-- and only admins can write).
--
-- Safe to re-run.
-- =====================================================================

grant usage on schema public to anon, authenticated;

-- Visitors (anon): read the catalogue only.
grant select on public.categories, public.products, public.product_images to anon;

-- Logged-in users (authenticated): read + manage the catalogue.
-- RLS limits every write to admins.
grant select, insert, update, delete
  on public.categories, public.products, public.product_images
  to authenticated;

-- admins table: a logged-in user may read (RLS: only their own row).
-- No writes through the website — admins are added in the SQL Editor.
grant select on public.admins to authenticated;

-- enquiries: logged-in users may read/update/delete (RLS: admins only).
-- Visitors get NOTHING. Phase 4 adds a separate, validated way to submit.
grant select, update, delete on public.enquiries to authenticated;
