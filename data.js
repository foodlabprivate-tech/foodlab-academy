(function () {
// Слой данных академии.
// Работает в двух режимах:
//   local    — всё в localStorage этого браузера (по умолчанию, без настройки);
//   supabase — REST-запросы к вашему проекту Supabase, данные видны со всех устройств.
// Режим переключается вводом URL и anon-ключа в админке (Настройки → База данных).
// Схема таблиц лежит в supabase-schema.sql.

const CFG_KEY = 'foodlab-db-config';
const LS = {
  users: 'foodlab-users',
  results: 'foodlab-results',
  settings: 'foodlab-settings',
  questions: 'foodlab-questions',
  session: 'foodlab-session'
};

const DEFAULT_SETTINGS = {
  threshold: 80,
  instantFeedback: true,
  retakeDays: 90,
  quota: { bf: 3, bfv: 2, hyg: 3, pizza: 3, pasta: 2, coffee: 2, agg: 3, sop: 3, oos: 3, wo: 3 }
};

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) { return fallback; }
}

function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
}

// Настройка базы сначала берётся из db-config.js рядом с сайтом — так общая
// база работает у всех сотрудников сразу, без ручного ввода на каждом устройстве.
// Значения, введённые в админке на этом устройстве, имеют приоритет.
function getConfig() {
  const local = read(CFG_KEY, null);
  if (local && local.mode === 'supabase' && local.url && local.key) return local;
  // Локальный режим перебивает preset только если админ выбрал его осознанно
  // (кнопка «Отключить базу» ставит pinned). Иначе сотрудник, у которого в
  // браузере когда-то осел локальный режим, не нашёл бы ни кодов, ни результатов.
  if (local && local.mode === 'local' && local.pinned) return local;
  const preset = window.FL_DB_PRESET;
  if (preset && preset.url && preset.key) {
    return { mode: 'supabase', url: preset.url, key: preset.key };
  }
  return local || { mode: 'local', url: '', key: '' };
}

function setConfig(cfg) {
  write(CFG_KEY, cfg);
}

function isRemote() {
  const c = getConfig();
  return c.mode === 'supabase' && !!c.url && !!c.key;
}

async function rest(path, options) {
  const c = getConfig();
  const base = c.url.trim().replace(/\/rest\/v1.*$/, '').replace(/\/+$/, '');
  let res;
  try {
  res = await fetch(base + '/rest/v1/' + path, Object.assign({
    headers: {
      apikey: c.key,
      Authorization: 'Bearer ' + c.key,
      'Content-Type': 'application/json',
      Prefer: 'return=representation'
    }
  }, options || {}));
  } catch (e) {
    throw new Error('Нет связи с базой Supabase (' + base + '). Проверьте: 1) проект в Supabase не на паузе (Dashboard → Restore project); 2) адрес в Настройках вида https://xxxx.supabase.co; 3) сеть/VPN — провайдер может блокировать supabase.co.');
  }
  if (!res.ok) {
    const raw = await res.text();
    let msg = raw;
    try { const j = JSON.parse(raw); msg = j.message || j.hint || raw; } catch (e) {}
    if (res.status === 409 || /duplicate key|23505/.test(raw)) throw new Error('Такой логин уже есть — придумайте другой');
    if (/column .* does not exist|Could not find the '(\w+)' column/i.test(raw)) throw new Error('В базе не хватает колонки. Выполните заново supabase-schema.sql в Supabase (SQL Editor). ' + msg);
    if (res.status === 401 || res.status === 403) throw new Error('База не пустила запрос: проверьте anon-ключ и политики в Supabase');
    throw new Error('База ответила ' + res.status + ': ' + String(msg).slice(0, 200));
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

// ── Защищённые функции базы (RPC) ─────────────────────────────────────────
async function rpc(name, args) {
  return await rest('rpc/' + name, { method: 'POST', body: JSON.stringify(args || {}) });
}

// Пропуск от базы: нужен для личных данных. Если шаг 1 SQL ещё не выполнен —
// вход работает по-старому, просто без пропуска.
async function fetchToken(loginName, passHash) {
  if (!isRemote()) return '';
  try {
    const r = await rpc('fl_login', { p_login: loginName, p_pass: passHash });
    return (r && r.token) || '';
  } catch (e) { return ''; }
}

// Вызов защищённой функции: ошибка из базы превращается в исключение,
// устаревший пропуск — в выход на экран входа
async function call(name, args) {
  const s = session();
  const r = await rpc(name, Object.assign({ p_token: (s && s.token) || '' }, args || {}));
  if (r && !Array.isArray(r) && r.error) {
    if (r.error === 'session') {
      try { localStorage.removeItem(LS.session); } catch (e) {}
      throw new Error('Сессия устарела — войдите на сайт заново');
    }
    throw new Error(r.error);
  }
  return r;
}

async function privateList() {
  const s = session();
  if (!s || !s.token) return { error: 'session' };
  const r = await rpc('fl_private_list', { p_token: s.token });
  return Array.isArray(r) ? { rows: r } : (r || { error: 'session' });
}

async function privateSave(userId, data) {
  const s = session();
  if (!s || !s.token) return { error: 'session' };
  return await rpc('fl_private_save', { p_token: s.token, p_user_id: userId, p_data: data });
}

async function testConnection() {
  await rest('app_settings?select=id&limit=1');
  return true;
}

// ── Пароли ────────────────────────────────────────────────────────────────
// Хэш вместо открытого пароля: в базе пароли не лежат в читаемом виде.
async function hash(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('foodlab:' + text));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

// ── Сотрудники ────────────────────────────────────────────────────────────
async function listUsers() {
  if (isRemote()) return await call('fl_users_list');
  return read(LS.users, []);
}

async function saveUser(user) {
  if (isRemote()) return await call('fl_user_save', { p_data: user });
  if (!user.id && user.login) {
    const same = await findUser(user.login);
    if (same) throw new Error('Логин «' + user.login + '» уже занят (' + same.name + ')');
  }
  const users = read(LS.users, []);
  if (user.id) {
    const i = users.findIndex(u => u.id === user.id);
    if (i >= 0) users[i] = Object.assign({}, users[i], user);
  } else {
    user.id = 'u' + Date.now() + Math.floor(Math.random() * 1000);
    users.push(user);
  }
  write(LS.users, users);
  return user;
}

async function deleteUser(id) {
  if (isRemote()) return await call('fl_user_delete', { p_id: id });
  write(LS.users, read(LS.users, []).filter(u => u.id !== id));
}

async function findUser(login) {
  const users = await listUsers();
  const l = String(login).trim().toLowerCase();
  return users.find(u => String(u.login || '').toLowerCase() === l) || null;
}

// Первый запуск: заводим админа и тестового повара, чтобы было чем войти
// и чем проверить сотрудничий режим. Оба пароля меняются в админке.
async function ensureAdmin() {
  // В общей базе демо-входов нет: первый администратор заводится в Supabase
  if (isRemote()) return;
  // Проверяем каждый демо-аккаунт отдельно: база могла быть заведена раньше,
  // чем в список добавили второго пользователя
  if (!(await findUser('admin'))) {
    await saveUser({
      login: 'admin', name: 'Администратор', role: 'admin',
      position: 'Администратор', pass: await hash('admin'), active: true, invite: ''
    });
  }
  if (!(await findUser('povar'))) {
    await saveUser({
      login: 'povar', name: 'Повар Тестовый', role: 'employee',
      position: '', pass: await hash('povar'), active: true, invite: ''
    });
  }
}

// ── Коды приглашения ───────────────────────────────────────────────────────
// Сотрудник заводится без пароля: администратор отдаёт ему одноразовый код,
// по коду человек сам задаёт себе пароль при первом входе.
const INVITE_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // без похожих символов

function genInvite() {
  let s = '';
  for (let i = 0; i < 6; i++) s += INVITE_ABC[Math.floor(Math.random() * INVITE_ABC.length)];
  return s;
}

async function findByInvite(code) {
  const c = String(code).trim().toUpperCase();
  if (!c) return null;
  const users = await listUsers();
  return users.find(u => String(u.invite || '').toUpperCase() === c) || null;
}

// Активация: код обменивается на пароль и сгорает
async function activate(code, password) {
  if (isRemote()) {
    if (!password || password.length < 4) return { error: 'Пароль короче 4 символов' };
    const r = await rpc('fl_activate', { p_code: String(code).trim(), p_pass: await hash(password) });
    if (!r || r.error) return { error: (r && r.error) || 'Код не найден' };
    const s = Object.assign({}, r.user, { token: r.token });
    setSession(s);
    return { user: s };
  }
  const user = await findByInvite(code);
  if (!user) {
    const users = await listUsers();
    const anyCode = users.some(u => String(u.invite || '').trim());
    if (!anyCode) return { error: 'Активных кодов в базе нет — попросите администратора выдать код' };
    return { error: 'Код не найден' };
  }
  if (user.active === false) return { error: 'Доступ отключён' };
  if (!password || password.length < 4) return { error: 'Пароль короче 4 символов' };
  const pass = await hash(password);
  await saveUser({ id: user.id, name: user.name, login: user.login, role: user.role, position: user.position, pass: pass, invite: '' });
  const s = { id: user.id, login: user.login, name: user.name, role: user.role, position: user.position, location: user.location || '', avatar: user.avatar || '' };
  s.token = await fetchToken(user.login, pass);
  setSession(s);
  return { user: s };
}

// ── Сессия ────────────────────────────────────────────────────────────────
function session() {
  const s = read(LS.session, null);
  // В общей базе без пропуска данные не открываются — такой вход считаем устаревшим
  if (s && isRemote() && !s.token) return null;
  return s;
}
function setSession(s) { write(LS.session, s); }
function clearSession() {
  const s = session();
  if (s && s.token && isRemote()) { rpc('fl_logout', { p_token: s.token }).catch(function () {}); }
  try { localStorage.removeItem(LS.session); } catch (e) {}
}

async function login(loginName, password) {
  if (isRemote()) {
    const r = await rpc('fl_login', { p_login: String(loginName).trim(), p_pass: await hash(password) });
    if (!r || r.error) return { error: (r && r.error) || 'Неверный пароль' };
    const s = Object.assign({}, r.user, { token: r.token });
    setSession(s);
    return { user: s };
  }
  await ensureAdmin();
  const user = await findUser(loginName);
  if (!user) return { error: 'Пользователь не найден' };
  if (user.active === false) return { error: 'Доступ отключён' };
  const passHash = await hash(password);
  if (user.pass !== passHash) return { error: 'Неверный пароль' };
  const s = { id: user.id, login: user.login, name: user.name, role: user.role, position: user.position, location: user.location || '', avatar: user.avatar || '' };
  s.token = await fetchToken(user.login, passHash);
  setSession(s);
  return { user: s };
}

// ── Результаты ────────────────────────────────────────────────────────────
async function listResults() {
  if (isRemote()) return await call('fl_results_list');
  return read(LS.results, []).slice().sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
}

async function saveResult(result) {
  const row = Object.assign({ created_at: new Date().toISOString() }, result);
  if (isRemote()) return await call('fl_result_save', { p_data: row });
  const list = read(LS.results, []);
  row.id = 'r' + Date.now() + Math.floor(Math.random() * 1000);
  list.push(row);
  write(LS.results, list);
  return row;
}

async function deleteResult(id) {
  if (isRemote()) return await call('fl_result_delete', { p_id: id });
  write(LS.results, read(LS.results, []).filter(r => r.id !== id));
}

// ── Настройки теста ───────────────────────────────────────────────────────
async function getSettings() {
  if (isRemote()) {
    const rows = await rest('app_settings?select=*&id=eq.1');
    if (rows && rows[0] && rows[0].data) return Object.assign({}, DEFAULT_SETTINGS, rows[0].data);
    return Object.assign({}, DEFAULT_SETTINGS);
  }
  return Object.assign({}, DEFAULT_SETTINGS, read(LS.settings, {}));
}

async function saveSettings(settings) {
  if (isRemote()) {
    await call('fl_settings_save', { p_data: settings });
    return settings;
  }
  write(LS.settings, settings);
  return settings;
}

// ── Правки вопросов из админки ────────────────────────────────────────────
// Базовый банк живёт в коде теста; здесь только изменения:
// { edited: {id: {...}}, added: [...], removed: [id] }
async function getQuestionPatch() {
  if (isRemote()) {
    const rows = await rest('app_questions?select=*&id=eq.1');
    if (rows && rows[0] && rows[0].data) return rows[0].data;
    return { edited: {}, added: [], removed: [] };
  }
  return read(LS.questions, { edited: {}, added: [], removed: [] });
}

async function saveQuestionPatch(patch) {
  if (isRemote()) {
    await call('fl_questions_save', { p_data: patch });
    return patch;
  }
  write(LS.questions, patch);
  return patch;
}

const ROLES = { employee: 'Сотрудник', sous: 'Су-шеф', admin: 'Администратор' };
const LOCATIONS = ['Убуд', 'Чангу', 'Улувату'];
const POSITIONS = ['Шеф-повар', 'Су-шеф', 'CDP (старший повар)', 'Commis (повар)', 'Повар-стажёр', 'Повар', 'Line Cook', 'Старший смены', 'Повар станции', 'Сборщик', 'Стюард', 'Кассир', 'Официант', 'Закупщик', 'HR-менеджер', 'Менеджер по автоматизации', 'Тренер-аудитор', 'Руководитель производства', 'Помощник управляющего', 'Управляющий', 'Менеджер'];
// Кто видит папку HR-менеджера: админы, су-шефы, шеф-повар и HR
function canSeeHr(u) {
  return !!u && (u.role === 'admin' || u.role === 'sous' || ['Шеф-повар', 'Су-шеф', 'HR-менеджер', 'Старший смены', 'Тренер-аудитор', 'Руководитель производства'].indexOf(u.position) >= 0);
}

window.FL_DB = {
  getConfig: getConfig, setConfig: setConfig, isRemote: isRemote, testConnection: testConnection,
  hash: hash, listUsers: listUsers, saveUser: saveUser, deleteUser: deleteUser, findUser: findUser,
  ensureAdmin: ensureAdmin, session: session, setSession: setSession, clearSession: clearSession,
  login: login, genInvite: genInvite, findByInvite: findByInvite, activate: activate,
  listResults: listResults, saveResult: saveResult, deleteResult: deleteResult,
  getSettings: getSettings, saveSettings: saveSettings,
  getQuestionPatch: getQuestionPatch, saveQuestionPatch: saveQuestionPatch,
  privateList: privateList, privateSave: privateSave,
  ROLES: ROLES, POSITIONS: POSITIONS, LOCATIONS: LOCATIONS, canSeeHr: canSeeHr, DEFAULT_SETTINGS: DEFAULT_SETTINGS
};
})();
