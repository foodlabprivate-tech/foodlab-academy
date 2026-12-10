-- Food Lab Academy · Безопасность, шаг 2б — ЗАКРЫТЬ ТАБЛИЦЫ
-- Запускать ТОЛЬКО после того, как новый сайт опубликован и вход работает.
-- После этого по ключу из кода сайта нельзя прочитать или изменить
-- сотрудников, пароли, результаты и личные данные — только через проверку пропуска.

-- 1. Сотрудники и результаты: полностью закрыты для прямого доступа
alter table app_users enable row level security;
alter table test_results enable row level security;
drop policy if exists "anon all app_users" on app_users;
drop policy if exists "anon all test_results" on test_results;
revoke all on app_users from anon, authenticated;
revoke all on test_results from anon, authenticated;

-- 2. Настройки теста и правки вопросов: читать можно всем (нужно для теста), менять — только через функции
alter table app_settings enable row level security;
alter table app_questions enable row level security;
drop policy if exists "anon all app_settings" on app_settings;
drop policy if exists "anon all app_questions" on app_questions;
drop policy if exists "anon read app_settings" on app_settings;
drop policy if exists "anon read app_questions" on app_questions;
create policy "anon read app_settings" on app_settings for select using (true);
create policy "anon read app_questions" on app_questions for select using (true);
revoke insert, update, delete on app_settings from anon, authenticated;
revoke insert, update, delete on app_questions from anon, authenticated;

-- 3. Демо-входы admin/admin и povar/povar больше не нужны
delete from app_users where lower(login) in ('admin', 'povar');

select 'Шаг 2б готов: таблицы закрыты' as result;
