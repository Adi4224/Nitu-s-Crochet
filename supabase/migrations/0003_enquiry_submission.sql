-- =====================================================================
-- Enquiry submission — run after 0001 and 0002.
--
-- Visitors still CANNOT insert into the enquiries table directly (no
-- INSERT permission, no INSERT policy). Instead there is exactly one
-- door: the function below. Because the rules live inside the database,
-- they apply even if someone skips the website and calls Supabase with
-- the public key:
--   • the product must exist and be VISIBLE
--   • the product name and price are copied from the database (the
--     customer can't send a fake price)
--   • all fields are length/format checked (table constraints from 0001)
--   • rate limits: max 3 enquiries per phone number per hour, and max 30
--     enquiries per 10 minutes for the whole shop (flood protection)
--
-- Safe to re-run.
-- =====================================================================

-- Speeds up the "recent enquiries" counts used by the rate limits.
create index if not exists enquiries_created_at_idx on public.enquiries (created_at desc);

create or replace function public.submit_enquiry(
  p_product_id    uuid,
  p_customer_name text,
  p_phone         text,
  p_email         text,
  p_message       text
)
returns uuid
language plpgsql
-- Runs with the function owner's rights, so it can insert even though
-- visitors can't. It only ever does the one safe thing written below.
security definer
set search_path = ''
as $$
declare
  v_product_name  text;
  v_product_price numeric(10, 2);
  v_phone_digits  text;
  v_id            uuid;
begin
  -- 1. The product must exist and be visible to the public.
  select p.name, p.price_bdt
    into v_product_name, v_product_price
    from public.products p
   where p.id = p_product_id and p.is_visible;

  if not found then
    raise exception 'product_unavailable' using errcode = 'P0001';
  end if;

  -- 2. Rate limits. Phone numbers are compared by digits only, so
  --    "+880 1712-345678" and "8801712345678" count as the same number.
  v_phone_digits := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');

  if (
    select count(*) from public.enquiries e
     where e.created_at > now() - interval '1 hour'
       and regexp_replace(e.phone, '[^0-9]', '', 'g') = v_phone_digits
  ) >= 3 then
    raise exception 'too_many_from_phone' using errcode = 'P0001';
  end if;

  if (
    select count(*) from public.enquiries e
     where e.created_at > now() - interval '10 minutes'
  ) >= 30 then
    raise exception 'too_many_overall' using errcode = 'P0001';
  end if;

  -- 3. Save it. The table's CHECK constraints validate name, phone,
  --    email and message lengths/formats. Status always starts as 'new'.
  insert into public.enquiries (
    product_id, product_name_snapshot, product_price_snapshot,
    customer_name, phone, email, message
  )
  values (
    p_product_id, v_product_name, v_product_price,
    btrim(p_customer_name),
    btrim(p_phone),
    nullif(lower(btrim(coalesce(p_email, ''))), ''),
    nullif(btrim(coalesce(p_message, '')), '')
  )
  returning id into v_id;

  return v_id;
end;
$$;

-- Only this exact function is callable by visitors; nothing else changes.
revoke all on function public.submit_enquiry(uuid, text, text, text, text) from public;
grant execute on function public.submit_enquiry(uuid, text, text, text, text) to anon, authenticated;
