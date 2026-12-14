# Project memory

## Product intent & audience

- Furniture e-commerce storefront (Lovable → Bolt/Vite-React migration), with a customer shop and an admin product editor.
- Catalog: ~50 products with photos; seven categories: Sofas, Beds, Dining, Wardrobes, Office, Tables, TV Stands (Wardrobes and TV Stands have no products yet).

## Brand personality & voice

- (none inferred yet)

## Visual design & UX direction

- Existing design intentionally preserved through the migration — do not restyle without request.
- Product images served from Cloudflare R2 public bucket, base URL in `VITE_R2_PUBLIC_URL` (e.g. `pub-86ee5ce0537a45afbcd3be229b414b7c.r2.dev`). Admin image fields are filename inputs (no direct R2 upload from browser); user uploads files to the bucket and pastes the filename.

## Decisions, constraints & rationale

- Images: Cloudflare R2 only. Store just the filename in `products.image_url`; display URL = `VITE_R2_PUBLIC_URL + '/' + filename`. Legacy `image_url` values starting with `http` display as-is. Supabase Storage is no longer used for images; its storage policies were removed from schema files. Supabase remains for products, orders, and auth only.
- App env uses `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, and `VITE_R2_PUBLIC_URL`. No secret keys, tokens, or credentials in this file; keep only auth requirements and secure-storage references.
- Admin uses standard email/password sign-in with admin-role check.
- Lovable-only pieces removed previously: secret-key server client, image-proxy route, Lovable sign-in, build config.
- Correct database URL is `ubxepqzyggcsscnjnrgc.supabase.co` (workspace DB tools bind to a different project; user's project is authoritative). Category remap done: Desks/Chairs/Cabinets → Office, Bedroom → Beds, Benches → Dining.
- Env file was found reverted to old Lovable values once — reset corrected DB URL + R2; backup at `.env.lovable-backup`. Watch for env drift.
- Build passes; all 13 tests pass (tests use plain paths, independent of image prefix).

## Open questions & assumptions

- BLOCKER: Supabase project paused / over egress quota (`exceed_egress_quota`); only the owner can lift it in the Supabase dashboard.
- Pending once reactivated: verify `products.image_url` column shape in live DB; confirm R2 bucket contains all existing product photos (older full-URL entries need migration/copy into R2); confirm orders/admin tables exist on the correct database.
- Assumption: embedded photos in product records are intact while paused; R2 bucket already has the user's uploaded images.