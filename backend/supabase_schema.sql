create extension if not exists pgcrypto;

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

create table if not exists public.book_catalog (
  id text primary key,
  title text not null,
  price bigint not null check (price > 0),
  in_stock boolean not null default true,
  author text not null default '',
  publisher text not null default '',
  category text not null default 'manga',
  edition text not null default 'regular',
  edition_details text not null default '',
  description text not null default '',
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.book_catalog
  add column if not exists author text not null default '',
  add column if not exists publisher text not null default '',
  add column if not exists category text not null default 'manga',
  add column if not exists edition text not null default 'regular',
  add column if not exists edition_details text not null default '',
  add column if not exists description text not null default '',
  add column if not exists is_active boolean not null default true,
  add column if not exists updated_at timestamptz not null default now();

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
values
  ('book_01', 'Chú Thuật Hồi Chiến - Tập 20', 'Gege Akutami', 'NXB Kim Đồng', 'manga', 30000, 'regular', 'Bản Thường (Tặng kèm Bookmark)', 'Cuộc chiến sinh tử tại Căn cứ Sendai thuộc Tử Diệt Hồi Du bước vào cao trào.', true, true),
  ('book_02', 'Thám Tử Lừng Danh Conan - Tập 100', 'Gosho Aoyama', 'NXB Kim Đồng', 'detective', 25000, 'regular', 'Bản Thường', 'Conan cùng những người bạn tiếp tục đối mặt với các vụ án mới và vận dụng khả năng suy luận để tìm ra sự thật.', true, true),
  ('book_03', 'Về Chuyện Tôi Chuyển Sinh Thành Slime - Tập 5', 'Fuse', 'Skybooks', 'lightnovel', 115000, 'regular', 'Bản Thường', 'Trong lúc Rimuru vắng mặt, Tempest nhận tin một nhóm người có vũ trang đang tiến đến.', true, true),
  ('book_04', 'Dáng Hình Thanh Âm (Boxset 7 Tập)', 'Yoshitoki Oima', 'NXB Trẻ', 'boxset', 245000, 'boxset special', 'Hộp cứng + 7 Postcard + Sổ tay', 'Câu chuyện về sự chuộc lỗi, tình bạn và sự thấu cảm giữa Ishida và Nishimiya.', true, true),
  ('book_05', 'Spy x Family - Tập 12', 'Tatsuya Endo', 'NXB Kim Đồng', 'manga', 25000, 'regular', 'Bản Thường (Kèm Thẻ Anya)', 'Twilight lập một gia đình giả với nữ sát thủ và cô bé ngoại cảm Anya.', false, true)
on conflict (id) do update
  set author = case when book_catalog.author = '' then excluded.author else book_catalog.author end,
      publisher = case when book_catalog.publisher = '' then excluded.publisher else book_catalog.publisher end,
      category = case when book_catalog.author = '' then excluded.category else book_catalog.category end,
      edition = case when book_catalog.author = '' then excluded.edition else book_catalog.edition end,
      edition_details = case when book_catalog.author = '' then excluded.edition_details else book_catalog.edition_details end,
      description = case when book_catalog.author = '' then excluded.description else book_catalog.description end,
      updated_at = now();

create table if not exists public.cart_items (
  user_id uuid not null references auth.users (id) on delete cascade,
  book_id text not null references public.book_catalog (id),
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
  book_id text not null references public.book_catalog (id),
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

notify pgrst, 'reload schema';
