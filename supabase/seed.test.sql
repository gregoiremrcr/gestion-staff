-- Seed réservé au projet Supabase de test : gestion-staff-test.
-- Ne pas exécuter contre la production.
create extension if not exists pgcrypto;

truncate table public.orders, public.products, public.categories, public.users restart identity cascade;

insert into public.users (name, email, password_hash, role, active)
values
  ('Test Admin', 'admin@test.gestion-staff.local', crypt('Admin123!', gen_salt('bf', 10)), 'ADMIN', true),
  ('Test Manager', 'manager@test.gestion-staff.local', crypt('Manager123!', gen_salt('bf', 10)), 'MANAGER', true),
  ('Test Staff', 'staff@test.gestion-staff.local', crypt('Staff123!', gen_salt('bf', 10)), 'STAFF', true);

insert into public.categories (name, description, display_order)
values
  ('Tests Burgers', 'Catégorie du jeu de données de test', 1),
  ('Tests Boissons', 'Catégorie du jeu de données de test', 2);

insert into public.products (name, description, price, category_id)
select 'Produit de test', 'Produit créé par seed.test.sql', 9.99, id
from public.categories
where name = 'Tests Burgers';
