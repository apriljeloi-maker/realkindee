-- Apply to the Supabase project after connecting. Auth users own their rows.
create table public.food_categories (
  slug text primary key,
  label text not null unique
);
insert into public.food_categories (slug, label) values
  ('produce', 'Vegetables & Fruits'), ('protein', 'Protein'),
  ('carbohydrate', 'Carbohydrates'), ('dairy', 'Dairy'), ('healthy-fat', 'Healthy Fats');

create table public.user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  birth_date date,
  sex_for_growth text check (sex_for_growth in ('female', 'male', 'unspecified')),
  height_cm numeric check (height_cm > 0),
  weight_kg numeric check (weight_kg > 0),
  activity text,
  health_goal text
);
create table public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  likes text[] not null default '{}',
  dislikes text[] not null default '{}',
  allergens text[] not null default '{}',
  other_allergies text[] not null default '{}'
);
create table public.food_inventory (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  category_slug text not null references public.food_categories(slug),
  name text not null check (length(trim(name)) > 0),
  brand text,
  image_path text check (image_path is null or split_part(image_path, '/', 1) = user_id::text),
  created_at timestamptz not null default now(),
  unique (id, user_id)
);
create table public.expiration_dates (
  food_id uuid primary key,
  user_id uuid not null default auth.uid(),
  expires_on date not null,
  foreign key (food_id, user_id) references public.food_inventory(id, user_id) on delete cascade
);
create table public.nutrition_info (
  food_id uuid primary key,
  user_id uuid not null default auth.uid(),
  calories numeric check (calories >= 0),
  serving_size text,
  foreign key (food_id, user_id) references public.food_inventory(id, user_id) on delete cascade
);
create table public.meal_recommendations (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  meal_date date not null,
  meal text not null check (meal in ('Breakfast', 'Lunch', 'Dinner')),
  recipe_id text not null,
  reason text not null,
  generated_at timestamptz not null default now(),
  primary key (user_id, meal_date, meal)
);
create index kindee_food_owner on public.food_inventory (user_id, category_slug);
create index kindee_expiry_owner on public.expiration_dates (user_id, expires_on);

alter table public.food_categories enable row level security;
create policy "read food categories" on public.food_categories for select to authenticated using (true);
do $$
declare tbl text;
begin
  foreach tbl in array array['user_profiles','user_preferences','food_inventory','expiration_dates','nutrition_info','meal_recommendations']
  loop
    execute format('alter table public.%I enable row level security', tbl);
    execute format('create policy "owner access" on public.%I for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', tbl);
  end loop;
end $$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('kindee-labels', 'kindee-labels', false, 12582912, array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']);
create policy "manage own label images" on storage.objects for all to authenticated
using (bucket_id = 'kindee-labels' and (storage.foldername(name))[1] = (select auth.uid())::text)
with check (bucket_id = 'kindee-labels' and (storage.foldername(name))[1] = (select auth.uid())::text);
