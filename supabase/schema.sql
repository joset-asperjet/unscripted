-- ============================================================
-- UNSCRIPTED GUESTLIST — SUPABASE SCHEMA & STORAGE POLICIES
-- Ejecuta este script en el SQL Editor de tu proyecto Supabase
-- ============================================================

-- 1. Tabla principal de invitados
create table if not exists public.guests (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null default '',
  phone text not null,
  document_number text not null,
  join_list boolean not null default false,
  qr_code_value text not null unique,
  pass_image_url text,
  created_at timestamptz not null default now()
);

-- Índices para búsqueda rápida en el panel admin
create index if not exists idx_guests_document on public.guests (document_number);
create index if not exists idx_guests_created_at on public.guests (created_at desc);

-- 2. Habilitar Row Level Security (RLS)
alter table public.guests enable row level security;

-- Política: Cualquier usuario público (anon) puede registrarse (INSERT)
create policy "Permitir registro publico de guestlist"
  on public.guests
  for insert
  to anon, authenticated
  with check (true);

-- Política: Solo administradores autenticados pueden ver los registros (SELECT)
create policy "Solo admins pueden ver invitados"
  on public.guests
  for select
  to authenticated
  using (true);

-- Política: Solo administradores autenticados pueden eliminar registros (DELETE)
create policy "Solo admins pueden eliminar invitados"
  on public.guests
  for delete
  to authenticated
  using (true);

-- 3. Bucket de Storage para las imágenes de pases con QR
insert into storage.buckets (id, name, public)
values ('guest-passes', 'guest-passes', true)
on conflict (id) do nothing;

-- Política de Storage: Permitir subir pases desde el formulario público
create policy "Permitir subir pases QR"
  on storage.objects
  for insert
  to anon, authenticated
  with check (bucket_id = 'guest-passes');

-- Política de Storage: Permitir ver las imágenes de los pases
create policy "Permitir ver pases QR"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'guest-passes');
