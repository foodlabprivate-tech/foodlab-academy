-- Food Lab Academy · Безопасность, шаг 2а
-- Защищённые функции для сотрудников, результатов и настроек.
-- Ничего не закрывает и не ломает: старый сайт продолжает работать.
-- Запускать целиком в Supabase → SQL Editor → Run. Повторный запуск безопасен.
-- Требует выполненного шага 1 (supabase-secure-1.sql).

-- Строка сотрудника без хэша пароля
create or replace function fl_user_public(u app_users)
returns jsonb language sql immutable as $$
  select (to_jsonb(u) - 'pass') || jsonb_build_object('has_pass', coalesce(u.pass, '') <> '');
$$;

create or replace function fl_err(msg text)
returns json language sql immutable as $$ select json_build_object('error', msg); $$;

-- Текущий пользователь по пропуску (для обновления сессии на страницах)
create or replace function fl_me(p_token text)
returns json language plpgsql security definer set search_path = public as $$
declare me app_users;
begin
  me := fl_session_user(p_token);
  if me.id is null then return fl_err('session'); end if;
  return fl_user_public(me)::json;
end $$;

-- Активация по коду приглашения: код сгорает, сайт получает пропуск
create or replace function fl_activate(p_code text, p_pass text)
returns json language plpgsql security definer set search_path = public as $$
declare u app_users; t text;
begin
  if coalesce(trim(p_code), '') = '' then return fl_err('Код не найден'); end if;
  select * into u from app_users where upper(coalesce(invite, '')) = upper(trim(p_code)) limit 1;
  if u.id is null then
    if not exists (select 1 from app_users where coalesce(trim(invite), '') <> '') then
      return fl_err('Активных кодов в базе нет — попросите администратора выдать код');
    end if;
    return fl_err('Код не найден');
  end if;
  if u.active = false then return fl_err('Доступ отключён'); end if;
  if coalesce(p_pass, '') = '' then return fl_err('Пароль короче 4 символов'); end if;
  update app_users set pass = p_pass, invite = '' where id = u.id returning * into u;
  t := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  insert into app_sessions(token, user_id) values (t, u.id);
  return json_build_object('token', t, 'user', json_build_object(
    'id', u.id, 'login', u.login, 'name', u.name, 'role', u.role,
    'position', u.position, 'location', coalesce(u.location, ''), 'avatar', coalesce(u.avatar, '')));
end $$;

-- Список сотрудников: админ и HR — все; остальные — только своя строка
create or replace function fl_users_list(p_token text)
returns json language plpgsql security definer set search_path = public as $$
declare me app_users;
begin
  me := fl_session_user(p_token);
  if me.id is null then return fl_err('session'); end if;
  if fl_is_staff_manager(me) then
    return coalesce((select json_agg(fl_user_public(u) order by u.name) from app_users u), '[]'::json);
  end if;
  return json_build_array(fl_user_public(me));
end $$;

-- Сохранить сотрудника.
-- Админ — любые поля любому. HR — всем, кроме админов, и не может выдать роль «admin».
-- Остальные — только своё фото и должность при первом входе.
create or replace function fl_user_save(p_token text, p_data jsonb)
returns json language plpgsql security definer set search_path = public as $$
declare me app_users; target app_users; is_admin boolean; is_hr boolean; v_id uuid; dup app_users;
begin
  me := fl_session_user(p_token);
  if me.id is null then return fl_err('session'); end if;
  is_admin := me.role = 'admin';
  is_hr := fl_is_staff_manager(me) and not is_admin;
  v_id := nullif(p_data->>'id', '')::uuid;

  if v_id is not null then
    select * into target from app_users where id = v_id;
    if target.id is null then return fl_err('Сотрудник не найден'); end if;
  end if;

  -- Обычный сотрудник: только себя, только фото и пустую должность
  if not is_admin and not is_hr then
    if v_id is null or v_id <> me.id then return fl_err('Нет прав'); end if;
    update app_users set
      avatar = case when p_data ? 'avatar' then coalesce(p_data->>'avatar', '') else avatar end,
      position = case when p_data ? 'position' and coalesce(position, '') = '' then p_data->>'position' else position end
    where id = me.id returning * into target;
    return fl_user_public(target)::json;
  end if;

  -- HR не трогает админов и не назначает админов
  if is_hr and target.id is not null and target.role = 'admin' then return fl_err('Эту учётную запись меняет только администратор'); end if;
  if is_hr and coalesce(p_data->>'role', '') = 'admin' then return fl_err('Роль администратора назначает только администратор'); end if;

  -- Логин свободен?
  if p_data ? 'login' then
    select * into dup from app_users
      where lower(login) = lower(trim(p_data->>'login')) and (v_id is null or id <> v_id) limit 1;
    if dup.id is not null then return fl_err('Логин «' || trim(p_data->>'login') || '» уже занят (' || dup.name || ')'); end if;
  end if;

  if v_id is null then
    if coalesce(trim(p_data->>'login'), '') = '' or coalesce(trim(p_data->>'name'), '') = '' then return fl_err('Нужны имя и логин'); end if;
    insert into app_users(login, name, role, position, location, pass, invite, active, avatar)
    values (trim(p_data->>'login'), trim(p_data->>'name'), coalesce(nullif(p_data->>'role', ''), 'employee'),
            p_data->>'position', coalesce(p_data->>'location', ''), coalesce(p_data->>'pass', ''),
            coalesce(p_data->>'invite', ''), coalesce((p_data->>'active')::boolean, true), coalesce(p_data->>'avatar', ''))
    returning * into target;
  else
    update app_users set
      login    = case when p_data ? 'login'    then trim(p_data->>'login') else login end,
      name     = case when p_data ? 'name'     then trim(p_data->>'name') else name end,
      role     = case when p_data ? 'role'     then coalesce(nullif(p_data->>'role', ''), role) else role end,
      position = case when p_data ? 'position' then p_data->>'position' else position end,
      location = case when p_data ? 'location' then coalesce(p_data->>'location', '') else location end,
      pass     = case when p_data ? 'pass'     then coalesce(p_data->>'pass', '') else pass end,
      invite   = case when p_data ? 'invite'   then coalesce(p_data->>'invite', '') else invite end,
      active   = case when p_data ? 'active'   then coalesce((p_data->>'active')::boolean, active) else active end,
      avatar   = case when p_data ? 'avatar'   then coalesce(p_data->>'avatar', '') else avatar end
    where id = v_id returning * into target;
    -- Уволен или сменился пароль — старые пропуска этого человека больше не действуют
    if target.active = false or p_data ? 'pass' then
      delete from app_sessions where user_id = target.id and user_id <> me.id;
    end if;
  end if;
  return fl_user_public(target)::json;
end $$;

-- Удалить сотрудника: админ — любого, HR — кроме админов
create or replace function fl_user_delete(p_token text, p_id uuid)
returns json language plpgsql security definer set search_path = public as $$
declare me app_users; target app_users;
begin
  me := fl_session_user(p_token);
  if me.id is null then return fl_err('session'); end if;
  if not fl_is_staff_manager(me) then return fl_err('Нет прав'); end if;
  select * into target from app_users where id = p_id;
  if target.id is null then return json_build_object('ok', true); end if;
  if me.role <> 'admin' and target.role = 'admin' then return fl_err('Нет прав'); end if;
  if target.id = me.id then return fl_err('Нельзя удалить самого себя'); end if;
  delete from app_users where id = p_id;
  return json_build_object('ok', true);
end $$;

-- Результаты тестов: админ и HR — все; остальные — свои
create or replace function fl_results_list(p_token text)
returns json language plpgsql security definer set search_path = public as $$
declare me app_users;
begin
  me := fl_session_user(p_token);
  if me.id is null then return fl_err('session'); end if;
  if fl_is_staff_manager(me) then
    return coalesce((select json_agg(r order by r.created_at desc) from test_results r), '[]'::json);
  end if;
  return coalesce((select json_agg(r order by r.created_at desc) from test_results r where r.user_id = me.id::text), '[]'::json);
end $$;

-- Сохранить результат: всегда на того, кто вошёл
create or replace function fl_result_save(p_token text, p_data jsonb)
returns json language plpgsql security definer set search_path = public as $$
declare me app_users; r test_results;
begin
  me := fl_session_user(p_token);
  if me.id is null then return fl_err('session'); end if;
  insert into test_results(user_id, name, position, variant, total, correct, percent, passed, topics, wrong)
  values (me.id::text, me.name, coalesce(p_data->>'position', me.position),
          nullif(p_data->>'variant', '')::int, nullif(p_data->>'total', '')::int, nullif(p_data->>'correct', '')::int,
          nullif(p_data->>'percent', '')::int, coalesce((p_data->>'passed')::boolean, false),
          p_data->'topics', p_data->'wrong')
  returning * into r;
  return row_to_json(r);
end $$;

-- Удалить результат: только админ
create or replace function fl_result_delete(p_token text, p_id uuid)
returns json language plpgsql security definer set search_path = public as $$
declare me app_users;
begin
  me := fl_session_user(p_token);
  if me.id is null then return fl_err('session'); end if;
  if me.role <> 'admin' then return fl_err('Нет прав'); end if;
  delete from test_results where id = p_id;
  return json_build_object('ok', true);
end $$;

-- Настройки теста и правки вопросов: менять может только админ
create or replace function fl_settings_save(p_token text, p_data jsonb)
returns json language plpgsql security definer set search_path = public as $$
declare me app_users;
begin
  me := fl_session_user(p_token);
  if me.id is null then return fl_err('session'); end if;
  if me.role <> 'admin' then return fl_err('Нет прав'); end if;
  insert into app_settings(id, data) values (1, coalesce(p_data, '{}'::jsonb))
  on conflict (id) do update set data = excluded.data;
  return json_build_object('ok', true);
end $$;

create or replace function fl_questions_save(p_token text, p_data jsonb)
returns json language plpgsql security definer set search_path = public as $$
declare me app_users;
begin
  me := fl_session_user(p_token);
  if me.id is null then return fl_err('session'); end if;
  if me.role <> 'admin' then return fl_err('Нет прав'); end if;
  insert into app_questions(id, data) values (1, coalesce(p_data, '{}'::jsonb))
  on conflict (id) do update set data = excluded.data;
  return json_build_object('ok', true);
end $$;

revoke all on function fl_user_public(app_users) from public, anon, authenticated;
grant execute on function fl_me(text) to anon;
grant execute on function fl_activate(text, text) to anon;
grant execute on function fl_users_list(text) to anon;
grant execute on function fl_user_save(text, jsonb) to anon;
grant execute on function fl_user_delete(text, uuid) to anon;
grant execute on function fl_results_list(text) to anon;
grant execute on function fl_result_save(text, jsonb) to anon;
grant execute on function fl_result_delete(text, uuid) to anon;
grant execute on function fl_settings_save(text, jsonb) to anon;
grant execute on function fl_questions_save(text, jsonb) to anon;

select 'Шаг 2а готов' as result;
