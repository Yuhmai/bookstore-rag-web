create extension if not exists pgcrypto;
create extension if not exists unaccent;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null default '',
  full_name text not null default '',
  phone text not null default '',
  address text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
grant select, insert, update on public.profiles to authenticated;

drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles
  for select to authenticated using (id = auth.uid());
drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own on public.profiles
  for insert to authenticated with check (id = auth.uid());
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles as existing_profile (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = case
          when existing_profile.full_name = '' then excluded.full_name
          else existing_profile.full_name
        end;
  return new;
end;
$$;

drop trigger if exists create_profile_after_signup on auth.users;
create trigger create_profile_after_signup
  after insert on auth.users
  for each row execute function public.create_profile_for_new_user();

create table if not exists public.user_roles (
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('admin')),
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);

alter table public.user_roles enable row level security;
revoke all on public.user_roles from anon, authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = auth.uid() and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'book-covers',
  'book-covers',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists book_covers_admin_select on storage.objects;
create policy book_covers_admin_select on storage.objects
  for select to authenticated
  using (bucket_id = 'book-covers' and public.is_admin());
drop policy if exists book_covers_admin_insert on storage.objects;
create policy book_covers_admin_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'book-covers' and public.is_admin());
drop policy if exists book_covers_admin_update on storage.objects;
create policy book_covers_admin_update on storage.objects
  for update to authenticated
  using (bucket_id = 'book-covers' and public.is_admin())
  with check (bucket_id = 'book-covers' and public.is_admin());
drop policy if exists book_covers_admin_delete on storage.objects;
create policy book_covers_admin_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'book-covers' and public.is_admin());

create or replace function public.book_series_key(p_title text)
returns text
language plpgsql
stable
set search_path = ''
as $$
declare
  v_title text := coalesce(p_title, '');
  v_original text;
  v_key text;
begin
  if pg_catalog.to_regprocedure('public.unaccent(text)') is not null then
    execute 'select public.unaccent($1)' into v_title using v_title;
  elsif pg_catalog.to_regprocedure('extensions.unaccent(text)') is not null then
    execute 'select extensions.unaccent($1)' into v_title using v_title;
  end if;
  v_title := lower(v_title);
  v_original := v_title;
  v_title := regexp_replace(
    v_title,
    '\s*([-–—:]\s*)?(\(\s*)?(tron\s+bo\s+)?boxset(\s+\d+\s+tap)?\s*\)?$',
    '',
    'i'
  );
  v_title := regexp_replace(v_title, '\s*([-–—]\s*)?tap\s+\d+\s*$', '', 'i');
  v_title := regexp_replace(v_title, '\s*[-–—:]\s*$', '', 'i');
  v_key := btrim(regexp_replace(v_title, '[^[:alnum:]]+', ' ', 'g'));
  if v_key = '' then
    v_key := btrim(regexp_replace(v_original, '[^[:alnum:]]+', ' ', 'g'));
  end if;
  if v_key = 'spy x family' then
    v_key := 'spy x family gia dinh diep vien';
  end if;
  return v_key;
end;
$$;

create or replace function public.book_series_title(p_title text)
returns text
language sql
stable
set search_path = ''
as $$
  select coalesce(
    nullif(btrim(regexp_replace(
      regexp_replace(
        regexp_replace(
          coalesce(p_title, ''),
          '\s*([-–—:]\s*)?(\(\s*)?(trọn\s+bộ\s+)?boxset(\s+\d+\s+tập)?\s*\)?$',
          '',
          'i'
        ),
        '\s*([-–—]\s*)?tập\s+\d+\s*$',
        '',
        'i'
      ),
      '\s*[-–—:]\s*$',
      '',
      'i'
    )), ''),
    btrim(coalesce(p_title, ''))
  );
$$;

create or replace function public.book_volume_key(p_title text)
returns text
language sql
immutable
set search_path = ''
as $$
  select coalesce(
    (pg_catalog.regexp_match(pg_catalog.lower(coalesce(p_title, '')), 'boxset\s*([0-9]+)'))[1],
    (pg_catalog.regexp_match(pg_catalog.lower(coalesce(p_title, '')), 'tập\s*([0-9]+)'))[1],
    (pg_catalog.regexp_match(pg_catalog.lower(coalesce(p_title, '')), 'vol\.?\s*([0-9]+)'))[1],
    'single'
  );
$$;

create table if not exists public.book_series (
  id text primary key,
  series_key text not null unique,
  title text not null,
  author text not null default '',
  publisher text not null default '',
  category text not null default 'manga',
  description text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.book_series
  add column if not exists series_key text,
  add column if not exists author text not null default '',
  add column if not exists publisher text not null default '',
  add column if not exists category text not null default 'manga',
  add column if not exists description text not null default '',
  add column if not exists updated_at timestamptz not null default now();

alter table public.book_series enable row level security;
revoke all on public.book_series from anon, authenticated;
grant select, insert, update on public.book_series to authenticated;
drop policy if exists book_series_admin_read on public.book_series;
create policy book_series_admin_read on public.book_series
  for select to authenticated using (public.is_admin());
drop policy if exists book_series_admin_insert on public.book_series;
create policy book_series_admin_insert on public.book_series
  for insert to authenticated with check (public.is_admin());
drop policy if exists book_series_admin_update on public.book_series;
create policy book_series_admin_update on public.book_series
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

create table if not exists public.homepage_banners (
  id text primary key,
  title text not null,
  description text not null default '',
  image_url text not null default '',
  artwork_type text not null default 'latest_volume',
  artwork_image_url text not null default '',
  text_effects_enabled boolean not null default true,
  button_text text not null default 'Xem chi tiết',
  destination_type text not null check (destination_type in ('series', 'book', 'url')),
  destination_id text not null default '',
  destination_url text not null default '',
  sort_order integer not null default 0 check (sort_order >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.homepage_banners
  add column if not exists artwork_type text not null default 'latest_volume';
alter table public.homepage_banners
  add column if not exists artwork_image_url text not null default '';
alter table public.homepage_banners
  add column if not exists text_effects_enabled boolean not null default true;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'homepage_banners_artwork_type_check'
      and conrelid = 'public.homepage_banners'::regclass
  ) then
    alter table public.homepage_banners
      add constraint homepage_banners_artwork_type_check
      check (artwork_type in ('latest_volume', 'image', 'hidden'));
  end if;
end;
$$;

alter table public.homepage_banners enable row level security;
revoke all on public.homepage_banners from anon, authenticated;
grant select on public.homepage_banners to anon, authenticated;
grant insert, update, delete on public.homepage_banners to authenticated;
drop policy if exists homepage_banners_read_active on public.homepage_banners;
create policy homepage_banners_read_active on public.homepage_banners
  for select to anon, authenticated using (is_active = true);
drop policy if exists homepage_banners_admin_read_all on public.homepage_banners;
create policy homepage_banners_admin_read_all on public.homepage_banners
  for select to authenticated using (public.is_admin());
drop policy if exists homepage_banners_admin_insert on public.homepage_banners;
create policy homepage_banners_admin_insert on public.homepage_banners
  for insert to authenticated with check (public.is_admin());
drop policy if exists homepage_banners_admin_update on public.homepage_banners;
create policy homepage_banners_admin_update on public.homepage_banners
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists homepage_banners_admin_delete on public.homepage_banners;
create policy homepage_banners_admin_delete on public.homepage_banners
  for delete to authenticated using (public.is_admin());

create index if not exists homepage_banners_active_order_idx
  on public.homepage_banners (is_active, sort_order, created_at);

create or replace function public.set_book_series_key()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.title := btrim(coalesce(new.title, ''));
  if lower(new.title) = 'spy x family' then
    new.title := 'Spy x Family - Gia Đình Điệp Viên';
  end if;
  new.series_key := public.book_series_key(new.title);
  if new.series_key = '' then
    raise exception 'Tên truyện không hợp lệ.';
  end if;
  return new;
end;
$$;

drop trigger if exists set_book_series_key_before_insert on public.book_series;
create trigger set_book_series_key_before_insert
  before insert on public.book_series
  for each row execute function public.set_book_series_key();
drop trigger if exists set_book_series_key_before_update on public.book_series;
create trigger set_book_series_key_before_update
  before update of title on public.book_series
  for each row execute function public.set_book_series_key();

create or replace function public.set_book_series_id()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_next_number bigint;
begin
  if new.id is null or btrim(new.id) = '' or new.id !~ '^book_[0-9]+$' then
    perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('create-book-series-id'));
    select coalesce(max((substring(id from '^book_([0-9]+)$'))::bigint), 0) + 1
      into v_next_number
      from public.book_series
      where id ~ '^book_[0-9]+$';
    new.id := 'book_' || case
      when v_next_number < 1000 then pg_catalog.lpad(v_next_number::text, 3, '0')
      else v_next_number::text
    end;
  end if;
  return new;
end;
$$;

drop trigger if exists set_book_series_id_before_insert on public.book_series;
create trigger set_book_series_id_before_insert
  before insert on public.book_series
  for each row execute function public.set_book_series_id();

create table if not exists public.book_catalog (
  id text primary key,
  legacy_id text not null default '',
  series_id text,
  title text not null,
  price bigint not null check (price > 0),
  in_stock boolean not null default true,
  author text not null default '',
  publisher text not null default '',
  category text not null default 'manga',
  edition text not null default 'regular',
  edition_details text not null default '',
  description text not null default '',
  image_url text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.book_catalog
  add column if not exists legacy_id text not null default '',
  add column if not exists author text not null default '',
  add column if not exists publisher text not null default '',
  add column if not exists category text not null default 'manga',
  add column if not exists edition text not null default 'regular',
  add column if not exists edition_details text not null default '',
  add column if not exists description text not null default '',
  add column if not exists image_url text not null default '',
  add column if not exists is_active boolean not null default true,
  add column if not exists updated_at timestamptz not null default now(),
  add column if not exists series_id text,
  add column if not exists created_at timestamptz;

create index if not exists book_catalog_legacy_id_idx
  on public.book_catalog (legacy_id)
  where legacy_id <> '';

update public.book_catalog
set created_at = coalesce(created_at, updated_at, now())
where created_at is null;

alter table public.book_catalog
  alter column created_at set default now(),
  alter column created_at set not null;

create or replace function public.attach_book_series()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_series_key text;
  v_series_id text;
  v_title_key text;
  v_next_volume_number bigint;
begin
  if auth.uid() is not null and not public.is_admin() then
    raise exception 'Bạn không có quyền thêm tập truyện.';
  end if;

  if lower(btrim(public.book_series_title(new.title))) = 'spy x family' then
    new.title := 'Spy x Family - Gia Đình Điệp Viên'
      || substring(new.title from char_length(public.book_series_title(new.title)) + 1);
  end if;
  v_series_key := public.book_series_key(new.title);
  if v_series_key = '' then
    raise exception 'Tên truyện không hợp lệ.';
  end if;

  if new.series_id is null then
    select id into v_series_id
      from public.book_series
      where series_key = v_series_key;
    if not found then
      insert into public.book_series (title, author, publisher, category, description)
      values (
        public.book_series_title(new.title),
        coalesce(new.author, ''),
        coalesce(new.publisher, ''),
        coalesce(new.category, 'manga'),
        coalesce(new.description, '')
      )
      on conflict (series_key) do nothing;
      select id into v_series_id
        from public.book_series
        where series_key = v_series_key;
    end if;
    new.series_id := v_series_id;
  else
    select series_key into v_series_key
      from public.book_series
      where id = new.series_id;
    if not found then
      raise exception 'Tập không khớp với truyện đã chọn.';
    end if;
    v_title_key := public.book_series_key(new.title);
    if v_title_key <> v_series_key
      and pg_catalog.left(v_title_key, pg_catalog.char_length(v_series_key) + 1) <> (v_series_key || ' ') then
      raise exception 'Tập không khớp với truyện đã chọn.';
    end if;
  end if;

  if tg_op = 'INSERT'
    and (
      new.id is null
      or btrim(new.id) = ''
      or pg_catalog.left(new.id, pg_catalog.char_length(new.series_id) + 1) <> (new.series_id || '_')
      or pg_catalog.substr(new.id, pg_catalog.char_length(new.series_id) + 2) !~ '^[0-9]+$'
    ) then
    perform pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtext('create-book-volume:' || new.series_id)
    );
    select coalesce(
      max((pg_catalog.substr(id, pg_catalog.char_length(new.series_id) + 2))::bigint),
      0
    ) + 1
      into v_next_volume_number
      from public.book_catalog
      where series_id = new.series_id
        and pg_catalog.left(id, pg_catalog.char_length(new.series_id) + 1) = (new.series_id || '_')
        and pg_catalog.substr(id, pg_catalog.char_length(new.series_id) + 2) ~ '^[0-9]+$';
    new.id := new.series_id || '_' || case
      when v_next_volume_number < 1000 then pg_catalog.lpad(v_next_volume_number::text, 3, '0')
      else v_next_volume_number::text
    end;
  end if;
  return new;
end;
$$;

drop trigger if exists attach_book_series_before_insert on public.book_catalog;
create trigger attach_book_series_before_insert
  before insert on public.book_catalog
  for each row execute function public.attach_book_series();
drop trigger if exists validate_book_series_before_update on public.book_catalog;
create trigger validate_book_series_before_update
  before update of title, series_id on public.book_catalog
  for each row execute function public.attach_book_series();

insert into public.book_series (id, title, author, publisher, category, description)
select
  'series_' || md5(series_key),
  series_title,
  author,
  publisher,
  category,
  description
from (
  select distinct on (series_key)
    series_key,
    public.book_series_title(title) as series_title,
    author,
    publisher,
    category,
    description
  from (
    select
      public.book_series_key(title) as series_key,
      title,
      author,
      publisher,
      category,
      description
    from public.book_catalog
  ) as existing_books
  order by series_key, title
) as existing_series
on conflict (series_key) do nothing;

update public.book_catalog as books
  set series_id = series.id
  from public.book_series as series
  where books.series_id is null
    and series.series_key = public.book_series_key(books.title);

alter table public.book_catalog alter column series_id set not null;
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'book_catalog_series_id_fkey'
      and conrelid = 'public.book_catalog'::regclass
  ) then
    alter table public.book_catalog
      add constraint book_catalog_series_id_fkey
      foreign key (series_id) references public.book_series (id) on delete cascade;
  end if;
end;
$$;

alter table public.book_catalog enable row level security;
revoke all on public.book_catalog from anon, authenticated;
grant select on public.book_catalog to anon, authenticated;
grant insert, update on public.book_catalog to authenticated;
drop policy if exists book_catalog_read_all on public.book_catalog;
drop policy if exists book_catalog_read_active on public.book_catalog;
create policy book_catalog_read_active on public.book_catalog
  for select to anon, authenticated using (is_active = true);
drop policy if exists book_catalog_admin_read_all on public.book_catalog;
create policy book_catalog_admin_read_all on public.book_catalog
  for select to authenticated using (public.is_admin());
drop policy if exists book_catalog_admin_insert on public.book_catalog;
create policy book_catalog_admin_insert on public.book_catalog
  for insert to authenticated with check (public.is_admin());
drop policy if exists book_catalog_admin_update on public.book_catalog;
create policy book_catalog_admin_update on public.book_catalog
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

insert into public.book_catalog (
  id, title, author, publisher, category, price, edition,
  edition_details, description, in_stock, is_active
)
select
  seed.id, seed.title, seed.author, seed.publisher, seed.category, seed.price, seed.edition,
  seed.edition_details, seed.description, seed.in_stock, seed.is_active
from (values
  ('book_01', 'Chú Thuật Hồi Chiến - Tập 20', 'Gege Akutami', 'NXB Kim Đồng', 'manga', 30000::bigint, 'regular', 'Bản Thường (Tặng kèm Bookmark)', 'Cuộc chiến sinh tử tại Căn cứ Sendai thuộc Tử Diệt Hồi Du bước vào cao trào.', true, true),
  ('book_02', 'Thám Tử Lừng Danh Conan - Tập 100', 'Gosho Aoyama', 'NXB Kim Đồng', 'detective', 25000::bigint, 'regular', 'Bản Thường', 'Conan cùng những người bạn tiếp tục đối mặt với các vụ án mới và vận dụng khả năng suy luận để tìm ra sự thật.', true, true),
  ('book_03', 'Về Chuyện Tôi Chuyển Sinh Thành Slime - Tập 5', 'Fuse', 'Skybooks', 'lightnovel', 115000::bigint, 'regular', 'Bản Thường', 'Trong lúc Rimuru vắng mặt, Tempest nhận tin một nhóm người có vũ trang đang tiến đến.', true, true),
  ('book_04', 'Dáng Hình Thanh Âm (Boxset 7 Tập)', 'Yoshitoki Oima', 'NXB Trẻ', 'boxset', 245000::bigint, 'boxset special', 'Hộp cứng + 7 Postcard + Sổ tay', 'Câu chuyện về sự chuộc lỗi, tình bạn và sự thấu cảm giữa Ishida và Nishimiya.', true, true),
  ('book_05', 'Spy x Family - Gia Đình Điệp Viên - Tập 12', 'Tatsuya Endo', 'NXB Kim Đồng', 'manga', 25000::bigint, 'regular', 'Bản Thường (Kèm Thẻ Anya)', 'Twilight lập một gia đình giả với nữ sát thủ và cô bé ngoại cảm Anya.', true, true)
) as seed(id, title, author, publisher, category, price, edition, edition_details, description, in_stock, is_active)
where not exists (
  select 1
  from public.book_catalog as existing_book
  where public.book_series_key(existing_book.title) = public.book_series_key(seed.title)
    and public.book_volume_key(existing_book.title) = public.book_volume_key(seed.title)
    and existing_book.edition = seed.edition
    and existing_book.edition_details = seed.edition_details
)
on conflict (id) do update
  set author = case when book_catalog.author = '' then excluded.author else book_catalog.author end,
      publisher = case when book_catalog.publisher = '' then excluded.publisher else book_catalog.publisher end,
      category = case when book_catalog.category = '' then excluded.category else book_catalog.category end,
      edition = case when book_catalog.edition = '' then excluded.edition else book_catalog.edition end,
      edition_details = case when book_catalog.edition_details = '' then excluded.edition_details else book_catalog.edition_details end,
      description = case when book_catalog.description = '' then excluded.description else book_catalog.description end,
      updated_at = now();

do $$
declare
  v_legacy_series_id text;
  v_canonical_series_id text;
begin
  update public.book_series
    set title = 'Spy x Family - Gia Đình Điệp Viên'
    where series_key = 'spy x family gia dinh diep vien'
      and lower(btrim(title)) = 'spy x family';

  select id
    into v_legacy_series_id
    from public.book_series
    where series_key = 'spy x family';
  select id
    into v_canonical_series_id
    from public.book_series
    where series_key = 'spy x family gia dinh diep vien';

  if v_legacy_series_id is not null then
    if v_canonical_series_id is null then
      update public.book_series
        set title = 'Spy x Family - Gia Đình Điệp Viên'
        where id = v_legacy_series_id;
      v_canonical_series_id := v_legacy_series_id;
    else
      update public.book_catalog as books
        set title = 'Spy x Family - Gia Đình Điệp Viên'
              || substring(
                books.title
                from char_length(public.book_series_title(books.title)) + 1
              ),
            series_id = v_canonical_series_id
        where books.series_id = v_legacy_series_id;
      delete from public.book_series where id = v_legacy_series_id;
    end if;
  end if;

  if v_canonical_series_id is not null then
    update public.book_catalog as books
      set title = 'Spy x Family - Gia Đình Điệp Viên'
            || substring(
              books.title
              from char_length(public.book_series_title(books.title)) + 1
            )
      where books.series_id = v_canonical_series_id
        and lower(btrim(public.book_series_title(books.title))) = 'spy x family';
  end if;
end;
$$;

insert into public.homepage_banners (
  id, title, description, button_text, destination_type, destination_id, sort_order, is_active
)
select
  'banner_' || series.id,
  series.title,
  '',
  'Xem chi tiết',
  'series',
  series.id,
  (row_number() over (order by series.title) - 1)::integer,
  true
from public.book_series as series
where exists (
  select 1
  from public.book_catalog as books
  where books.series_id = series.id and books.is_active = true
)
and not exists (
  select 1
  from public.homepage_banners as existing_banner
  where existing_banner.destination_type = 'series'
    and existing_banner.destination_id = series.id
)
on conflict (id) do nothing;

create table if not exists public.cart_items (
  user_id uuid not null references auth.users (id) on delete cascade,
  book_id text not null references public.book_catalog (id) on delete cascade,
  quantity integer not null check (quantity between 1 and 99),
  updated_at timestamptz not null default now(),
  primary key (user_id, book_id)
);

alter table public.cart_items enable row level security;
grant select, insert, update, delete on public.cart_items to authenticated;
drop policy if exists cart_items_select_own on public.cart_items;
create policy cart_items_select_own on public.cart_items
  for select to authenticated using (user_id = auth.uid());
drop policy if exists cart_items_insert_own on public.cart_items;
create policy cart_items_insert_own on public.cart_items
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists cart_items_update_own on public.cart_items;
create policy cart_items_update_own on public.cart_items
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists cart_items_delete_own on public.cart_items;
create policy cart_items_delete_own on public.cart_items
  for delete to authenticated using (user_id = auth.uid());

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  full_name text not null,
  phone text not null,
  address text not null,
  total bigint not null check (total > 0),
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'shipped', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

alter table public.orders
  add column if not exists full_name text not null default '',
  add column if not exists customer_name text not null default '',
  add column if not exists phone text not null default '',
  add column if not exists address text not null default '',
  add column if not exists payment_method text,
  add column if not exists status text not null default 'pending',
  add column if not exists total bigint not null default 0,
  add column if not exists total_amount bigint not null default 0,
  add column if not exists created_at timestamptz not null default now();

alter table public.orders
  alter column payment_method drop not null;

create table if not exists public.order_items (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders (id) on delete cascade,
  book_id text references public.book_catalog (id) on delete set null,
  title text not null,
  unit_price bigint not null check (unit_price > 0),
  quantity integer not null check (quantity between 1 and 99)
);

alter table public.order_items
  add column if not exists title text not null default '',
  add column if not exists book_title text not null default '',
  add column if not exists unit_price bigint not null default 0,
  add column if not exists price bigint not null default 0,
  add column if not exists quantity integer not null default 1;

do $$
declare
  v_constraint record;
begin
  for v_constraint in
    select fk.conname, fk.conrelid::regclass as table_name
    from pg_catalog.pg_constraint as fk
    where fk.contype = 'f'
      and fk.conrelid in ('public.cart_items'::regclass, 'public.order_items'::regclass)
      and pg_catalog.array_length(fk.conkey, 1) = 1
      and exists (
        select 1
        from pg_catalog.pg_attribute as column_info
        where column_info.attrelid = fk.conrelid
          and column_info.attnum = fk.conkey[1]
          and column_info.attname = 'book_id'
      )
  loop
    execute format('alter table %s drop constraint %I', v_constraint.table_name, v_constraint.conname);
  end loop;

  alter table public.cart_items
    add constraint cart_items_book_catalog_id_fkey
    foreign key (book_id) references public.book_catalog (id) on delete cascade;
  alter table public.order_items alter column book_id drop not null;
  alter table public.order_items
    add constraint order_items_book_catalog_id_fkey
    foreign key (book_id) references public.book_catalog (id) on delete set null;
end;
$$;

create or replace function public.update_book_series(
  p_series_id text,
  p_title text,
  p_author text,
  p_publisher text,
  p_category text,
  p_description text
)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old_series_title text;
  v_volume_count integer;
begin
  if not public.is_admin() then
    raise exception 'Bạn không có quyền sửa thông tin truyện.';
  end if;
  if length(trim(coalesce(p_title, ''))) = 0
    or length(p_title) > 240
    or length(trim(coalesce(p_author, ''))) = 0
    or length(trim(coalesce(p_publisher, ''))) = 0
    or length(p_author) > 160
    or length(p_publisher) > 160
    or length(coalesce(p_description, '')) > 2000
    or coalesce(p_category, '') not in ('manga', 'lightnovel', 'detective', 'boxset') then
    raise exception 'Thông tin chung của truyện không hợp lệ.';
  end if;

  lock table public.book_catalog in share row exclusive mode;
  select title
    into v_old_series_title
    from public.book_series
    where id = p_series_id
    for update;
  if not found or v_old_series_title is null then
    raise exception 'Không tìm thấy truyện cần sửa.';
  end if;
  perform id
    from public.book_catalog
    where series_id = p_series_id
    for update;
  if exists (
    select 1
    from public.book_catalog as books
    where books.series_id = p_series_id
      and char_length(trim(p_title)) + char_length(
        substring(books.title from char_length(public.book_series_title(books.title)) + 1)
      ) > 240
  ) then
    raise exception 'Tên truyện mới làm tên một hoặc nhiều tập vượt quá 240 ký tự.';
  end if;

  update public.book_series
    set title = trim(p_title),
        author = trim(p_author),
        publisher = trim(p_publisher),
        category = p_category,
        description = coalesce(p_description, ''),
        updated_at = now()
    where id = p_series_id;
  update public.book_catalog as books
    set title = trim(p_title) || substring(
          books.title from char_length(public.book_series_title(books.title)) + 1
        ),
        author = trim(p_author),
        publisher = trim(p_publisher),
        category = p_category,
        description = coalesce(p_description, ''),
        updated_at = now()
    where series_id = p_series_id;
  get diagnostics v_volume_count = row_count;
  return v_volume_count;
end;
$$;

create or replace function public.delete_hidden_book_series(p_series_id text)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_series_title text;
  v_series_count integer;
  v_has_active_books boolean;
begin
  if not public.is_admin() then
    raise exception 'Bạn không có quyền xóa truyện.';
  end if;
  lock table public.book_catalog in share row exclusive mode;
  select title
    into v_series_title
    from public.book_series
    where id = p_series_id
    for update;
  if not found then
    raise exception 'Không tìm thấy truyện cần xóa.';
  end if;
  perform id
    from public.book_catalog
    where series_id = p_series_id
    for update;
  select count(*), coalesce(bool_or(is_active), false)
    into v_series_count, v_has_active_books
    from public.book_catalog
    where series_id = p_series_id;
  if v_has_active_books then
    raise exception 'Ẩn hết các tập trong truyện trước khi xóa truyện.';
  end if;

  delete from public.book_series where id = p_series_id;
  return v_series_count;
end;
$$;

revoke all on function public.book_series_key(text) from public, anon, authenticated;
revoke all on function public.book_series_title(text) from public, anon, authenticated;
revoke all on function public.book_volume_key(text) from public, anon, authenticated;
revoke all on function public.update_book_series(text, text, text, text, text, text) from public, anon;
revoke all on function public.delete_hidden_book_series(text) from public, anon;
grant execute on function public.update_book_series(text, text, text, text, text, text) to authenticated;
grant execute on function public.delete_hidden_book_series(text) to authenticated;

alter table public.orders enable row level security;
alter table public.order_items enable row level security;
revoke all on public.orders, public.order_items from anon, authenticated;
grant select on public.orders, public.order_items to authenticated;

drop policy if exists orders_select_own on public.orders;
create policy orders_select_own on public.orders
  for select to authenticated using (user_id = auth.uid());
drop policy if exists order_items_select_own on public.order_items;
create policy order_items_select_own on public.order_items
  for select to authenticated
  using (
    exists (
      select 1 from public.orders
      where orders.id = order_items.order_id and orders.user_id = auth.uid()
    )
  );

create or replace function public.place_order(
  p_full_name text,
  p_phone text,
  p_address text,
  p_items jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_item jsonb;
  v_book_id text;
  v_quantity integer;
  v_title text;
  v_price bigint;
  v_in_stock boolean;
  v_is_active boolean;
  v_total bigint := 0;
  v_order_id uuid;
begin
  if v_user_id is null then
    raise exception 'Bạn cần đăng nhập để tạo đơn hàng.';
  end if;
  if length(trim(coalesce(p_full_name, ''))) = 0
    or length(trim(coalesce(p_phone, ''))) = 0
    or length(trim(coalesce(p_address, ''))) = 0 then
    raise exception 'Vui lòng nhập đầy đủ thông tin nhận hàng.';
  end if;
  if length(p_full_name) > 120 or length(p_phone) > 30 or length(p_address) > 300 then
    raise exception 'Thông tin nhận hàng vượt quá độ dài cho phép.';
  end if;
  if jsonb_typeof(p_items) is distinct from 'array' then
    raise exception 'Danh sách sách trong đơn hàng không hợp lệ.';
  end if;
  if jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 20 then
    raise exception 'Đơn hàng phải có từ 1 đến 20 loại sách.';
  end if;

  for v_item in select value from jsonb_array_elements(p_items) as items(value)
  loop
    v_book_id := v_item ->> 'book_id';
    begin
      v_quantity := (v_item ->> 'quantity')::integer;
    exception when others then
      raise exception 'Số lượng sách không hợp lệ.';
    end;
    if v_book_id is null or length(trim(v_book_id)) = 0
      or v_quantity is null or v_quantity < 1 or v_quantity > 99 then
      raise exception 'Số lượng sách không hợp lệ.';
    end if;

    select title, price, in_stock, is_active
      into v_title, v_price, v_in_stock, v_is_active
      from public.book_catalog
      where id = v_book_id;
    if not found then
      raise exception 'Sản phẩm không tồn tại: %.', v_book_id;
    end if;
    if not v_is_active then
      raise exception 'Sản phẩm đã ngừng bán: %.', v_title;
    end if;
    if not v_in_stock then
      raise exception 'Sản phẩm đã hết hàng: %.', v_title;
    end if;
    v_total := v_total + v_price * v_quantity;
  end loop;

  insert into public.orders (user_id, full_name, customer_name, phone, address, total, total_amount)
  values (v_user_id, trim(p_full_name), trim(p_full_name), trim(p_phone), trim(p_address), v_total, v_total)
  returning id into v_order_id;

  for v_item in select value from jsonb_array_elements(p_items) as items(value)
  loop
    v_book_id := v_item ->> 'book_id';
    v_quantity := (v_item ->> 'quantity')::integer;
    select title, price into v_title, v_price
      from public.book_catalog where id = v_book_id;
    insert into public.order_items (order_id, book_id, title, book_title, unit_price, price, quantity)
    values (v_order_id, v_book_id, v_title, v_title, v_price, v_price, v_quantity);
  end loop;

  return v_order_id;
end;
$$;

revoke all on function public.place_order(text, text, text, jsonb) from public, anon;
grant execute on function public.place_order(text, text, text, jsonb) to authenticated;

do $$
declare
  v_series_id_map jsonb;
  v_book_id_map jsonb;
  v_constraint record;
begin
  if exists (
    select 1
    from public.book_series
    where id !~ '^book_[0-9]+$'
  ) or exists (
    select 1
    from public.book_catalog
    where id !~ ('^' || series_id || '_[0-9]+$')
  ) then
    select coalesce(jsonb_object_agg(old_id, new_id), '{}'::jsonb)
      into v_series_id_map
      from (
        select
          id as old_id,
          'book_' || case
            when series_number < 1000 then pg_catalog.lpad(series_number::text, 3, '0')
            else series_number::text
          end as new_id
        from (
          select
            id,
            pg_catalog.row_number() over (order by series_key, title, id) as series_number
          from public.book_series
        ) as numbered_series
      ) as mapped_series;

    select coalesce(jsonb_object_agg(old_id, new_id), '{}'::jsonb)
      into v_book_id_map
      from (
        select
          old_id,
          new_series_id || '_' || case
            when volume_number < 1000 then pg_catalog.lpad(volume_number::text, 3, '0')
            else volume_number::text
          end as new_id
        from (
          select
            books.id as old_id,
            v_series_id_map ->> books.series_id as new_series_id,
            pg_catalog.row_number() over (
              partition by books.series_id
              order by books.created_at, books.title, books.id
            ) as volume_number
          from public.book_catalog as books
        ) as numbered_books
      ) as mapped_books;

    for v_constraint in
      select conname, conrelid::regclass as table_name
      from pg_catalog.pg_constraint as fk
      where fk.contype = 'f'
        and (
          (
            fk.conrelid in ('public.cart_items'::regclass, 'public.order_items'::regclass)
            and pg_catalog.array_length(fk.conkey, 1) = 1
            and exists (
              select 1
              from pg_catalog.pg_attribute as column_info
              where column_info.attrelid = fk.conrelid
                and column_info.attnum = fk.conkey[1]
                and column_info.attname = 'book_id'
            )
          )
          or (
            fk.conrelid = 'public.book_catalog'::regclass
            and pg_catalog.array_length(fk.conkey, 1) = 1
            and exists (
              select 1
              from pg_catalog.pg_attribute as column_info
              where column_info.attrelid = fk.conrelid
                and column_info.attnum = fk.conkey[1]
                and column_info.attname = 'series_id'
            )
          )
        )
    loop
      execute pg_catalog.format(
        'alter table %s drop constraint %I',
        v_constraint.table_name,
        v_constraint.conname
      );
    end loop;

    alter table public.book_catalog drop constraint if exists book_catalog_pkey;
    alter table public.book_series drop constraint if exists book_series_pkey;

    update public.cart_items as cart
      set book_id = v_book_id_map ->> cart.book_id
      where v_book_id_map ? cart.book_id;
    update public.order_items as order_item
      set book_id = v_book_id_map ->> order_item.book_id
      where order_item.book_id is not null
        and v_book_id_map ? order_item.book_id;
    update public.homepage_banners as banner
      set destination_id = v_series_id_map ->> banner.destination_id
      where banner.destination_type = 'series'
        and v_series_id_map ? banner.destination_id;
    update public.homepage_banners as banner
      set destination_id = v_book_id_map ->> banner.destination_id
      where banner.destination_type = 'book'
        and v_book_id_map ? banner.destination_id;
    update public.book_series as series
      set id = v_series_id_map ->> series.id;
    update public.book_catalog as books
      set legacy_id = coalesce(nullif(books.legacy_id, ''), books.id),
          id = v_book_id_map ->> books.id,
          series_id = v_series_id_map ->> books.series_id;

    alter table public.book_series
      add constraint book_series_pkey primary key (id);
    alter table public.book_catalog
      add constraint book_catalog_pkey primary key (id);
    alter table public.book_catalog
      add constraint book_catalog_series_id_fkey
      foreign key (series_id) references public.book_series (id) on delete cascade;
    alter table public.cart_items
      add constraint cart_items_book_catalog_id_fkey
      foreign key (book_id) references public.book_catalog (id) on delete cascade;
    alter table public.order_items
      add constraint order_items_book_catalog_id_fkey
      foreign key (book_id) references public.book_catalog (id) on delete set null;
  end if;
end;
$$;

do $$
declare
  v_duplicate record;
begin
  for v_duplicate in
    select
      duplicate.id as duplicate_id,
      canonical.id as canonical_id,
      canonical.image_url as canonical_image_url
    from public.book_catalog as duplicate
    cross join lateral (
      select candidate.id, candidate.image_url
      from public.book_catalog as candidate
      where candidate.id <> duplicate.id
        and candidate.series_id = duplicate.series_id
        and public.book_volume_key(candidate.title) = public.book_volume_key(duplicate.title)
        and candidate.edition = duplicate.edition
        and candidate.edition_details = duplicate.edition_details
        and candidate.price = duplicate.price
        and candidate.category = duplicate.category
        and candidate.is_active = true
        and coalesce(candidate.image_url, '') <> ''
      order by candidate.created_at, candidate.id
      limit 1
    ) as canonical
    where duplicate.is_active = true
      and coalesce(duplicate.image_url, '') = ''
  loop
    insert into public.cart_items as existing_cart (user_id, book_id, quantity, updated_at)
    select cart.user_id, v_duplicate.canonical_id, cart.quantity, now()
    from public.cart_items as cart
    where cart.book_id = v_duplicate.duplicate_id
    on conflict (user_id, book_id) do update
      set quantity = least(99, existing_cart.quantity + excluded.quantity),
          updated_at = now();

    delete from public.cart_items
    where book_id = v_duplicate.duplicate_id;

    update public.homepage_banners
      set destination_id = v_duplicate.canonical_id
      where destination_type = 'book'
        and destination_id = v_duplicate.duplicate_id;

    update public.book_catalog
      set image_url = v_duplicate.canonical_image_url,
          is_active = false,
          updated_at = now()
      where id = v_duplicate.duplicate_id;
  end loop;
end;
$$;

notify pgrst, 'reload schema';
