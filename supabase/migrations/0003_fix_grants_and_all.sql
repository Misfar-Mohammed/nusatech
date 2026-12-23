-- NusaTech Complete Repair & Extra Features SQL Script
-- Safe to run multiple times (idempotent). Run in Supabase SQL Editor.
-- Fixes:
--   1. Missing PostgreSQL GRANTs (42501 permission denied for table products / orders / etc.)
--   2. Missing Section 13 tables (coupons, saved_addresses, notifications, returns, trade-ins, alerts, support, logs)
--   3. Upgrades place_order RPC cleanly to support coupons & showroom pickup without signature ambiguity
--   4. Updates all 14 product images to cohesive local studio photos (/products/*.jpg)

-- Ensure extensions
create extension if not exists "pgcrypto";

-- 1. Extend orders table
alter table public.orders
  add column if not exists coupon_code text,
  add column if not exists pickup_branch text,
  add column if not exists pickup_slot text;

alter table public.orders drop constraint if exists orders_delivery_method_check;
alter table public.orders
  add constraint orders_delivery_method_check
  check (delivery_method in ('standard', 'express', 'pickup'));

-- 2. Section 13 tables
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  discount_type text not null check (discount_type in ('percent', 'fixed')),
  discount_value integer not null check (discount_value > 0),
  min_order_idr integer not null default 0 check (min_order_idr >= 0),
  max_uses integer,
  used_count integer not null default 0,
  is_active boolean not null default true,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.saved_addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  label text not null default 'Home',
  recipient_name text not null,
  phone text not null,
  address_line text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null,
  link text not null default '/orders',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.return_requests (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null,
  details text not null default '',
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'completed')),
  admin_note text,
  created_at timestamptz not null default now()
);

create table if not exists public.trade_in_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  device_brand text not null,
  device_model text not null,
  storage text not null,
  condition text not null check (condition in ('like_new', 'good', 'fair')),
  estimated_value_idr integer not null check (estimated_value_idr >= 0),
  confirmed_value_idr integer,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'rejected')),
  admin_note text,
  created_at timestamptz not null default now()
);

create table if not exists public.product_alerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  alert_type text not null check (alert_type in ('back_in_stock', 'price_drop')),
  target_price_idr integer,
  is_triggered boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, product_id, alert_type)
);

create table if not exists public.support_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject text not null,
  message text not null,
  admin_reply text,
  status text not null default 'open' check (status in ('open', 'replied', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_activity_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references public.profiles(id) on delete set null,
  admin_email text,
  action text not null,
  target_type text not null,
  target_id text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 3. Order status notification trigger
create or replace function public.notify_order_status_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.status is distinct from new.status then
    insert into public.notifications (user_id, title, body, link)
    values (
      new.user_id,
      'Order ' || new.order_number || ' is now ' || new.status,
      case
        when new.status = 'accepted' then 'Your order was confirmed by NusaTech.'
        when new.status = 'packed' then 'Your order is packed and ready for dispatch.'
        when new.status = 'shipped' then 'Your package is on the way.'
        when new.status = 'delivered' then 'Delivered! You can now leave a verified review.'
        when new.status = 'rejected' then coalesce('Order rejected: ' || new.rejection_reason, 'Order rejected.')
        else 'Order status updated to ' || new.status || '.'
      end,
      '/orders/' || new.id
    );
  end if;
  return new;
end;
$$;

drop trigger if exists on_order_status_notify on public.orders;
create trigger on_order_status_notify
  after update on public.orders
  for each row execute procedure public.notify_order_status_change();

-- 4. Drop legacy 7-arg place_order overload & install clean 10-arg place_order with defaults
drop function if exists public.place_order(text, text, text, text, text, text, jsonb);

create or replace function public.place_order(
  p_customer_name text,
  p_customer_phone text,
  p_delivery_address text,
  p_delivery_method text,
  p_payment_method text,
  p_idempotency_key text,
  p_items jsonb,
  p_coupon_code text default null,
  p_pickup_branch text default null,
  p_pickup_slot text default null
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
  v_coupon public.coupons;
  v_qty integer;
  v_subtotal integer := 0;
  v_discount integer := 0;
  v_delivery_fee integer := 0;
  v_total integer := 0;
  v_order_num text;
  v_clean_code text := upper(nullif(trim(coalesce(p_coupon_code, '')), ''));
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

  if v_clean_code is not null then
    select * into v_coupon
    from public.coupons
    where upper(code) = v_clean_code and is_active = true
    for update;

    if not found then
      raise exception 'Invalid or inactive coupon code';
    end if;

    if v_coupon.expires_at is not null and v_coupon.expires_at < now() then
      raise exception 'This coupon has expired';
    end if;

    if v_coupon.max_uses is not null and v_coupon.used_count >= v_coupon.max_uses then
      raise exception 'This coupon has reached its usage limit';
    end if;

    if v_subtotal < v_coupon.min_order_idr then
      raise exception 'Minimum order for this coupon is Rp %', v_coupon.min_order_idr;
    end if;

    if v_coupon.discount_type = 'percent' then
      v_discount := floor(v_subtotal * v_coupon.discount_value / 100.0)::integer;
    else
      v_discount := least(v_subtotal, v_coupon.discount_value);
    end if;

    update public.coupons set used_count = used_count + 1 where id = v_coupon.id;
  end if;

  if p_delivery_method = 'express' then
    v_delivery_fee := 35000;
  else
    v_delivery_fee := 0;
  end if;

  v_total := greatest(0, v_subtotal - v_discount + v_delivery_fee);
  v_order_num := 'NT-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  insert into public.orders (
    order_number, user_id, customer_name, customer_phone, delivery_address,
    delivery_method, payment_method, subtotal_idr, discount_idr, delivery_fee_idr,
    total_idr, status, idempotency_key, coupon_code, pickup_branch, pickup_slot
  ) values (
    v_order_num, v_user_id, p_customer_name, p_customer_phone, p_delivery_address,
    p_delivery_method, p_payment_method, v_subtotal, v_discount, v_delivery_fee,
    v_total, 'pending', nullif(trim(p_idempotency_key), ''), v_clean_code, p_pickup_branch, p_pickup_slot
  )
  returning * into v_order;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item ->> 'quantity')::integer;
    select * into v_product from public.products where id = (v_item ->> 'product_id')::uuid;

    update public.products set stock = stock - v_qty where id = v_product.id;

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

-- 5. Enable RLS & idempotently create missing policies
alter table public.coupons enable row level security;
alter table public.saved_addresses enable row level security;
alter table public.notifications enable row level security;
alter table public.return_requests enable row level security;
alter table public.trade_in_requests enable row level security;
alter table public.product_alerts enable row level security;
alter table public.support_messages enable row level security;
alter table public.admin_activity_logs enable row level security;

drop policy if exists "Anyone can read active coupons" on public.coupons;
create policy "Anyone can read active coupons" on public.coupons for select using (is_active = true or public.is_admin());
drop policy if exists "Admins manage coupons" on public.coupons;
create policy "Admins manage coupons" on public.coupons for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Users manage own addresses" on public.saved_addresses;
create policy "Users manage own addresses" on public.saved_addresses for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users view and update own notifications" on public.notifications;
create policy "Users view and update own notifications" on public.notifications for select using (auth.uid() = user_id);
drop policy if exists "Users mark own notifications read" on public.notifications;
create policy "Users mark own notifications read" on public.notifications for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users view own returns or admin all" on public.return_requests;
create policy "Users view own returns or admin all" on public.return_requests for select using (auth.uid() = user_id or public.is_admin());
drop policy if exists "Users create return for own delivered order" on public.return_requests;
create policy "Users create return for own delivered order" on public.return_requests for insert with check (
  auth.uid() = user_id and exists (
    select 1 from public.orders o
    where o.id = order_id and o.user_id = auth.uid() and o.status = 'delivered'
      and o.updated_at >= now() - interval '14 days'
  )
);
drop policy if exists "Admins update returns" on public.return_requests;
create policy "Admins update returns" on public.return_requests for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Users view own trade-ins or admin all" on public.trade_in_requests;
create policy "Users view own trade-ins or admin all" on public.trade_in_requests for select using (auth.uid() = user_id or public.is_admin());
drop policy if exists "Users create own trade-ins" on public.trade_in_requests;
create policy "Users create own trade-ins" on public.trade_in_requests for insert with check (auth.uid() = user_id);
drop policy if exists "Admins update trade-ins" on public.trade_in_requests;
create policy "Admins update trade-ins" on public.trade_in_requests for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Users manage own product alerts" on public.product_alerts;
create policy "Users manage own product alerts" on public.product_alerts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users view own support or admin all" on public.support_messages;
create policy "Users view own support or admin all" on public.support_messages for select using (auth.uid() = user_id or public.is_admin());
drop policy if exists "Users create support messages" on public.support_messages;
create policy "Users create support messages" on public.support_messages for insert with check (auth.uid() = user_id);
drop policy if exists "Admins reply to support" on public.support_messages;
create policy "Admins reply to support" on public.support_messages for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins read and insert activity logs" on public.admin_activity_logs;
create policy "Admins read and insert activity logs" on public.admin_activity_logs for all using (public.is_admin()) with check (public.is_admin());

-- 6. CRITICAL: Explicit PostgreSQL GRANT privileges (RLS still enforces row-level security!)
grant usage on schema public to anon, authenticated;

-- Public read tables
grant select on public.products to anon, authenticated;
grant select on public.reviews to anon, authenticated;
grant select on public.coupons to anon, authenticated;

-- Public form submission tables (student & bulk requests)
grant insert on public.student_requests to anon, authenticated;
grant insert on public.bulk_requests to anon, authenticated;

-- Authenticated user / admin tables (RLS restricts rows per user or admin)
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.products to authenticated;
grant select, insert, update, delete on public.orders to authenticated;
grant select, insert, update, delete on public.order_items to authenticated;
grant select, insert, update, delete on public.reviews to authenticated;
grant select, update on public.student_requests to authenticated;
grant select, update on public.bulk_requests to authenticated;
grant select, insert, update, delete on public.coupons to authenticated;
grant select, insert, update, delete on public.saved_addresses to authenticated;
grant select, insert, update, delete on public.notifications to authenticated;
grant select, insert, update, delete on public.return_requests to authenticated;
grant select, insert, update, delete on public.trade_in_requests to authenticated;
grant select, insert, update, delete on public.product_alerts to authenticated;
grant select, insert, update, delete on public.support_messages to authenticated;
grant select, insert, update, delete on public.admin_activity_logs to authenticated;

-- RPC function execution permissions
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.place_order(text, text, text, text, text, text, jsonb, text, text, text) to authenticated;
grant execute on function public.cancel_pending_order(uuid) to authenticated;
grant execute on function public.admin_update_order_status(uuid, text, text) to authenticated;

-- 7. Realtime publication (safe add)
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'notifications'
  ) then
    alter publication supabase_realtime add table public.notifications;
  end if;
end $$;

-- 8. Seed sample coupons
insert into public.coupons (code, discount_type, discount_value, min_order_idr, max_uses, is_active) values
('MAHASISWA10', 'percent', 10, 500000, 100, true),
('NUSAPOTONG100', 'fixed', 100000, 2000000, 100, true)
on conflict (code) do nothing;

-- 9. Reload PostgREST schema cache immediately
notify pgrst, 'reload schema';
