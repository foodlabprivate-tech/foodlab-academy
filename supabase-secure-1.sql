-- Food Lab Academy · Безопасность, шаг 1
-- Личные данные сотрудников в закрытой таблице + вход через базу (пропуск-токен).
-- Ничего существующего не ломает: старые таблицы и вход продолжают работать.
-- Запускать целиком в Supabase → SQL Editor → Run. Повторный запуск безопасен.

-- 1. Пропуска (сессии). Закрыта для сайта: читать её может только сама база.
create table if not exists app_sessions (
  token text primary key,
  user_id uuid not null references app_users(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '30 days'
);
alter table app_sessions enable row level security;
-- политик нет: anon-ключ к таблице доступа не имеет

-- 2. Личные данные. Закрыта для сайта, доступ только через функции ниже.
create table if not exists staff_private (
  user_id uuid primary key references app_users(id) on delete cascade,
  nik text default '',              -- KTP / ID number
  kk text default '',               -- Kartu Keluarga
  npwp text default '',
  bpjs_kes text default '',         -- BPJS Kesehatan
  bpjs_tk text default '',          -- BPJS Ketenagakerjaan
  phone text default '',
  address text default '',
  emergency_name text default '',
  emergency_phone text default '',
  birth_date text default '',
  hire_date text default '',
  contract_until text default '',
  bank_link text default '',        -- ссылка на закрытый Excel с банковскими данными
  note text default '',
  updated_at timestamptz not null default now(),
  updated_by text default ''
);
alter table staff_private enable row level security;
drop policy if exists "anon all staff_private" on staff_private;
-- политик нет: прочитать таблицу напрямую с anon-ключом нельзя

-- 3. Кто владелец пропуска
create or replace function fl_session_user(p_token text)
returns app_users language sql stable security definer set search_path = public as $$
  select u.* from app_sessions s join app_users u on u.id = s.user_id
  where s.token = p_token and s.expires_at > now() and u.active is not false
  limit 1;
$$;

create or replace function fl_is_staff_manager(u app_users)
returns boolean language sql immutable as $$
  select u.id is not null and (u.role = 'admin' or u.position = 'HR-менеджер');
$$;

-- 4. Вход: пароль сверяется в базе, сайт получает пропуск на 30 дней
create or replace function fl_login(p_login text, p_pass text)
returns json language plpgsql security definer set search_path = public as $$
declare u app_users; t text;
begin
  select * into u from app_users where lower(login) = lower(trim(p_login)) limit 1;
  if u.id is null then return json_build_object('error', 'Пользователь не найден'); end if;
  if u.active = false then return json_build_object('error', 'Доступ отключён'); end if;
  if coalesce(u.pass, '') = '' or u.pass <> p_pass then return json_build_object('error', 'Неверный пароль'); end if;
  t := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  insert into app_sessions(token, user_id) values (t, u.id);
  delete from app_sessions where expires_at < now();
  return json_build_object('token', t, 'user', json_build_object(
    'id', u.id, 'login', u.login, 'name', u.name, 'role', u.role,
    'position', u.position, 'location', coalesce(u.location, ''), 'avatar', coalesce(u.avatar, '')));
end $$;

create or replace function fl_logout(p_token text)
returns void language sql security definer set search_path = public as $$
  delete from app_sessions where token = p_token;
$$;

-- 5. Личные данные: список (админ и HR — все, остальные — только свои)
create or replace function fl_private_list(p_token text)
returns json language plpgsql security definer set search_path = public as $$
declare me app_users;
begin
  me := fl_session_user(p_token);
  if me.id is null then return json_build_object('error', 'session'); end if;
  if fl_is_staff_manager(me) then
    return coalesce((select json_agg(row_to_json(p)) from staff_private p), '[]'::json);
  end if;
  return coalesce((select json_agg(row_to_json(p)) from staff_private p where p.user_id = me.id), '[]'::json);
end $$;

-- 6. Личные данные: сохранить (админ — всем; HR — всем, кроме админов)
create or replace function fl_private_save(p_token text, p_user_id uuid, p_data jsonb)
returns json language plpgsql security definer set search_path = public as $$
declare me app_users; target app_users;
begin
  me := fl_session_user(p_token);
  if me.id is null then return json_build_object('error', 'session'); end if;
  if not fl_is_staff_manager(me) then return json_build_object('error', 'Нет прав'); end if;
  select * into target from app_users where id = p_user_id;
  if target.id is null then return json_build_object('error', 'Сотрудник не найден'); end if;
  if me.role <> 'admin' and target.role = 'admin' then return json_build_object('error', 'Нет прав'); end if;
  insert into staff_private as p (user_id, nik, kk, npwp, bpjs_kes, bpjs_tk, phone, address,
      emergency_name, emergency_phone, birth_date, hire_date, contract_until, bank_link, note, updated_at, updated_by)
  values (p_user_id,
      coalesce(p_data->>'nik',''), coalesce(p_data->>'kk',''), coalesce(p_data->>'npwp',''),
      coalesce(p_data->>'bpjs_kes',''), coalesce(p_data->>'bpjs_tk',''), coalesce(p_data->>'phone',''),
      coalesce(p_data->>'address',''), coalesce(p_data->>'emergency_name',''), coalesce(p_data->>'emergency_phone',''),
      coalesce(p_data->>'birth_date',''), coalesce(p_data->>'hire_date',''), coalesce(p_data->>'contract_until',''),
      coalesce(p_data->>'bank_link',''), coalesce(p_data->>'note',''), now(), me.name)
  on conflict (user_id) do update set
      nik = excluded.nik, kk = excluded.kk, npwp = excluded.npwp, bpjs_kes = excluded.bpjs_kes,
      bpjs_tk = excluded.bpjs_tk, phone = excluded.phone, address = excluded.address,
      emergency_name = excluded.emergency_name, emergency_phone = excluded.emergency_phone,
      birth_date = excluded.birth_date, hire_date = excluded.hire_date, contract_until = excluded.contract_until,
      bank_link = excluded.bank_link, note = excluded.note, updated_at = now(), updated_by = me.name;
  return json_build_object('ok', true);
end $$;

-- 7. Права: сайт может вызывать только эти функции, но не читать закрытые таблицы
revoke all on app_sessions from anon, authenticated;
revoke all on staff_private from anon, authenticated;
revoke all on function fl_session_user(text) from public, anon, authenticated;
revoke all on function fl_is_staff_manager(app_users) from public, anon, authenticated;
grant execute on function fl_login(text, text) to anon;
grant execute on function fl_logout(text) to anon;
grant execute on function fl_private_list(text) to anon;
grant execute on function fl_private_save(text, uuid, jsonb) to anon;

select 'Шаг 1 готов' as result;
