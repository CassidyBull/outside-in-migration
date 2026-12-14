# Project memory

## Product intent & audience

- Furniture e-commerce storefront (Lovable → Bolt/Vite-React migration), with a customer shop and an admin product editor.
- Catalog: ~50 products with photos embedded in product records; organized into seven categories: Sofas, Beds, Dining, Wardrobes, Office, Tables, TV Stands (Wardrobes and TV Stands exist but have no products yet).

## Brand personality & voice

- (none inferred yet)

## Visual design & UX direction

- Existing design is intentionally preserved through the migration — do not restyle without request.
- Product photos load directly from Supabase public bucket `product-images`; no image proxy.

## Decisions, constraints & rationale

- Lovable-only pieces removed: secret-key server client, hidden image-proxy route, Lovable custom sign-in, Lovable build config.
- App uses only `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (anon/publishable) — never the secret key client-side. No secret keys, tokens, or credentials belong in this file.
- Admin page uses standard email/password sign-in with the same admin-role check as before; keep auth requirements and secure-storage references only.
- Category remap already done on the database: Desks/Chairs/Cabinets → Office, Bedroom → Beds, Benches → Dining, etc.
- Old Lovable settings backed up at `.env.lovable-backup`.
- Correct database URL is `ubxepqzyggcsscnjnrgc.supabase.co` (workspace DB tools are bound to a different project; user's own project is authoritative).
- Build passes; all 13 tests pass.

## Open questions & assumptions

- BLOCKER: user's Supabase project is paused / over egress quota (`exceed_egress_quota`); only the owner can lift it in the Supabase dashboard (upgrade plan or remove spend cap).
- Pending once project reactivates: run prepared script to extract embedded product photos into the `product-images` bucket and repoint product records to those URLs; also confirm orders/admin tables exist on the correct database.
- Assumption: embedded photos in product records are intact and nothing is lost while the project is paused.