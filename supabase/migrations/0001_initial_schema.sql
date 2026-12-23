-- NusaTech Initial Schema, RLS Policies, Triggers & Transactional Order RPCs

-- 1. Extensions
create extension if not exists "pgcrypto";

-- 2. Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text not null default '',
  phone text not null default '',
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  brand text not null,
  category text not null check (category in ('phones', 'audio', 'wearables', 'power', 'accessories')),
  price_idr integer not null check (price_idr >= 0),
  original_price_idr integer check (original_price_idr is null or original_price_idr >= 0),
  stock integer not null default 0 check (stock >= 0),
  short_description text not null default '',
  description text not null default '',
  specs jsonb not null default '{}'::jsonb,
  colors jsonb not null default '[]'::jsonb,
  storages jsonb not null default '[]'::jsonb,
  image_url text not null default '',
  gallery_urls jsonb not null default '[]'::jsonb,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  user_id uuid not null references public.profiles(id) on delete restrict,
  customer_name text not null,
  customer_phone text not null,
  delivery_address text not null,
  delivery_method text not null default 'standard' check (delivery_method in ('standard', 'express')),
  payment_method text not null default 'cod' check (payment_method in ('cod', 'bank_transfer')),
  subtotal_idr integer not null check (subtotal_idr >= 0),
  discount_idr integer not null default 0 check (discount_idr >= 0),
  delivery_fee_idr integer not null default 0 check (delivery_fee_idr >= 0),
  total_idr integer not null check (total_idr >= 0),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'packed', 'shipped', 'delivered', 'rejected', 'cancelled')),
  rejection_reason text,
  idempotency_key text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Order Items
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete restrict,
  product_name text not null,
  selected_color text not null default '',
  selected_storage text not null default '',
  unit_price_idr integer not null check (unit_price_idr >= 0),
  quantity integer not null check (quantity > 0),
  line_total_idr integer not null check (line_total_idr >= 0)
);

-- 6. Reviews (verified delivered buyers only)
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  order_id uuid not null references public.orders(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  created_at timestamptz not null default now(),
  unique (product_id, user_id, order_id)
);

-- 7. Bulk Requests
create table if not exists public.bulk_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  company_name text not null,
  contact_name text not null,
  email text not null,
  phone text not null,
  item_summary text not null,
  quantity integer not null check (quantity > 0),
  notes text not null default '',
  status text not null default 'new' check (status in ('new', 'reviewing', 'quoted', 'closed')),
  created_at timestamptz not null default now()
);

-- 8. Student Requests
create table if not exists public.student_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  full_name text not null,
  university text not null,
  student_id_number text not null,
  email text not null,
  notes text not null default '',
  status text not null default 'new' check (status in ('new', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

-- Helper: check if current auth user is admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Trigger: auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Trigger: updated_at timestamp
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at before update on public.profiles for each row execute procedure public.set_updated_at();

drop trigger if exists products_updated_at on public.products;
create trigger products_updated_at before update on public.products for each row execute procedure public.set_updated_at();

drop trigger if exists orders_updated_at on public.orders;
create trigger orders_updated_at before update on public.orders for each row execute procedure public.set_updated_at();

-- Transactional Order Placement RPC (prevents double-click duplicates & checks/decrements stock)
create or replace function public.place_order(
  p_customer_name text,
  p_customer_phone text,
  p_delivery_address text,
  p_delivery_method text,
  p_payment_method text,
  p_idempotency_key text,
  p_items jsonb
)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_existing public.orders;
  v_order public.orders;
  v_item jsonb;
  v_product public.products;
  v_qty integer;
  v_subtotal integer := 0;
  v_delivery_fee integer := 0;
  v_total integer := 0;
  v_order_num text;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if p_idempotency_key is not null and length(trim(p_idempotency_key)) > 0 then
    select * into v_existing from public.orders where idempotency_key = p_idempotency_key;
    if found then
      return v_existing;
    end if;
  end if;

  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'Order must contain at least one item';
  end if;

  -- Lock & validate all items first
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item ->> 'quantity')::integer;
    if v_qty is null or v_qty <= 0 then
      raise exception 'Invalid item quantity';
    end if;

    select * into v_product
    from public.products
    where id = (v_item ->> 'product_id')::uuid and is_active = true
    for update;

    if not found then
      raise exception 'Product not found or unavailable';
    end if;

    if v_product.stock < v_qty then
      raise exception 'Insufficient stock for %', v_product.name;
    end if;

    v_subtotal := v_subtotal + (v_product.price_idr * v_qty);
  end loop;

  if p_delivery_method = 'express' then
    v_delivery_fee := 35000;
  else
    v_delivery_fee := 0;
  end if;

  v_total := v_subtotal + v_delivery_fee;
  v_order_num := 'NT-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  insert into public.orders (
    order_number, user_id, customer_name, customer_phone, delivery_address,
    delivery_method, payment_method, subtotal_idr, discount_idr, delivery_fee_idr,
    total_idr, status, idempotency_key
  ) values (
    v_order_num, v_user_id, p_customer_name, p_customer_phone, p_delivery_address,
    p_delivery_method, p_payment_method, v_subtotal, 0, v_delivery_fee,
    v_total, 'pending', nullif(trim(p_idempotency_key), '')
  )
  returning * into v_order;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item ->> 'quantity')::integer;
    select * into v_product from public.products where id = (v_item ->> 'product_id')::uuid;

    update public.products
    set stock = stock - v_qty
    where id = v_product.id;

    insert into public.order_items (
      order_id, product_id, product_name, selected_color, selected_storage,
      unit_price_idr, quantity, line_total_idr
    ) values (
      v_order.id,
      v_product.id,
      v_product.name,
      coalesce(v_item ->> 'selected_color', ''),
      coalesce(v_item ->> 'selected_storage', ''),
      v_product.price_idr,
      v_qty,
      v_product.price_idr * v_qty
    );
  end loop;

  return v_order;
end;
$$;

-- Cancel pending order (customer) & restore stock
create or replace function public.cancel_pending_order(p_order_id uuid)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_order public.orders;
  v_item public.order_items;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'Order not found';
  end if;

  if v_order.user_id <> v_user_id and not public.is_admin() then
    raise exception 'Not authorized';
  end if;

  if v_order.status <> 'pending' then
    raise exception 'Only pending orders can be cancelled';
  end if;

  update public.orders set status = 'cancelled' where id = p_order_id returning * into v_order;

  for v_item in select * from public.order_items where order_id = p_order_id
  loop
    update public.products set stock = stock + v_item.quantity where id = v_item.product_id;
  end loop;

  return v_order;
end;
$$;

-- Admin status update (restores stock when rejecting from active state)
create or replace function public.admin_update_order_status(
  p_order_id uuid,
  p_new_status text,
  p_reason text default null
)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders;
  v_item public.order_items;
begin
  if not public.is_admin() then
    raise exception 'Admin access required';
  end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'Order not found';
  end if;

  if v_order.status in ('rejected', 'cancelled') then
    raise exception 'Order is already closed';
  end if;

  update public.orders
  set status = p_new_status,
      rejection_reason = case when p_new_status = 'rejected' then coalesce(p_reason, 'Rejected by admin') else rejection_reason end
  where id = p_order_id
  returning * into v_order;

  if p_new_status = 'rejected' then
    for v_item in select * from public.order_items where order_id = p_order_id
    loop
      update public.products set stock = stock + v_item.quantity where id = v_item.product_id;
    end loop;
  end if;

  return v_order;
end;
$$;

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.reviews enable row level security;
alter table public.bulk_requests enable row level security;
alter table public.student_requests enable row level security;

-- RLS: Profiles
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id or public.is_admin());
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- RLS: Products
create policy "Anyone can view active products" on public.products for select using (is_active = true or public.is_admin());
create policy "Admins can manage products" on public.products for all using (public.is_admin()) with check (public.is_admin());

-- RLS: Orders
create policy "Users can view own orders" on public.orders for select using (auth.uid() = user_id or public.is_admin());
create policy "Admins can update orders" on public.orders for update using (public.is_admin()) with check (public.is_admin());

-- RLS: Order Items
create policy "Users can view own order items" on public.order_items for select using (
  exists (
    select 1 from public.orders o
    where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())
  )
);

-- RLS: Reviews
create policy "Anyone can read reviews" on public.reviews for select using (true);
create policy "Delivered buyers can insert review" on public.reviews for insert with check (
  auth.uid() = user_id and
  exists (
    select 1 from public.orders o
    join public.order_items oi on oi.order_id = o.id
    where o.id = order_id
      and o.user_id = auth.uid()
      and o.status = 'delivered'
      and oi.product_id = product_id
  )
);

-- RLS: Bulk Requests
create policy "Anyone can submit bulk request" on public.bulk_requests for insert with check (true);
create policy "Users view own or admin views all bulk requests" on public.bulk_requests for select using (auth.uid() = user_id or public.is_admin());
create policy "Admins update bulk requests" on public.bulk_requests for update using (public.is_admin()) with check (public.is_admin());

-- RLS: Student Requests
create policy "Anyone can submit student request" on public.student_requests for insert with check (true);
create policy "Users view own or admin views all student requests" on public.student_requests for select using (auth.uid() = user_id or public.is_admin());
create policy "Admins update student requests" on public.student_requests for update using (public.is_admin()) with check (public.is_admin());

-- Enable Realtime on orders
alter publication supabase_realtime add table public.orders;

-- Storage bucket for product images
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "Public read product images" on storage.objects for select using (bucket_id = 'product-images');
create policy "Admins upload product images" on storage.objects for insert with check (bucket_id = 'product-images' and public.is_admin());
create policy "Admins delete product images" on storage.objects for delete using (bucket_id = 'product-images' and public.is_admin());
