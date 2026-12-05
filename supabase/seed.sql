-- =====================================================================
-- Sample (placeholder) data — run AFTER 0001_initial_schema.sql
-- Same illustrative products as Phase 1. NOT Nitu's real products.
-- Safe to re-run: existing rows (matched by slug) are left alone.
-- =====================================================================

insert into public.categories (name, slug, description, display_order) values
  ('Crochet Flowers',  'crochet-flowers',  'Everlasting blooms that never wilt.',      1),
  ('Plushies',         'plushies',         'Soft little friends, stitched by hand.',   2),
  ('Crochet Bags',     'crochet-bags',     'Totes, pouches and everyday bags.',        3),
  ('Keychains',        'keychains',        'Tiny charms for keys and bags.',           4),
  ('Accessories',      'accessories',      'Scrunchies, clips and small wearables.',   5),
  ('Custom Creations', 'custom-creations', 'Have an idea? Ask about a custom piece.',  6)
on conflict (slug) do nothing;

-- Products. created_at is staggered so "newest first" ordering is stable.
insert into public.products
  (name, slug, description, price_bdt, category_id, estimated_days, is_visible, is_featured, is_placeholder, created_at)
select p.name, p.slug, p.description, p.price_bdt, c.id, p.estimated_days, p.is_visible, p.is_featured, true,
       now() - make_interval(mins => p.age_minutes)
from (values
  ('Rose Bouquet (Sample)', 'rose-bouquet', 'A sample listing for a small bouquet of crochet roses. Replace this text with the real description: colours, size, yarn type and how it is wrapped.', 1200.00, 'crochet-flowers', 7, true, true, 11),
  ('Single Tulip Stem (Sample)', 'single-tulip-stem', 'A sample listing for a single crochet tulip on a wired stem. Placeholder text.', 350.00, 'crochet-flowers', 3, true, false, 10),
  ('Little Bear Plushie (Sample)', 'little-bear-plushie', 'A sample listing for a small amigurumi bear. Placeholder text: add the real height, yarn and safety notes for young children.', 1500.00, 'plushies', 10, true, true, 9),
  ('Bunny Plushie (Sample)', 'bunny-plushie', 'A sample listing for a soft crochet bunny. Placeholder text.', 1400.00, 'plushies', 9, true, false, 8),
  ('Market Tote Bag (Sample)', 'market-tote-bag', 'A sample listing for a sturdy crochet tote. Placeholder text: add real dimensions and care instructions.', 2200.00, 'crochet-bags', 14, true, true, 7),
  ('Mini Coin Pouch (Sample)', 'mini-coin-pouch', 'A sample listing for a small zip pouch. Placeholder text.', 450.00, 'crochet-bags', 4, true, false, 6),
  ('Heart Keychain (Sample)', 'heart-keychain', 'A sample listing for a little crochet heart charm. Placeholder text.', 250.00, 'keychains', 2, true, true, 5),
  ('Scalloped Scrunchie (Sample)', 'scalloped-scrunchie', 'A sample listing for a soft crochet hair scrunchie. Placeholder text.', 300.00, 'accessories', 2, true, false, 4),
  ('Custom Name Piece (Sample)', 'custom-name-piece', 'A sample listing for a personalised piece. Placeholder text: explain what can be customised and how pricing works.', 1800.00, 'custom-creations', 12, true, false, 3),
  -- Two HIDDEN products, used to prove hidden items never reach the public site:
  ('Draft Sunflower (Hidden sample)', 'draft-sunflower', 'Hidden sample. This should never appear on the public site.', 600.00, 'crochet-flowers', 5, false, false, 2),
  ('Hidden Featured Bag (Hidden sample)', 'hidden-featured-bag', 'Hidden AND featured. Must still never appear publicly.', 999.00, 'crochet-bags', 5, false, true, 1)
) as p(name, slug, description, price_bdt, category_slug, estimated_days, is_visible, is_featured, age_minutes)
join public.categories c on c.slug = p.category_slug
on conflict (slug) do nothing;

-- Images: built-in placeholder illustrations served from the website's
-- /public folder (storage_path is NULL because they're not in Storage).
insert into public.product_images (product_id, image_url, storage_path, alt_text, display_order)
select pr.id,
       '/placeholders/' || i.file,
       null,
       'Sample illustration for ' || pr.name || ' (placeholder, not a real product photo)',
       i.display_order
from (values
  ('rose-bouquet', 'flower-rose.svg', 0), ('rose-bouquet', 'flower-cream.svg', 1), ('rose-bouquet', 'flower-sage.svg', 2),
  ('single-tulip-stem', 'flower-sage.svg', 0), ('single-tulip-stem', 'flower-rose.svg', 1),
  ('little-bear-plushie', 'plush-cream.svg', 0), ('little-bear-plushie', 'plush-rose.svg', 1), ('little-bear-plushie', 'plush-sage.svg', 2),
  ('bunny-plushie', 'plush-rose.svg', 0), ('bunny-plushie', 'plush-cream.svg', 1),
  ('market-tote-bag', 'bag-sage.svg', 0), ('market-tote-bag', 'bag-cream.svg', 1), ('market-tote-bag', 'bag-rose.svg', 2),
  ('mini-coin-pouch', 'bag-rose.svg', 0), ('mini-coin-pouch', 'bag-sage.svg', 1),
  ('heart-keychain', 'keychain-rose.svg', 0), ('heart-keychain', 'keychain-sage.svg', 1), ('heart-keychain', 'keychain-cream.svg', 2),
  ('scalloped-scrunchie', 'accessory-sage.svg', 0), ('scalloped-scrunchie', 'accessory-rose.svg', 1),
  ('custom-name-piece', 'custom-cream.svg', 0), ('custom-name-piece', 'custom-rose.svg', 1),
  ('draft-sunflower', 'flower-cream.svg', 0),
  ('hidden-featured-bag', 'bag-cream.svg', 0)
) as i(product_slug, file, display_order)
join public.products pr on pr.slug = i.product_slug
-- only add images to products that don't have any yet (keeps re-runs safe)
where not exists (select 1 from public.product_images x where x.product_id = pr.id);
