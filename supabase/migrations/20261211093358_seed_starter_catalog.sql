/*
# Seed starter catalog

1. What this does
- Inserts one starter product per category (Sofas, Beds, Dining, Wardrobes,
  Office, Tables, TV Stands) so the storefront shows a full range.
- Idempotent: rows use fixed ids; re-running updates nothing destructive.
2. Security
- No policy changes; products are publicly readable as before.
*/

insert into public.products (id, name, price, old_price, description, category, images, stock_quantity, featured)
values
  ('seed-sofa-1', 'Executive 3-Seater Sofa', 85000, 95000, 'A plush three-seater upholstered in durable premium fabric, built on a solid hardwood frame. Perfect for living rooms and executive lounge areas.', 'Sofas', '{}', 8, true),
  ('seed-bed-1', 'Queen 5x6 Bed with Headboard', 62000, null, 'Solid wood queen-size bed with a tall upholstered headboard and sturdy slat base. Mattress sold separately.', 'Beds', '{}', 6, true),
  ('seed-dining-1', '6-Seater Dining Table Set', 78000, 88000, 'Six-seater dining set with a tempered-glass top, cushioned chairs and a powder-coated steel frame.', 'Dining', '{}', 5, false),
  ('seed-wardrobe-1', '4-Door Wardrobe with Mirror', 58000, null, 'Spacious four-door wardrobe with a full-length mirror, hanging rail, shelves and a lockable drawer.', 'Wardrobes', '{}', 7, false),
  ('seed-office-1', 'Executive Office Desk', 45000, 52000, 'Large executive desk in a walnut finish with cable management, three drawers and a lockable pedestal.', 'Office', '{}', 10, true),
  ('seed-table-1', 'Coffee Table - Glass Top', 18500, null, 'Modern coffee table with a tempered glass top and a sturdy timber base. Easy to clean and built to last.', 'Tables', '{}', 12, false),
  ('seed-tv-1', 'TV Stand for up to 65 inch', 22000, 26000, 'Low-profile TV stand with open shelving, cable cutouts and a rich laminate finish. Fits screens up to 65 inches.', 'TV Stands', '{}', 9, false)
on conflict (id) do nothing;
