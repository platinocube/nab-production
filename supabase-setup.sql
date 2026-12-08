-- Run this once in Supabase -> SQL Editor -> New Query

create table if not exists public.portfolio_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  title_ar text,
  client text not null default 'NAB Production',
  category text not null default 'video',
  platform text not null default 'other',
  source_url text not null,
  embed_url text not null,
  thumbnail_url text not null default '',
  aspect_ratio text not null default '16/9',
  description text not null default '',
  description_ar text,
  featured boolean not null default true,
  year text not null default '2026',
  tags text[] not null default '{}',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.portfolio_items enable row level security;

-- New projects don't expose tables to the API by default; RLS below still limits writes to the admin.
grant select on public.portfolio_items to anon, authenticated;
grant insert, update, delete on public.portfolio_items to authenticated;

drop policy if exists "Public can view portfolio items" on public.portfolio_items;
create policy "Public can view portfolio items"
  on public.portfolio_items
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated admin can insert portfolio items" on public.portfolio_items;
create policy "Authenticated admin can insert portfolio items"
  on public.portfolio_items
  for insert
  to authenticated
  with check ((auth.jwt() ->> 'email') = 'nizar.batayneh97@gmail.com');

drop policy if exists "Authenticated admin can update portfolio items" on public.portfolio_items;
create policy "Authenticated admin can update portfolio items"
  on public.portfolio_items
  for update
  to authenticated
  using ((auth.jwt() ->> 'email') = 'nizar.batayneh97@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'nizar.batayneh97@gmail.com');

drop policy if exists "Authenticated admin can delete portfolio items" on public.portfolio_items;
create policy "Authenticated admin can delete portfolio items"
  on public.portfolio_items
  for delete
  to authenticated
  using ((auth.jwt() ->> 'email') = 'nizar.batayneh97@gmail.com');

-- Public storage bucket for uploaded photos and videos
insert into storage.buckets (id, name, public)
values ('portfolio-media', 'portfolio-media', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can view portfolio media" on storage.objects;
create policy "Public can view portfolio media"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'portfolio-media');

drop policy if exists "Authenticated admin can upload portfolio media" on storage.objects;
create policy "Authenticated admin can upload portfolio media"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'portfolio-media' and (auth.jwt() ->> 'email') = 'nizar.batayneh97@gmail.com');

drop policy if exists "Authenticated admin can update portfolio media" on storage.objects;
create policy "Authenticated admin can update portfolio media"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'portfolio-media' and (auth.jwt() ->> 'email') = 'nizar.batayneh97@gmail.com');

drop policy if exists "Authenticated admin can delete portfolio media" on storage.objects;
create policy "Authenticated admin can delete portfolio media"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'portfolio-media' and (auth.jwt() ->> 'email') = 'nizar.batayneh97@gmail.com');
