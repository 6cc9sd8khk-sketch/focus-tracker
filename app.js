import { CONFIG } from './config.js?v=3';

/* ==========================================================================
   Утилиты
   ========================================================================== */

const $ = (sel, el = document) => el.querySelector(sel);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
  const r = (Math.random() * 16) | 0;
  return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
}));

const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
const todayISO = () => iso(new Date());
const wdIdx = (s) => (parse(s).getDay() + 6) % 7; // 0 = Пн
const weekStart = (s) => addDays(s, -wdIdx(s));
const range7 = (ws) => Array.from({ length: 7 }, (_, i) => addDays(ws, i));

const WD_SHORT = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const WD_LONG = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
const WD_ACC = ['понедельник', 'вторник', 'среду', 'четверг', 'пятницу', 'субботу', 'воскресенье'];
const MONTHS_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];

const COLORS = ['#0a84ff', '#30d158', '#5e5ce6', '#ff9f0a', '#ff375f', '#64d2ff', '#ffd60a', '#bf5af2'];
const color = (i) => COLORS[((i % COLORS.length) + COLORS.length) % COLORS.length];

function plural(n, one, few, many) {
  const a = Math.abs(n) % 100, b = a % 10;
  if (a > 10 && a < 20) return many;
  if (b > 1 && b < 5) return few;
  if (b === 1) return one;
  return many;
}

function weekNumber(s) {
  const d = parse(s);
  d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
  const w1 = new Date(d.getFullYear(), 0, 4);
  return 1 + Math.round(((d - w1) / 86400000 - 3 + ((w1.getDay() + 6) % 7)) / 7);
}

const dayMonth = (s) => { const d = parse(s); return `${d.getDate()} ${MONTHS_GEN[d.getMonth()]}`; };

function weekRange(ws) {
  const a = parse(ws), b = parse(addDays(ws, 6));
  return a.getMonth() === b.getMonth()
    ? `${a.getDate()}–${b.getDate()} ${MONTHS_GEN[b.getMonth()]}`
    : `${a.getDate()} ${MONTHS_GEN[a.getMonth()]} – ${b.getDate()} ${MONTHS_GEN[b.getMonth()]}`;
}

function relDay(s) {
  if (s === S.today) return 'Сегодня';
  if (s === addDays(S.today, 1)) return 'Завтра';
  if (s === addDays(S.today, -1)) return 'Вчера';
  return `${WD_SHORT[wdIdx(s)]}, ${dayMonth(s)}`;
}

function weekdaysLabel(arr) {
  const w = [...arr].sort((a, b) => a - b);
  if (w.length === 7) return 'Каждый день';
  if (w.length === 5 && w.join() === '0,1,2,3,4') return 'По будням';
  if (w.length === 2 && w.join() === '5,6') return 'По выходным';
  return w.map((i) => WD_SHORT[i]).join(', ');
}

/* ---------- Иконки ---------- */

const svg = (p) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I = {
  week: svg('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/>'),
  inbox: svg('<path d="M3.5 13.5 6.1 6.3A2 2 0 0 1 8 5h8a2 2 0 0 1 1.9 1.3l2.6 7.2V18a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/><path d="M3.5 13.5h5l1.2 2.5h4.6l1.2-2.5h5"/>'),
  repeat: svg('<path d="m17 2.5 3 3-3 3"/><path d="M4 11V9.5a4 4 0 0 1 4-4h12"/><path d="m7 21.5-3-3 3-3"/><path d="M20 13v1.5a4 4 0 0 1-4 4H4"/>'),
  stats: svg('<path d="M5 20v-6M12 20V5M19 20v-10"/>'),
  folder: svg('<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  check: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  left: svg('<path d="m15 5-7 7 7 7"/>'),
  right: svg('<path d="m9 5 7 7-7 7"/>'),
  logout: svg('<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="m10 16-4-4 4-4M6 12h10"/>'),
  carry: svg('<path d="M4 7h11a5 5 0 0 1 0 10h-3"/><path d="m8 3-4 4 4 4"/>'),
  forward: svg('<path d="M20 7H9a5 5 0 0 0 0 10h3"/><path d="m16 3 4 4-4 4"/>'),
  note: svg('<path d="M5 6h14M5 11h14M5 16h9"/>'),
  x: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  key: svg('<circle cx="8" cy="15" r="4"/><path d="m10.8 12.2 8.7-8.7M16 7l3 3M13.5 9.5l2 2"/>'),
  more: svg('<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>'),
};

/* ==========================================================================
   Хранилище: Supabase или локальный демо-режим
   ========================================================================== */

function makeSupabase(url, key) {
  const sb = window.supabase.createClient(url, key, {
    auth: { persistSession: true, autoRefreshToken: true, storageKey: 'focus.auth' },
  });

  async function selectAll(table) {
    const out = [];
    const size = 1000;
    for (let from = 0; ; from += size) {
      const { data, error } = await sb.from(table).select('*')
        .order('created_at', { ascending: true }).order('id', { ascending: true })
        .range(from, from + size - 1);
      if (error) throw error;
      out.push(...data);
      if (data.length < size) break;
    }
    return out;
  }

  return {
    kind: 'supabase',
    async session() { const { data } = await sb.auth.getSession(); return data.session; },
    async signIn(email, password) {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
    },
    async signOut() { await sb.auth.signOut(); },
    async changePassword(password) {
      const { error } = await sb.auth.updateUser({ password });
      if (error) throw error;
    },
    async loadAll() {
      const [tasks, projects, recurring] = await Promise.all([selectAll('tasks'), selectAll('projects'), selectAll('recurring')]);
      return { tasks, projects, recurring };
    },
    async insert(table, rows) {
      const { error } = await sb.from(table).insert(rows);
      if (error) throw error;
    },
    async update(table, id, patch, match) {
      let q = sb.from(table).update(patch).eq('id', id);
      if (match) for (const [k, v] of Object.entries(match)) q = q.eq(k, v);
      const { data, error } = await q.select('id');
      if (error) throw error;
      return data.length > 0;
    },
    async remove(table, ids) {
      if (!ids.length) return;
      const { error } = await sb.from(table).delete().in('id', ids);
      if (error) throw error;
    },
    async insertIgnore(table, rows, onConflict) {
      const { data, error } = await sb.from(table).upsert(rows, { onConflict, ignoreDuplicates: true }).select();
      if (error) throw error;
      return data || [];
    },
  };
}

function makeLocal() {
  const KEY = 'focus.demo.v1';
  const empty = () => ({ tasks: [], projects: [], recurring: [] });
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || empty(); } catch { return empty(); } };
  const write = (db) => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* приватный режим */ } };

  return {
    kind: 'local',
    async session() { return { user: { email: 'демо-режим' } }; },
    async signIn() {},
    async signOut() { try { localStorage.removeItem('focus.mode'); } catch { /* */ } },
    async changePassword() {},
    async loadAll() { return read(); },
    async insert(table, rows) { const db = read(); db[table].push(...rows); write(db); },
    async update(table, id, patch, match) {
      const db = read();
      const row = db[table].find((r) => r.id === id);
      if (!row) return false;
      if (match) for (const [k, v] of Object.entries(match)) if (row[k] !== v) return false;
      Object.assign(row, patch);
      write(db);
      return true;
    },
    async remove(table, ids) { const db = read(); db[table] = db[table].filter((r) => !ids.includes(r.id)); write(db); },
    async insertIgnore(table, rows) {
      const db = read();
      const out = [];
      for (const r of rows) {
        if (db.tasks.some((t) => t.recurring_id === r.recurring_id && t.original_date === r.original_date)) continue;
        db.tasks.push(r);
        out.push(r);
      }
      write(db);
      return out;
    },
    seed(data) { write(data); },
    isEmpty() { const db = read(); return !db.tasks.length && !db.projects.length; },
  };
}

/* ==========================================================================
   Состояние
   ========================================================================== */

const prefs = (() => { try { return JSON.parse(localStorage.getItem('focus.prefs')) || {}; } catch { return {}; } })();
const savePrefs = () => { try { localStorage.setItem('focus.prefs', JSON.stringify({ mode: S.mode })); } catch { /* */ } };

const S = {
  screen: 'boot',       // boot | setup | login | app
  tasks: [],
  projects: [],
  recurring: [],
  view: 'week',         // week | inbox | recurring | stats | project | projects
  mode: prefs.mode === 'board' ? 'board' : 'day',
  today: todayISO(),
  selected: todayISO(),
  week: weekStart(todayISO()),
  project: null,
  ed: null,             // редактор задачи
  rf: null,             // форма повтора
  addingProject: false,
  email: '',
  loginError: '',
};

let api = null;

/** Состояние перетаскивания (см. раздел «Перетаскивание»). Пока тянем, перерисовку откладываем. */
const DRAG = { on: false, pending: false };

const byId = (arr, id) => arr.find((x) => x.id === id);
const project = (id) => (id ? byId(S.projects, id) : null);

function normalize(t) {
  t.slips = Array.isArray(t.slips) ? t.slips : [];
  t.notes = t.notes || '';
  t.carry_count = t.carry_count || 0;
  t.sort = Number(t.sort) || 0;
  return t;
}

/* ---------- Выборки ---------- */

const orderTasks = (a, b) => (a.status === 'done') - (b.status === 'done') || a.sort - b.sort;
const tasksOn = (d) => S.tasks.filter((t) => t.date === d && (t.status === 'open' || t.status === 'done')).sort(orderTasks);
const missedOn = (d) => S.tasks.filter((t) => t.status === 'missed' && t.date === d);
const slippedFrom = (d) => S.tasks.filter((t) => !t.recurring_id && t.status !== 'cancelled' && t.date !== d && t.slips.includes(d));
const inbox = () => S.tasks.filter((t) => t.status === 'open' && !t.date).sort((a, b) => b.sort - a.sort);
const openTasks = () => S.tasks.filter((t) => t.status === 'open');

function dayStats(d) {
  let done = 0, slipped = 0, open = 0;
  for (const t of S.tasks) {
    if (t.status === 'cancelled') continue;
    if (t.date === d && t.status === 'done') done++;
    if (t.date === d && t.status === 'open') open++;
    if (t.slips.includes(d)) slipped++;
  }
  return { done, slipped, open, total: done + slipped + open };
}

/** Итоги недели. upto — индекс последнего учитываемого дня (0..6). */
function weekAgg(ws, upto = 6) {
  let done = 0, slipped = 0, open = 0;
  const days = range7(ws).map((d, i) => {
    const counted = i <= upto && d <= S.today;
    const st = counted ? dayStats(d) : { done: 0, slipped: 0, open: 0, total: 0 };
    if (counted) { done += st.done; slipped += st.slipped; open += st.open; }
    return { d, ...st };
  });
  const base = done + slipped;
  return { done, slipped, open, days, k: base ? slipped / base : null };
}

/* ==========================================================================
   Действия
   ========================================================================== */

async function persist(fn) {
  try {
    return await fn();
  } catch (e) {
    console.error(e);
    toast('Не удалось сохранить. Проверь интернет — данные обновятся.');
    setTimeout(() => reload().then(render), 1200);
    return undefined;
  }
}

function newTask(fields) {
  return {
    id: uid(),
    title: '',
    notes: '',
    project_id: null,
    date: null,
    original_date: null,
    recurring_id: null,
    status: 'open',
    done_at: null,
    carry_count: 0,
    slips: [],
    sort: Date.now(),
    created_at: new Date().toISOString(),
    ...fields,
  };
}

async function addTask({ title, date = null, project_id = null }) {
  title = title.trim();
  if (!title) return;
  if (date && date < S.today) { toast('Нельзя поставить задачу на прошедший день'); return; }
  const t = newTask({ title, date, original_date: date, project_id });
  S.tasks.push(t);
  render();
  await persist(() => api.insert('tasks', [t]));
}

async function patchTask(id, patch) {
  const t = byId(S.tasks, id);
  if (!t) return;
  Object.assign(t, patch);
  render();
  await persist(() => api.update('tasks', id, patch));
}

async function toggleDone(id) {
  const t = byId(S.tasks, id);
  if (!t) return;
  if (t.status === 'done') {
    await patchTask(id, { status: 'open', done_at: null });
  } else {
    const patch = { status: 'done', done_at: new Date().toISOString() };
    if (!t.date || (t.date > S.today && !t.recurring_id)) patch.date = S.today;
    if (!t.original_date) patch.original_date = patch.date || t.date;
    await patchTask(id, patch);
  }
}

async function moveTask(id, date) {
  const t = byId(S.tasks, id);
  if (!t || t.date === date) return;
  if (date && date < S.today) { toast('Нельзя перенести на прошедший день'); return; }
  const patch = { date };
  if (date && !t.original_date) patch.original_date = date;
  if (t.status === 'done' && date) patch.status = 'done';
  await patchTask(id, patch);
  if (date) toast(`Перенесено: ${relDay(date).toLowerCase()}`);
  else toast('Перенесено во Входящие');
}

/** Последнее место в дне: новая задача встаёт в конец списка. */
function endSort(date, skipId) {
  const others = S.tasks.filter((x) => x.status === 'open' && x.date === date && x.id !== skipId);
  return others.length ? Math.max(...others.map((x) => x.sort)) + SORT_STEP : Date.now();
}

/** Пропущенный повтор снова в работе — на выбранный день (или во Входящие). */
async function reviveTask(id, date, quiet = false) {
  const t = byId(S.tasks, id);
  if (!t || t.status !== 'missed') return;
  if (date && date < S.today) { toast('Нельзя перенести на прошедший день'); return; }
  await patchTask(id, { status: 'open', date, sort: endSort(date, id), carry_count: t.carry_count + 1 });
  if (!quiet) toast(date ? `Перенесено: ${relDay(date).toLowerCase()}` : 'Перенесено во Входящие');
}

/** Все пропущенные задачи дня — на сегодня. */
async function reviveDay(d) {
  const list = missedOn(d);
  if (!list.length) return;
  let sort = endSort(S.today);
  for (const t of list) { Object.assign(t, { status: 'open', date: S.today, sort, carry_count: t.carry_count + 1 }); sort += SORT_STEP; }
  render();
  await persist(() => Promise.all(list.map((t) => api.update('tasks', t.id, { status: 'open', date: t.date, sort: t.sort, carry_count: t.carry_count }))));
  toast(`На сегодня: ${list.length} ${plural(list.length, 'задача', 'задачи', 'задач')}`);
}

async function deleteTask(id) {
  const t = byId(S.tasks, id);
  if (!t) return;
  if (t.recurring_id) {
    // Экземпляр повтора не удаляем, а отменяем — иначе он появится снова.
    await patchTask(id, { status: 'cancelled' });
  } else {
    S.tasks = S.tasks.filter((x) => x.id !== id);
    render();
    await persist(() => api.remove('tasks', [id]));
  }
}

/* ---------- Проекты ---------- */

async function addProject(name) {
  name = name.trim();
  if (!name) return;
  const p = { id: uid(), name, color: S.projects.length % COLORS.length, created_at: new Date().toISOString() };
  S.projects.push(p);
  S.view = 'project';
  S.project = p.id;
  render();
  await persist(() => api.insert('projects', [p]));
}

async function patchProject(id, patch) {
  const p = project(id);
  if (!p) return;
  Object.assign(p, patch);
  render();
  await persist(() => api.update('projects', id, patch));
}

async function deleteProject(id) {
  const p = project(id);
  if (!p || !confirm(`Удалить проект «${p.name}»? Задачи останутся, просто без проекта.`)) return;
  S.projects = S.projects.filter((x) => x.id !== id);
  for (const t of S.tasks) if (t.project_id === id) t.project_id = null;
  for (const r of S.recurring) if (r.project_id === id) r.project_id = null;
  S.view = 'week';
  render();
  await persist(() => api.remove('projects', [id]));
}

/* ---------- Повторы ---------- */

/** Создаёт экземпляры повторяющихся задач на сегодня и будущие дни видимой недели. */
/** Последний день текущей недели: дальше повторы не создаются, а только показываются. */
const horizon = () => addDays(weekStart(S.today), 6);

/** Экземпляр повтора, который никто не трогал: его можно безопасно убрать и создать заново. */
const untouchedInstance = (t) => t.recurring_id && t.status === 'open' && t.date === t.original_date && !t.notes && !t.carry_count;

/** Будущие повторы за пределами текущей недели — только превью, в базе их нет. */
function previewsOn(d) {
  if (d <= horizon()) return [];
  return S.recurring.filter((r) => r.active && r.weekdays.includes(wdIdx(d)) && d >= r.start_date
    && !S.tasks.some((t) => t.recurring_id === r.id && t.original_date === d));
}

/** Открытые задачи проекта: повтор показываем одной строкой — ближайшим экземпляром. */
function projectOpen(pid) {
  const seen = new Set();
  return S.tasks.filter((t) => t.project_id === pid && t.status === 'open')
    .sort((a, b) => (a.date || '9999') < (b.date || '9999') ? -1 : (a.date || '9999') > (b.date || '9999') ? 1 : a.sort - b.sort)
    .filter((t) => {
      if (!t.recurring_id) return true;
      if (seen.has(t.recurring_id)) return false;
      seen.add(t.recurring_id);
      return true;
    });
}

async function ensureRecurring() {
  const dates = new Set();
  for (const d of range7(weekStart(S.today))) if (d >= S.today) dates.add(d);

  const rows = [];
  for (const r of S.recurring) {
    if (!r.active) continue;
    for (const d of dates) {
      if (d < r.start_date) continue;
      if (!r.weekdays.includes(wdIdx(d))) continue;
      if (S.tasks.some((t) => t.recurring_id === r.id && t.original_date === d)) continue;
      rows.push(newTask({ title: r.title, project_id: r.project_id, date: d, original_date: d, recurring_id: r.id, sort: Date.parse(r.created_at) || 0 }));
    }
  }
  if (!rows.length) return;
  const inserted = await persist(() => api.insertIgnore('tasks', rows, 'recurring_id,original_date'));
  if (inserted) {
    for (const t of inserted) if (!byId(S.tasks, t.id)) S.tasks.push(normalize(t));
    if (inserted.length < rows.length) await reload(); // часть уже создало другое устройство
  }
}

async function removeFutureInstances(ruleId) {
  const ids = S.tasks.filter((t) => t.recurring_id === ruleId && t.status === 'open' && t.date && t.date >= S.today).map((t) => t.id);
  S.tasks = S.tasks.filter((t) => !ids.includes(t.id));
  await persist(() => api.remove('tasks', ids));
}

async function saveRule() {
  const f = S.rf;
  const title = ($('#rf-title')?.value || '').trim();
  if (!title) { toast('Назови задачу'); return; }
  if (!f.weekdays.length) { toast('Выбери хотя бы один день недели'); return; }
  const weekdays = [...f.weekdays].sort((a, b) => a - b);

  if (f.id) {
    const r = byId(S.recurring, f.id);
    const patch = { title, weekdays, project_id: f.project_id };
    Object.assign(r, patch);
    await persist(() => api.update('recurring', r.id, patch));
    await removeFutureInstances(r.id);
  } else {
    if (S.recurring.some((x) => x.title.trim().toLowerCase() === title.toLowerCase())) {
      toast('Такой повтор уже есть — его можно изменить в списке ниже');
      return;
    }
    const r = { id: uid(), title, weekdays, project_id: f.project_id, start_date: S.today, active: true, created_at: new Date().toISOString() };
    S.recurring.push(r);
    await persist(() => api.insert('recurring', [r]));
  }
  S.rf = blankRule();
  await ensureRecurring();
  render();
  toast('Повтор сохранён');
}

async function toggleRule(id) {
  const r = byId(S.recurring, id);
  if (!r) return;
  r.active = !r.active;
  render();
  await persist(() => api.update('recurring', id, { active: r.active }));
  if (!r.active) await removeFutureInstances(id);
  await ensureRecurring();
  render();
}

async function deleteRule(id) {
  const r = byId(S.recurring, id);
  if (!r || !confirm(`Удалить повтор «${r.title}»? Уже выполненные задачи останутся в статистике.`)) return;
  await removeFutureInstances(id);
  S.recurring = S.recurring.filter((x) => x.id !== id);
  if (S.rf?.id === id) S.rf = blankRule();
  render();
  await persist(() => api.remove('recurring', [id]));
}

const blankRule = () => ({ id: null, title: '', weekdays: [], project_id: null });

/* ---------- Ежедневное обслуживание: переносы ---------- */

let maintaining = false;

async function maintain() {
  if (maintaining) return;
  maintaining = true;
  try {
    S.today = todayISO();
    const today = S.today;
    let conflict = false;

    const overdue = S.tasks.filter((t) => t.status === 'open' && t.date && t.date < today);
    for (const t of overdue) {
      const old = t.date;
      let patch;
      if (t.recurring_id) {
        patch = { status: 'missed', slips: [...t.slips, old] };
      } else {
        const days = [];
        for (let d = old; d < today; d = addDays(d, 1)) days.push(d);
        patch = { date: today, carry_count: t.carry_count + days.length, slips: [...t.slips, ...days] };
      }
      Object.assign(t, patch);
      // Условие по старой дате защищает от двойного переноса с двух устройств.
      const ok = await persist(() => api.update('tasks', t.id, patch, { date: old, status: 'open' }));
      if (ok === false) conflict = true;
    }
    if (conflict) await reload();

    // Раньше повторы создавались на каждую пролистанную неделю — убираем лишние копии.
    const extra = S.tasks.filter((t) => untouchedInstance(t) && t.date > horizon()).map((t) => t.id);
    if (extra.length) {
      S.tasks = S.tasks.filter((t) => !extra.includes(t.id));
      await persist(() => api.remove('tasks', extra));
    }
    await ensureRecurring();
  } finally {
    maintaining = false;
  }
}

async function reload() {
  const data = await api.loadAll();
  S.tasks = data.tasks.map(normalize);
  S.projects = data.projects;
  S.recurring = data.recurring.map((r) => ({ ...r, weekdays: r.weekdays || [] }));
}

/* ==========================================================================
   Морфинг DOM и анимации
   Вместо полной перерисовки обновляем только изменившиеся узлы — так
   работают CSS-переходы (металл в капсулах, линза дня, галочки).
   ========================================================================== */

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const SPRING = 'cubic-bezier(0.22, 1, 0.36, 1)';
const keyOf = (n) => (n.nodeType === 1 ? n.getAttribute('data-key') : null);
const isFx = (n) => n.nodeType === 1 && n.classList.contains('fx');
const nextReal = (n) => { while (n && isFx(n)) n = n.nextSibling; return n; };
const flippable = (n) => { const k = keyOf(n); return !!k && !k.startsWith('d:') && !k.startsWith('c:'); };

function morph(target, html, removed = null) {
  const tpl = document.createElement('template');
  tpl.innerHTML = html;
  patchChildren(target, tpl.content, removed);
}

function patchChildren(from, to, removed) {
  const keyed = new Map();
  const loose = [];
  for (let c = from.firstChild; c; c = c.nextSibling) {
    if (isFx(c)) continue;
    const k = keyOf(c);
    if (k) keyed.set(k, c); else loose.push(c);
  }
  let li = 0;
  let cursor = nextReal(from.firstChild);
  for (const nc of Array.from(to.childNodes)) {
    const k = keyOf(nc);
    let match = null;
    if (k) {
      match = keyed.get(k) || null;
      if (match && match.nodeName !== nc.nodeName) match = null;
      if (match) keyed.delete(k);
    } else {
      for (let j = li; j < Math.min(loose.length, li + 4); j++) {
        if (loose[j].nodeName === nc.nodeName) { match = loose[j]; li = j + 1; break; }
      }
    }
    const node = match || nc;
    if (match) patchNode(match, nc, removed);
    if (node === cursor) cursor = nextReal(cursor.nextSibling);
    else from.insertBefore(node, cursor);
  }
  while (cursor) {
    const next = nextReal(cursor.nextSibling);
    if (removed && keyOf(cursor)) removed.push({ node: cursor, parent: from });
    from.removeChild(cursor);
    cursor = next;
  }
}

function patchNode(a, b, removed) {
  if (a.nodeType !== 1) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
  for (const at of Array.from(a.attributes)) if (!b.hasAttribute(at.name)) a.removeAttribute(at.name);
  for (const at of Array.from(b.attributes)) if (a.getAttribute(at.name) !== at.value) a.setAttribute(at.name, at.value);
  const tag = a.nodeName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') {
    if (a !== document.activeElement) {
      const v = tag === 'TEXTAREA' ? b.textContent : (b.getAttribute('value') ?? '');
      if (a.value !== v) a.value = v;
    }
    if (tag === 'TEXTAREA') return;
  }
  patchChildren(a, b, removed);
}

function measure(scope) {
  const m = new Map();
  scope.querySelectorAll('[data-key]').forEach((el) => { if (!isFx(el) && flippable(el)) m.set(keyOf(el), el.getBoundingClientRect()); });
  return m;
}

/** Плавно двигает строки на новые места, проявляет новые, растворяет удалённые. */
function playFlip(scope, first, removed) {
  let entering = 0;
  scope.querySelectorAll('[data-key]').forEach((el) => {
    if (isFx(el) || !flippable(el)) return;
    const a = first.get(keyOf(el));
    if (!a) {
      el.animate([{ opacity: 0, transform: 'translateY(-8px) scale(0.98)' }, { opacity: 1, transform: 'none' }],
        { duration: 460, easing: SPRING, delay: Math.min(entering++, 6) * 35, fill: 'backwards' });
      return;
    }
    const b = el.getBoundingClientRect();
    const dx = a.left - b.left, dy = a.top - b.top;
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
    el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 560, easing: SPRING });
  });
  for (const { node, parent } of removed) {
    const a = first.get(keyOf(node));
    if (!a || !parent.isConnected || !flippable(node)) continue;
    const p = parent.getBoundingClientRect();
    node.classList.add('fx');
    Object.assign(node.style, {
      position: 'absolute', left: `${a.left - p.left - parent.clientLeft}px`, top: `${a.top - p.top - parent.clientTop}px`,
      width: `${a.width}px`, height: `${a.height}px`, margin: '0', pointerEvents: 'none', zIndex: '2',
    });
    parent.appendChild(node);
    node.animate([{ opacity: 1, transform: 'none', filter: 'blur(0)' }, { opacity: 0, transform: 'translateY(-6px) scale(0.97)', filter: 'blur(3px)' }],
      { duration: 320, easing: 'ease-out', fill: 'forwards' }).onfinish = () => node.remove();
  }
}

/** Переход между экранами, неделями и днями. */
function playView(prev, ctx) {
  const content = $('.content');
  if (!content) return;
  const [pv, pp, pm, pw, psel] = prev ? prev.split('|') : [];
  const [v, p, m, w, sel] = ctx.split('|');
  const same = prev && pv === v && pp === p && pm === m;
  if (same && pw !== w) {
    const dir = w > pw ? 1 : -1;
    content.querySelectorAll('.strip, .day-panel, .board, .stats-body').forEach((el, i) => el.animate(
      [{ opacity: 0, transform: `translateX(${dir * 36}px)` }, { opacity: 1, transform: 'none' }],
      { duration: 520, delay: i * 40, easing: SPRING, fill: 'backwards' }));
    content.querySelectorAll('.page-head h1, .page-head .eyebrow').forEach((el) => el.animate(
      [{ opacity: 0.2 }, { opacity: 1 }], { duration: 400, easing: 'ease-out' }));
    countUp(content);
    return;
  }
  if (same && psel !== sel) {
    $('.day-panel')?.animate([{ opacity: 0, transform: 'translateY(8px)', filter: 'blur(4px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }],
      { duration: 420, easing: SPRING });
    return;
  }
  Array.from(content.children).forEach((el, i) => el.animate(
    [{ opacity: 0, transform: 'translateY(14px)', filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }],
    { duration: 640, delay: Math.min(i, 6) * 60, easing: SPRING, fill: 'backwards' }));
  countUp(content);
}

function countUp(scope) {
  scope.querySelectorAll('[data-count]').forEach((el) => {
    const to = Number(el.dataset.count);
    if (!Number.isFinite(to) || to === 0) return;
    const suffix = el.dataset.suffix || '';
    const t0 = performance.now(), dur = 1000;
    const step = (t) => {
      if (!el.isConnected) return;
      const k = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))) + suffix;
      if (k < 1) requestAnimationFrame(step);
    };
    el.textContent = `0${suffix}`;
    requestAnimationFrame(step);
  });
}

/** Галочка: тонкое кольцо от чекбокса и блик металла по строке и капсуле дня. */
function sheen(host, duration = 900, delay = 0) {
  const el = document.createElement('span');
  el.className = 'fx fx-sheen';
  host.appendChild(el);
  el.animate([{ transform: 'translateX(-120%)', opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: 'translateX(260%)', opacity: 0 }],
    { duration, delay, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'backwards' }).onfinish = () => el.remove();
}

function celebrate(rect, date, id) {
  if (reduceMotion.matches) return;
  const layer = $('#fx');
  const ring = document.createElement('span');
  ring.className = 'fx-ring';
  Object.assign(ring.style, { left: `${rect.left + rect.width / 2}px`, top: `${rect.top + rect.height / 2}px` });
  layer.appendChild(ring);
  ring.animate([{ transform: 'translate(-50%,-50%) scale(0.7)', opacity: 0.8 }, { transform: 'translate(-50%,-50%) scale(2.4)', opacity: 0 }],
    { duration: 800, easing: 'cubic-bezier(.16,1,.3,1)' }).onfinish = () => ring.remove();
  const row = id && document.querySelector(`[data-key="t:${id}"]`);
  if (row) sheen(row, 1000, 60);
  const vessel = date && document.querySelector(`[data-key="d:${date}"] .vessel`);
  if (vessel) sheen(vessel, 1300, 450);
}

/* ==========================================================================
   Рендер
   ========================================================================== */

let lastCtx = null;
const ctxKey = () => [S.view, S.view === 'project' ? S.project : '', S.view === 'week' ? S.mode : '', S.week,
  S.view === 'week' && S.mode === 'day' ? S.selected : ''].join('|');

function render() {
  if (DRAG.on) { DRAG.pending = true; return; }
  const root = $('#root');
  if (S.screen === 'setup' || S.screen === 'login') {
    const html = S.screen === 'setup' ? viewSetup() : viewLogin();
    if (root.dataset.screen !== S.screen) root.innerHTML = html; else morph(root, html);
    root.dataset.screen = S.screen;
    lastCtx = null;
    return;
  }
  if (S.screen !== 'app') return;

  // Сохраняем фокус и позицию курсора
  const active = document.activeElement;
  const focusKey = active?.dataset?.focus;
  const caret = focusKey && 'selectionStart' in active ? active.selectionStart : null;
  const typed = focusKey ? active.value : null;

  const html = `
    ${api.kind === 'local' ? `<div class="demo-bar">Демо-режим: данные хранятся только в этом браузере.<button data-act="exit-demo">Подключить базу</button></div>` : ''}
    <div class="app">
      ${viewSidebar()}
      <main class="main"><div class="content ${S.view === 'week' && S.mode === 'board' ? '' : 'narrow'}">${viewMain()}</div></main>
      ${viewTabbar()}
    </div>`;

  const ctx = ctxKey();
  const fresh = root.dataset.screen !== 'app';
  const motion = !reduceMotion.matches;
  const items = motion && !fresh && ctx === lastCtx;
  const first = items ? measure(root) : null;
  const removed = items ? [] : null;
  if (fresh) root.innerHTML = html; else morph(root, html, removed);
  root.dataset.screen = 'app';

  if (focusKey) {
    const el = document.querySelector(`[data-focus="${CSS.escape(focusKey)}"]`);
    if (el && el !== document.activeElement) {
      if (typed !== null && el.value === '' && typed) el.value = typed;
      el.focus();
      if (caret !== null) try { el.setSelectionRange(caret, caret); } catch { /* */ }
    }
  }
  if (motion) {
    if (items) playFlip(root, first, removed);
    else if (ctx !== lastCtx) playView(fresh ? null : lastCtx, ctx);
  }
  lastCtx = ctx;
  renderSheet();
}

function viewMain() {
  switch (S.view) {
    case 'inbox': return viewInbox();
    case 'recurring': return viewRecurring();
    case 'stats': return viewStats();
    case 'project': return project(S.project) ? viewProject() : viewWeek();
    case 'projects': return viewProjects();
    default: return viewWeek();
  }
}

/* ---------- Сайдбар и таббар ---------- */

function navItem(view, icon, label, count, extra = '') {
  const active = S.view === view && view !== 'project';
  return `<button class="nav-item ${active ? 'active' : ''}" data-act="nav" data-view="${view}" ${extra}>
    ${icon}<span class="label">${label}</span>${count ? `<span class="count tnum">${count}</span>` : ''}</button>`;
}

function viewSidebar() {
  const todayOpen = S.tasks.filter((t) => t.date === S.today && t.status === 'open').length;
  const projects = S.projects.map((p) => {
    const n = projectOpen(p.id).length;
    const active = S.view === 'project' && S.project === p.id;
    return `<button class="nav-item ${active ? 'active' : ''}" data-act="open-project" data-id="${p.id}">
      <span class="dot" style="background:${color(p.color)}"></span><span class="label">${esc(p.name)}</span>
      ${n ? `<span class="count tnum">${n}</span>` : ''}</button>`;
  }).join('');

  return `<aside class="sidebar">
    <div class="brand"><img src="assets/icon.svg" alt="">Фокус</div>
    <nav class="nav">
      ${navItem('week', I.week, 'Неделя', todayOpen)}
      ${navItem('inbox', I.inbox, 'Входящие', inbox().length)}
      ${navItem('recurring', I.repeat, 'Повторы', S.recurring.filter((r) => r.active).length)}
      ${navItem('stats', I.stats, 'Статистика')}
    </nav>
    <div class="side-section">Проекты<button class="icon-btn" data-act="add-project" title="Новый проект" aria-label="Новый проект">${I.plus}</button></div>
    <nav class="nav">
      ${projects}
      ${S.addingProject ? `<form data-form="project"><input class="side-input" name="name" placeholder="Название проекта" data-focus="new-project" autocomplete="off"></form>` : ''}
      ${!S.projects.length && !S.addingProject ? `<div class="note" style="margin:4px 10px">Проектов пока нет</div>` : ''}
    </nav>
    <div class="side-foot"><span class="who">${api.kind === 'local' ? 'Демо-режим' : 'Синхронизировано'}</span>
      ${api.kind === 'local' ? '' : `<button class="icon-btn" data-act="change-password" title="Сменить пароль" aria-label="Сменить пароль">${I.key}</button>`}
      <button class="icon-btn" data-act="logout" title="Выйти" aria-label="Выйти">${I.logout}</button></div>
  </aside>`;
}

function viewTabbar() {
  const tab = (view, icon, label) => {
    const active = S.view === view || (view === 'projects' && S.view === 'project');
    return `<button class="tab ${active ? 'active' : ''}" data-act="nav" data-view="${view}">${icon}<span>${label}</span></button>`;
  };
  const order = ['week', 'inbox', 'recurring', 'projects', 'stats'];
  const idx = Math.max(0, order.indexOf(S.view === 'project' ? 'projects' : S.view));
  return `<nav class="tabbar"><span class="tab-lens" style="--i:${idx}"></span>
    ${tab('week', I.week, 'Неделя')}
    ${tab('inbox', I.inbox, 'Входящие')}
    ${tab('recurring', I.repeat, 'Повторы')}
    ${tab('projects', I.folder, 'Проекты')}
    ${tab('stats', I.stats, 'Статистика')}
  </nav>`;
}

/* ---------- Элементы задач ---------- */

function taskMeta(t, opts = {}) {
  const { showProject = true, showDate = false } = opts;
  const parts = [];
  if (showDate && t.date) parts.push(`<span class="m">${relDay(t.date)}</span>`);
  const p = showProject && project(t.project_id);
  if (p) parts.push(`<span class="m"><span class="dot" style="background:${color(p.color)}"></span>${esc(p.name)}</span>`);
  if (t.carry_count > 0 && t.status !== 'done') parts.push(`<span class="m carry" title="Сколько дней задача переносилась">${I.carry}${t.carry_count}</span>`);
  else if (t.carry_count > 0) parts.push(`<span class="m" title="Переносилась">${I.carry}${t.carry_count}</span>`);
  const rule = t.recurring_id && opts.showRule && byId(S.recurring, t.recurring_id);
  if (rule) parts.push(`<span class="m">${I.repeat}${weekdaysLabel(rule.weekdays).toLowerCase()}</span>`);
  else if (t.recurring_id) parts.push(`<span class="m" title="Повторяющаяся">${I.repeat}</span>`);
  if (t.notes) parts.push(`<span class="m" title="Есть заметка">${I.note}</span>`);
  return parts.length ? `<div class="task-meta">${parts.join('')}</div>` : '';
}

function taskItem(t, opts = {}) {
  const draggable = t.status === 'open' ? 'data-drag' : '';
  const quick = opts.quick ? `<div class="task-quick">
      <button class="btn small" data-act="move" data-id="${t.id}" data-date="${S.today}">Сегодня</button>
      <button class="btn small hide-mobile" data-act="move" data-id="${t.id}" data-date="${addDays(S.today, 1)}">Завтра</button></div>` : '';
  return `<li class="task ${t.status === 'done' ? 'done' : ''}" data-key="t:${t.id}" data-id="${t.id}" ${draggable}>
    <button class="check" data-act="toggle" data-id="${t.id}" aria-label="${t.status === 'done' ? 'Вернуть в работу' : 'Выполнено'}">${I.check}</button>
    <div class="task-body" data-act="edit" data-id="${t.id}">
      <div class="task-title"><span>${esc(t.title)}</span></div>${taskMeta(t, opts)}
    </div>${quick}
  </li>`;
}

function ghostItem(t, text) {
  const drag = t.status === 'missed' ? `data-drag data-id="${t.id}" title="Перетащи на сегодня или другой день"` : '';
  return `<li class="task ghost ${t.status === 'missed' ? 'missed' : ''}" data-key="g:${t.id}" ${drag}><span class="ghost-mark">${t.status === 'missed' ? I.x : I.forward}</span>
    <div class="task-body" data-act="edit" data-id="${t.id}"><div class="task-title"><span>${esc(t.title)}</span></div><div class="task-meta">${text}</div></div></li>`;
}

function previewItem(r, d) {
  const p = project(r.project_id);
  return `<li class="task preview" data-key="v:${r.id}:${d}">
    <button class="check" data-act="toggle-preview" data-id="${r.id}" data-date="${d}" aria-label="Выполнено">${I.check}</button>
    <div class="task-body" data-act="nav" data-view="recurring"><div class="task-title"><span>${esc(r.title)}</span></div>
      <div class="task-meta">${p ? `<span class="m"><span class="dot" style="background:${color(p.color)}"></span>${esc(p.name)}</span>` : ''}<span class="m">${I.repeat}повтор</span></div></div></li>`;
}

/** Отметка повтора на будущий день: создаём экземпляр сразу выполненным. */
async function completePreview(ruleId, d) {
  const r = byId(S.recurring, ruleId);
  if (!r || S.tasks.some((t) => t.recurring_id === r.id && t.original_date === d)) return;
  const t = newTask({ title: r.title, project_id: r.project_id, date: d, original_date: d, recurring_id: r.id,
    status: 'done', done_at: new Date().toISOString(), sort: Date.parse(r.created_at) || 0 });
  S.tasks.push(t);
  render();
  const ok = await persist(() => api.insertIgnore('tasks', [t], 'recurring_id,original_date'));
  if (ok && !ok.length) await reload().then(render); // уже создано на другом устройстве
}

function addRow({ date = null, project_id = null, key, placeholder = 'Новая задача' }) {
  return `<li data-key="a:${key}"><form class="add" data-form="add" data-date="${date || ''}" data-project="${project_id || ''}">
    <span class="plus">${I.plus}</span>
    <input name="title" placeholder="${placeholder}" autocomplete="off" enterkeyhint="done" data-focus="${key}">
  </form></li>`;
}

const level = (pct) => `transform:translateY(${(100 - Math.max(0, Math.min(1, pct)) * 100).toFixed(1)}%)`;

/** Стеклянная сфера с жидким металлом: насколько наполнен день. */
function orb(pct) {
  return `<div class="orb" role="img" aria-label="Наполнено на ${Math.round(pct * 100)}%">
    <span class="water" style="${level(pct)}"></span><span class="orb-val tnum">${Math.round(pct * 100)}%</span></div>`;
}

/* ---------- Неделя ---------- */

function viewWeek() {
  const ws = S.week;
  const days = range7(ws);
  if (!days.includes(S.selected)) S.selected = days.includes(S.today) ? S.today : ws;
  const isCurrent = ws === weekStart(S.today);
  const month = MONTHS[parse(addDays(ws, 3)).getMonth()];

  const strip = days.map((d) => {
    const st = dayStats(d);
    const total = st.total;
    const fill = total ? st.done / total : 0;
    const previews = total ? 0 : previewsOn(d).length;
    const cls = [d === S.selected && S.mode === 'day' ? 'selected' : '', d === S.today ? 'today' : '', d < S.today ? 'past' : '', fill === 1 ? 'full' : ''].join(' ');
    return `<button class="day ${cls}" data-key="d:${d}" data-act="select-day" data-date="${d}" data-drop="${d}"
        aria-label="${WD_LONG[wdIdx(d)]}, ${dayMonth(d)}: ${total ? `сделано ${st.done} из ${total}` : 'задач нет'}">
      <span class="vessel"><span class="water" style="${level(fill)}"></span></span>
      <span class="day-wd">${WD_SHORT[wdIdx(d)]}</span>
      <span class="day-num">${parse(d).getDate()}</span>
      <span class="day-count tnum">${total ? `${st.done}/${total}` : previews ? `${I.repeat}${previews}` : '·'}</span>
      ${st.slipped ? `<span class="drip tnum" title="Перелилось в следующий день: ${st.slipped}">${st.slipped}</span>` : ''}
    </button>`;
  }).join('');
  const selIdx = Math.max(0, days.indexOf(S.selected));

  return `
    <header class="page-head">
      <div><div class="eyebrow">${month} · ${weekRange(ws)}</div><h1>Неделя ${weekNumber(ws)}</h1></div>
      <div class="head-actions">
        <div class="segmented hide-mobile" style="--i:${S.mode === 'board' ? 1 : 0}"><span class="seg-thumb"></span>
          <button class="${S.mode === 'day' ? 'on' : ''}" data-act="mode" data-mode="day">День</button>
          <button class="${S.mode === 'board' ? 'on' : ''}" data-act="mode" data-mode="board">Вся неделя</button>
        </div>
        <div class="nav-group">
          <button data-act="week-shift" data-n="-1" aria-label="Прошлая неделя">${I.left}</button>
          <button data-act="week-today" ${isCurrent ? 'style="color:var(--text-3)"' : ''}>Сегодня</button>
          <button data-act="week-shift" data-n="1" aria-label="Следующая неделя">${I.right}</button>
        </div>
      </div>
    </header>
    ${S.mode === 'board' ? viewBoard(days) : `<div class="strip"><span class="lens" style="--i:${selIdx}"></span>${strip}</div>${viewDay(S.selected)}`}`;
}

function viewDay(d) {
  const items = tasksOn(d);
  const st = dayStats(d);
  const past = d < S.today;
  const ghosts = past ? [
    ...missedOn(d).map((t) => ghostItem(t, 'Пропущено')),
    ...slippedFrom(d).map((t) => ghostItem(t, t.status === 'done' ? `Перенесено и сделано ${relDay(t.date).toLowerCase()}` : 'Перенесено на следующий день')),
  ] : [];

  const heading = d === S.today ? 'Сегодня' : d === addDays(S.today, 1) ? 'Завтра' : WD_LONG[wdIdx(d)];
  const pct = st.total ? st.done / (past ? st.done + st.slipped || 1 : st.total) : 0;
  const previews = previewsOn(d);

  let sub;
  if (!st.total) sub = past ? 'Тихий день — задач не было' : previews.length ? `${previews.length} ${plural(previews.length, 'повтор', 'повтора', 'повторов')} на этот день` : 'Чистый лист — задач пока нет';
  else if (past) sub = `${st.done} из ${st.done + st.slipped} сделано${st.slipped ? ` · перелилось дальше: ${st.slipped}` : ''}`;
  else if (st.done === st.total) sub = `${st.done} из ${st.total} · день наполнен до краёв`;
  else sub = `${st.done} из ${st.total} · наполнен на ${Math.round(pct * 100)} %`;

  const rows = items.map((t) => taskItem(t)).join('') + ghosts.join('') + previews.map((r) => previewItem(r, d)).join('');
  const empty = !rows && past ? `<li class="empty-row">Тихий день</li>` : '';

  return `<div class="day-panel">
    <div class="panel-head">
      <div><h2>${heading}</h2><div class="sub">${heading === WD_LONG[wdIdx(d)] ? '' : `${WD_LONG[wdIdx(d)]}, `}${dayMonth(d)} · ${sub}</div></div>
      ${st.total || !past ? orb(pct) : ''}
    </div>
    <ul class="group" ${past ? '' : `data-list="${d}"`}>
      ${rows}${empty}
      ${past ? '' : addRow({ date: d, key: `add-${d}`, placeholder: d === S.today ? 'Что сделать сегодня?' : 'Новая задача' })}
    </ul>
    ${past && missedOn(d).length ? `<button class="revive wide" data-act="revive-day" data-date="${d}">${I.forward}<span>Перенести незаконченное на сегодня · ${missedOn(d).length}</span></button>` : ''}
    ${!past && d === S.today && openTasks().some((t) => t.carry_count >= 3 && t.date === d)
      ? `<p class="note">Задачи с ${I.carry.replace('class="ic"', 'class="ic" style="width:12px;height:12px;vertical-align:-1px"')} переливаются из дня в день. Может, разбить их на шаги поменьше или убрать во Входящие?</p>` : ''}
  </div>`;
}

function viewBoard(days) {
  return `<div class="board">${days.map((d) => {
    const items = tasksOn(d);
    const past = d < S.today;
    const ghosts = past ? [...missedOn(d), ...slippedFrom(d)].map((t) => ghostItem(t, t.status === 'missed' ? 'Пропущено' : 'Перелилось')).join('') : '';
    const previews = previewsOn(d).map((r) => previewItem(r, d)).join('');
    const st = dayStats(d);
    return `<section class="col ${d === S.today ? 'today' : ''} ${past ? 'past' : ''}" data-key="c:${d}" data-drop="${past ? '' : d}">
      <span class="vessel"><span class="water" style="${level(st.total ? st.done / st.total : 0)}"></span></span>
      <div class="col-head"><span class="wd">${WD_SHORT[wdIdx(d)]}</span><span class="num">${parse(d).getDate()}</span>
        <span class="cnt">${st.total ? `${st.done}/${st.total}` : ''}</span></div>
      <ul class="group bare" ${past ? '' : `data-list="${d}"`}>${items.map((t) => taskItem(t, { showProject: true })).join('')}${ghosts}${previews}</ul>
      ${past && missedOn(d).length ? `<button class="revive" data-act="revive-day" data-date="${d}">${I.forward}<span>На сегодня</span><span class="cnt tnum">${missedOn(d).length}</span></button>` : ''}
      ${past ? '' : `<form class="add" data-form="add" data-date="${d}" data-project=""><span class="plus">${I.plus}</span>
        <input name="title" placeholder="Добавить" autocomplete="off" data-focus="board-${d}"></form>`}
    </section>`;
  }).join('')}</div>`;
}

/* ---------- Входящие ---------- */

function viewInbox() {
  const items = inbox();
  return `
    <header class="page-head"><div>
      <div class="eyebrow">${items.length ? `${items.length} ${plural(items.length, 'задача', 'задачи', 'задач')} без даты` : 'Всё разобрано'}</div>
      <h1>Входящие</h1>
      <p class="lede">Сюда попадает всё, что пришло в голову. Запланируй на день или удали.</p>
    </div></header>
    <ul class="group" data-list="inbox">
      ${items.map((t) => taskItem(t, { quick: true })).join('')}
      ${addRow({ key: 'add-inbox', placeholder: 'Записать мысль…' })}
    </ul>`;
}

/* ---------- Проекты ---------- */

function viewProjects() {
  const list = S.projects.map((p) => {
    const n = projectOpen(p.id).length;
    return `<li class="task" data-key="p:${p.id}" data-act="open-project" data-id="${p.id}" style="cursor:pointer">
      <span class="ghost-mark" style="width:22px;display:grid;place-items:center"><span style="width:10px;height:10px;border-radius:50%;background:${color(p.color)}"></span></span>
      <div class="task-body"><div class="task-title">${esc(p.name)}</div><div class="task-meta">${n} ${plural(n, 'открытая задача', 'открытые задачи', 'открытых задач')}</div></div>
      <span style="color:var(--text-4)">${I.right}</span></li>`;
  }).join('');
  return `
    <header class="page-head"><div><h1>Проекты</h1><p class="lede">Направления, по которым идут задачи.</p></div></header>
    <ul class="group">
      ${list}
      <li><form class="add" data-form="project"><span class="plus">${I.plus}</span>
        <input name="name" placeholder="Новый проект" autocomplete="off" data-focus="new-project-m"></form></li>
    </ul>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      ${api.kind === 'local' ? '' : `<button class="btn ghost" data-act="change-password">${I.key} Сменить пароль</button>`}
      <button class="btn ghost" data-act="logout">${I.logout} Выйти</button>
    </div>`;
}

function viewProject() {
  const p = project(S.project);
  const open = projectOpen(p.id);
  const doneN = S.tasks.filter((t) => t.project_id === p.id && t.status === 'done').length;
  return `
    <header class="page-head">
      <div><div class="eyebrow" style="color:${color(p.color)}">Проект</div><h1>${esc(p.name)}</h1>
        <p class="lede">${open.length} ${plural(open.length, 'открытая задача', 'открытые задачи', 'открытых задач')} · ${doneN} ${plural(doneN, 'выполнена', 'выполнено', 'выполнено')}</p></div>
      <div class="head-actions">
        <button class="btn small" data-act="rename-project" data-id="${p.id}">Переименовать</button>
        <button class="btn small" data-act="color-project" data-id="${p.id}"><span style="width:8px;height:8px;border-radius:50%;background:${color(p.color)}"></span>Цвет</button>
        <button class="btn small danger" data-act="delete-project" data-id="${p.id}">Удалить</button>
      </div>
    </header>
    <ul class="group">
      ${open.map((t) => taskItem(t, { showProject: false, showDate: true, showRule: true, quick: !t.date })).join('')}
      ${addRow({ project_id: p.id, key: `add-p-${p.id}`, placeholder: 'Новая задача (без даты)' })}
    </ul>`;
}

/* ---------- Повторы ---------- */

function viewRecurring() {
  if (!S.rf) S.rf = blankRule();
  const f = S.rf;
  const chips = WD_SHORT.map((w, i) => `<button type="button" class="chip round ${f.weekdays.includes(i) ? 'on' : ''}" data-act="rf-day" data-i="${i}">${w}</button>`).join('');
  const projChips = [`<button type="button" class="chip ${!f.project_id ? 'on' : ''}" data-act="rf-project" data-id="">Без проекта</button>`,
    ...S.projects.map((p) => `<button type="button" class="chip ${f.project_id === p.id ? 'on' : ''}" data-act="rf-project" data-id="${p.id}"><span class="dot" style="background:${color(p.color)}"></span>${esc(p.name)}</button>`)].join('');

  const rules = S.recurring.map((r) => {
    const p = project(r.project_id);
    let next = '';
    if (r.active) {
      for (let i = 0; i < 7; i++) {
        const d = addDays(S.today, i);
        if (r.weekdays.includes(wdIdx(d))) { next = relDay(d).toLowerCase(); break; }
      }
    }
    return `<li class="rule ${r.active ? '' : 'off'}" data-key="r:${r.id}">
      <span class="rule-ic">${I.repeat}</span>
      <div class="task-body" data-act="rf-edit" data-id="${r.id}">
        <div class="task-title"><span>${esc(r.title)}</span></div>
        <div class="task-meta"><span class="m">${weekdaysLabel(r.weekdays)}</span>
          ${p ? `<span class="m"><span class="dot" style="background:${color(p.color)}"></span>${esc(p.name)}</span>` : ''}
          ${r.active ? (next ? `<span class="m">дальше: ${next}</span>` : '') : '<span class="m">на паузе</span>'}</div>
      </div>
      <button class="switch ${r.active ? 'on' : ''}" data-act="rf-toggle" data-id="${r.id}" aria-label="Включить или выключить"></button>
    </li>`;
  }).join('');

  return `
    <header class="page-head"><div><h1>Повторы</h1>
      <p class="lede">Задачи, которые сами появляются в нужные дни недели: тренировки, отчёты, звонки.</p></div></header>
    <div class="card">
      <form class="form-stack" data-form="rule">
        <input id="rf-title" class="text-input" placeholder="Например, тренировка" value="${esc(f.title)}" autocomplete="off">
        <div>
          <div class="form-row" style="margin-bottom:10px"><div class="field-label" style="margin:0">Дни недели</div>
            <div class="chips"><button type="button" class="btn small ghost" data-act="rf-preset" data-p="all">Каждый день</button>
            <button type="button" class="btn small ghost" data-act="rf-preset" data-p="work">Будни</button></div></div>
          <div class="chips">${chips}</div>
        </div>
        ${S.projects.length ? `<div><div class="field-label">Проект</div><div class="chips">${projChips}</div></div>` : ''}
        <div class="form-row">
          ${f.id ? `<button type="button" class="btn danger" data-act="rf-delete" data-id="${f.id}">Удалить повтор</button>` : '<span></span>'}
          <div style="display:flex;gap:8px">
            ${f.id ? `<button type="button" class="btn ghost" data-act="rf-cancel">Отмена</button>` : ''}
            <button class="btn primary" type="submit">${f.id ? 'Сохранить' : 'Добавить повтор'}</button>
          </div>
        </div>
      </form>
    </div>
    ${S.recurring.length ? `<div class="group-title">Активные повторы<span class="aside">${S.recurring.filter((r) => r.active).length} из ${S.recurring.length}</span></div>
      <ul class="group">${rules}</ul>` : ''}`;
}

/* ---------- Статистика ---------- */

function fmtPct(x) { return x === null ? '—' : `${Math.round(x * 100)}%`; }

function deltaChip(cur, prev, { lowerIsBetter = false, points = false } = {}) {
  if (cur === null || prev === null || prev === undefined) return `<span class="delta">—</span>`;
  let diff, text;
  if (points) {
    diff = Math.round((cur - prev) * 100);
    text = `${diff > 0 ? '+' : diff < 0 ? '−' : '±'}${Math.abs(diff)} п.п.`;
  } else {
    diff = cur - prev;
    text = prev > 0 ? `${diff > 0 ? '+' : diff < 0 ? '−' : '±'}${Math.abs(Math.round((diff / prev) * 100))}%` : `${diff > 0 ? '+' : diff < 0 ? '−' : '±'}${Math.abs(diff)}`;
  }
  const good = lowerIsBetter ? diff < 0 : diff > 0;
  const cls = diff === 0 ? '' : good ? 'good' : 'bad';
  return `<span class="delta ${cls}" title="К тому же периоду прошлой недели">${text}</span>`;
}

function cleanStreak() {
  let n = 0;
  const todaySt = dayStats(S.today);
  if (todaySt.done > 0 && todaySt.open === 0) n++;
  for (let d = addDays(S.today, -1); ; d = addDays(d, -1)) {
    const st = dayStats(d);
    if (st.done > 0 && st.slipped === 0) { n++; continue; }
    if (st.total === 0 && n > 0 && d > addDays(S.today, -60)) continue; // пустые дни не рвут серию
    break;
  }
  return n;
}

function bestWeekday() {
  const sums = Array(7).fill(0), counts = Array(7).fill(0);
  const start = addDays(weekStart(S.today), -56);
  for (let d = start; d < S.today; d = addDays(d, 1)) {
    const st = dayStats(d);
    if (st.total === 0) continue;
    sums[wdIdx(d)] += st.done;
    counts[wdIdx(d)] += 1;
  }
  let best = -1, val = 0;
  for (let i = 0; i < 7; i++) {
    if (!counts[i]) continue;
    const avg = sums[i] / counts[i];
    if (avg > val) { val = avg; best = i; }
  }
  return best < 0 ? null : { i: best, avg: val };
}

function viewStats() {
  const ws = S.week;
  const isCurrent = ws === weekStart(S.today);
  const upto = isCurrent ? wdIdx(S.today) : 6;
  const cur = weekAgg(ws, upto);
  const prevWs = addDays(ws, -7);
  const prev = weekAgg(prevWs, upto);
  const prevFull = weekAgg(prevWs, 6);
  const streak = cleanStreak();
  const best = bestWeekday();
  const future = ws > weekStart(S.today);

  // Вывод одной фразой
  let insight;
  if (future) insight = 'Эта неделя ещё не началась. Статистика появится, когда начнёшь закрывать задачи.';
  else if (cur.done + cur.slipped === 0) insight = 'За этот период пока нет данных. Закрой пару задач — и здесь появится картина недели.';
  else {
    const kTxt = `<b>${fmtPct(cur.k)}</b> ${isCurrent ? 'переливается' : 'перелилось'} на следующий день`;
    let cmp = '';
    if (prev.k !== null && cur.k !== null) {
      const d = Math.round((cur.k - prev.k) * 100);
      if (d < 0) cmp = ` — на <b>${Math.abs(d)} п.п. меньше</b>, чем неделей раньше. Так держать.`;
      else if (d > 0) cmp = ` — на <b>${d} п.п. больше</b>, чем неделей раньше. Попробуй наливать в день поменьше задач.`;
      else cmp = ' — как и неделей раньше.';
    } else cmp = '.';
    insight = `${isCurrent ? 'На этой неделе' : 'За эту неделю'} сделано <b>${cur.done} ${plural(cur.done, 'задача', 'задачи', 'задач')}</b>, ${kTxt}${cmp}`;
  }

  const chronic = openTasks().filter((t) => t.carry_count >= 2).sort((a, b) => b.carry_count - a.carry_count).slice(0, 6);

  return `
    <header class="page-head">
      <div><div class="eyebrow">${weekRange(ws)}${isCurrent ? ` · по ${WD_ACC[upto]} включительно` : ''}</div><h1>Статистика</h1></div>
      <div class="head-actions"><div class="nav-group">
        <button data-act="week-shift" data-n="-1" aria-label="Прошлая неделя">${I.left}</button>
        <button data-act="week-today" ${isCurrent ? 'style="color:var(--text-3)"' : ''}>Эта неделя</button>
        <button data-act="week-shift" data-n="1" aria-label="Следующая неделя">${I.right}</button>
      </div></div>
    </header>
    <div class="stats-body">
    <p class="insight">${insight}</p>

    <div class="kpis">
      <div class="kpi"><div class="kpi-label">Сделано</div>
        <div class="kpi-value"><span data-count="${cur.done}">${cur.done}</span></div>
        <div class="kpi-row">${deltaChip(cur.done, prev.done + prev.slipped ? prev.done : null)}<span>к прошлой неделе</span></div></div>
      <div class="kpi"><div class="kpi-label">Перелилось</div>
        <div class="kpi-value">${cur.k === null ? '—' : `<span data-count="${Math.round(cur.k * 100)}" data-suffix="%">${fmtPct(cur.k)}</span>`}</div>
        <div class="kpi-row">${deltaChip(cur.k, prev.k, { lowerIsBetter: true, points: true })}<span>${cur.slipped} из ${cur.done + cur.slipped}</span></div></div>
      <div class="kpi"><div class="kpi-label">Чистая серия</div>
        <div class="kpi-value"><span data-count="${streak}">${streak}</span><small>${plural(streak, 'день', 'дня', 'дней')}</small></div>
        <div class="kpi-row"><span>подряд без переносов</span></div></div>
      <div class="kpi"><div class="kpi-label">Лучший день</div>
        <div class="kpi-value">${best ? WD_SHORT[best.i] : '—'}<small>${best ? WD_LONG[best.i].toLowerCase() : ''}</small></div>
        <div class="kpi-row"><span>${best ? `≈ ${best.avg.toFixed(1).replace('.', ',')} задачи за 8 недель` : 'нужно больше данных'}</span></div></div>
    </div>

    <div class="card chart-card">
      <div class="chart-head"><h3>По дням</h3>
        <div class="legend"><span><i class="water-dot"></i>Сделано</span>
          <span><i style="background:var(--orange)"></i>Перелилось</span>
          <span><i class="line" style="background:var(--text-3)"></i>Сделано неделей раньше</span></div></div>
      ${chartDays(cur, prevFull)}
    </div>

    <div class="grid-2">
      <div class="card chart-card"><div class="chart-head"><h3>Сделано по неделям</h3></div>${chartWeeks(ws, 'done')}</div>
      <div class="card chart-card"><div class="chart-head"><h3>Коэффициент переносов</h3><div class="legend"><span>ниже — лучше</span></div></div>${chartWeeks(ws, 'k')}</div>
    </div>

    ${chronic.length ? `<div class="group-title">Хронические переносы<span class="aside">задачи, которые всё время откладываются</span></div>
      <ul class="group">${chronic.map((t) => `<li class="task" data-key="t:${t.id}" data-id="${t.id}">
        <button class="check" data-act="toggle" data-id="${t.id}" aria-label="Выполнено">${I.check}</button>
        <div class="task-body" data-act="edit" data-id="${t.id}"><div class="task-title"><span>${esc(t.title)}</span></div>${taskMeta(t, { showDate: true })}</div>
        <div class="task-quick"><button class="btn small" data-act="move" data-id="${t.id}" data-date="">Во Входящие</button></div></li>`).join('')}</ul>` : ''}
    </div>`;
}

const chartDefs = (id) => `<defs>
  <linearGradient id="${id}w" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2b2b30"/><stop offset="0.22" stop-color="#e9e9ee"/><stop offset="0.42" stop-color="#9c9ca4"/><stop offset="0.7" stop-color="#26262b"/><stop offset="1" stop-color="#76767e"/></linearGradient>
  <linearGradient id="${id}a" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3c6a86"/><stop offset="0.25" stop-color="#cfeafc"/><stop offset="0.5" stop-color="#82c4ed"/><stop offset="1" stop-color="#2d5873"/></linearGradient>
  <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.35"/><stop offset="0.12" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#82c4ed" stop-opacity="0.22"/><stop offset="1" stop-color="#82c4ed" stop-opacity="0"/></linearGradient>
</defs>`;

/** Стеклянная колба: пустая трубка + металл + блик. */
function tube(x, w, top, base, r) {
  return `<rect x="${x}" y="${top}" width="${w}" height="${base - top}" rx="${r}" class="tube"/>`;
}

function chartDays(cur, prev) {
  const W = 720, H = 230, top = 26, bottom = 30, left = 8, right = 8;
  const plotH = H - top - bottom;
  const max = Math.max(1, ...cur.days.map((x) => x.done + x.slipped + (x.d === S.today ? x.open : 0)), ...prev.days.map((x) => x.done));
  const step = (W - left - right) / 7;
  const bw = Math.min(46, step * 0.5);
  const r = bw / 2;
  const y = (v) => top + plotH - (v / max) * plotH;
  const base = top + plotH;
  let out = chartDefs('cd');
  cur.days.forEach((x, i) => {
    const cx = left + step * i + step / 2;
    const bx = cx - bw / 2;
    const hDone = (x.done / max) * plotH;
    const hSlip = (x.slipped / max) * plotH;
    out += tube(bx, bw, top, base, r);
    if (hDone + hSlip) {
      const h = hDone + hSlip;
      out += `<g class="bar" style="--i:${i}"><clipPath id="cdc${i}"><rect x="${bx}" y="${base - h}" width="${bw}" height="${h}" rx="${Math.min(r, h / 2)}"/></clipPath>
        <g clip-path="url(#cdc${i})">
          ${hDone ? `<rect x="${bx}" y="${base - hDone}" width="${bw}" height="${hDone}" fill="url(#cdw)"/>` : ''}
          ${hSlip ? `<rect x="${bx}" y="${base - h}" width="${bw}" height="${hSlip}" fill="url(#cda)"/>` : ''}
          <rect x="${bx}" y="${base - h}" width="${bw}" height="${h}" fill="url(#cdg)"/>
        </g></g>`;
    }
    const pv = prev.days[i]?.done || 0;
    if (pv) out += `<line x1="${bx - 7}" x2="${bx + bw + 7}" y1="${y(pv)}" y2="${y(pv)}" stroke="rgba(255,255,255,0.45)" stroke-width="1.5" stroke-dasharray="3 3"/>`;
    const total = x.done + x.slipped;
    if (total) out += `<text class="val" x="${cx}" y="${base - hDone - hSlip - 9}" text-anchor="middle">${x.done}${x.slipped ? `<tspan fill="var(--orange)"> +${x.slipped}</tspan>` : ''}</text>`;
    out += `<text class="${x.d === S.today ? 'today-lbl' : ''}" x="${cx}" y="${H - 8}" text-anchor="middle">${WD_SHORT[i]} ${parse(x.d).getDate()}</text>`;
  });
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Задачи по дням">${out}</svg>`;
}

function chartWeeks(endWs, metric) {
  const weeks = Array.from({ length: 8 }, (_, i) => addDays(endWs, -7 * (7 - i)));
  const data = weeks.map((w) => {
    const upto = w === weekStart(S.today) ? wdIdx(S.today) : 6;
    const a = w > S.today ? null : weekAgg(w, upto);
    return { w, done: a ? a.done : null, k: a ? a.k : null };
  });
  const W = 340, H = 176, top = 24, bottom = 26, left = 6, right = 6;
  const plotH = H - top - bottom;
  const base = top + plotH;
  const step = (W - left - right) / 8;
  const id = `cw${metric}`;
  let out = chartDefs(id);

  if (metric === 'done') {
    const max = Math.max(1, ...data.map((x) => x.done || 0));
    const bw = step * 0.5, r = bw / 2;
    data.forEach((x, i) => {
      const cx = left + step * i + step / 2;
      const last = i === data.length - 1;
      out += tube(cx - bw / 2, bw, top, base, r);
      if (x.done) {
        const h = (x.done / max) * plotH;
        out += `<g class="bar" style="--i:${i}" opacity="${last ? 1 : 0.55}">
          <rect x="${cx - bw / 2}" y="${base - h}" width="${bw}" height="${h}" rx="${Math.min(r, h / 2)}" fill="url(#${id}w)"/>
          <rect x="${cx - bw / 2}" y="${base - h}" width="${bw}" height="${h}" rx="${Math.min(r, h / 2)}" fill="url(#${id}g)"/></g>`;
        out += `<text class="val" x="${cx}" y="${base - h - 7}" text-anchor="middle">${x.done}</text>`;
      }
      out += `<text x="${cx}" y="${H - 6}" text-anchor="middle" ${last ? 'class="today-lbl"' : ''}>${parse(x.w).getDate()}.${pad(parse(x.w).getMonth() + 1)}</text>`;
    });
  } else {
    for (let g = 0; g <= 2; g++) out += `<line x1="${left}" x2="${W - right}" y1="${top + (plotH * g) / 2}" y2="${top + (plotH * g) / 2}" stroke="rgba(255,255,255,0.05)"/>`;
    const pts = data.map((x, i) => ({ x: left + step * i + step / 2, v: x.k, last: i === data.length - 1, w: x.w }));
    const max = Math.max(0.2, ...pts.map((p) => p.v ?? 0));
    const yy = (v) => top + plotH - (v / max) * plotH;
    const valid = pts.filter((p) => p.v !== null);
    if (valid.length > 1) {
      // сглаженная кривая
      let d = `M${valid[0].x.toFixed(1)},${yy(valid[0].v).toFixed(1)}`;
      for (let i = 1; i < valid.length; i++) {
        const a = valid[i - 1], b = valid[i], mx = (a.x + b.x) / 2;
        d += ` C${mx.toFixed(1)},${yy(a.v).toFixed(1)} ${mx.toFixed(1)},${yy(b.v).toFixed(1)} ${b.x.toFixed(1)},${yy(b.v).toFixed(1)}`;
      }
      const area = `${d} L${valid[valid.length - 1].x.toFixed(1)},${base} L${valid[0].x.toFixed(1)},${base} Z`;
      out += `<path class="area" d="${area}" fill="url(#${id}f)"/>`;
      out += `<path class="line" d="${d}" pathLength="1" fill="none" stroke="var(--orange)" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`;
    }
    pts.forEach((p) => {
      if (p.v !== null) {
        out += `<circle class="pt" cx="${p.x}" cy="${yy(p.v)}" r="${p.last ? 4.5 : 3}" fill="${p.last ? 'var(--orange)' : 'var(--surface)'}" stroke="var(--orange)" stroke-width="1.6"/>`;
        if (p.last || valid.length <= 4) out += `<text class="val" x="${p.x}" y="${yy(p.v) - 10}" text-anchor="middle">${Math.round(p.v * 100)}%</text>`;
      }
      out += `<text x="${p.x}" y="${H - 6}" text-anchor="middle" ${p.last ? 'class="today-lbl"' : ''}>${parse(p.w).getDate()}.${pad(parse(p.w).getMonth() + 1)}</text>`;
    });
    if (!valid.length) out += `<text x="${W / 2}" y="${H / 2}" text-anchor="middle">Пока нет данных</text>`;
  }
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img">${out}</svg>`;
}

/* ---------- Редактор задачи ---------- */

function openEditor(id) {
  const t = byId(S.tasks, id);
  if (!t) return;
  // У пропущенной задачи день не выбран: undefined — «оставить как есть».
  S.ed = { id, title: t.title, notes: t.notes, date: t.status === 'missed' ? undefined : t.date, project_id: t.project_id };
  renderSheet();
  setTimeout(() => { const el = $('#ed-title'); if (el && window.matchMedia('(min-width: 861px)').matches) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }, 30);
}

function captureEditor() {
  if (!S.ed) return;
  const ti = $('#ed-title'), no = $('#ed-notes');
  if (ti) S.ed.title = ti.value;
  if (no) S.ed.notes = no.value;
}

let sheetToken = 0;
function closeSheetDom(root) {
  if (!root.firstElementChild || root.classList.contains('closing')) return;
  if (reduceMotion.matches) { root.innerHTML = ''; return; }
  const token = ++sheetToken;
  root.classList.add('closing');
  setTimeout(() => { if (token !== sheetToken) return; root.innerHTML = ''; root.classList.remove('closing'); }, 260);
}

function renderSheet() {
  const root = $('#sheet-root');
  if (!S.ed) { closeSheetDom(root); return; }
  const t = byId(S.tasks, S.ed.id);
  if (!t) { S.ed = null; closeSheetDom(root); return; }
  if (root.classList.contains('closing')) { sheetToken++; root.innerHTML = ''; root.classList.remove('closing'); }
  const e = S.ed;
  const locked = t.status === 'cancelled';

  const dayChips = Array.from({ length: 7 }, (_, i) => addDays(S.today, i)).map((d) => {
    const txt = d === S.today ? 'Сегодня' : d === addDays(S.today, 1) ? 'Завтра' : `${WD_SHORT[wdIdx(d)]} ${parse(d).getDate()}`;
    return `<button type="button" class="chip ${e.date === d ? 'on' : ''}" data-act="ed-date" data-date="${d}">${txt}</button>`;
  }).join('');
  const custom = e.date && (e.date < S.today || e.date > addDays(S.today, 6));

  const projChips = [`<button type="button" class="chip ${!e.project_id ? 'on' : ''}" data-act="ed-project" data-id="">Без проекта</button>`,
    ...S.projects.map((p) => `<button type="button" class="chip ${e.project_id === p.id ? 'on' : ''}" data-act="ed-project" data-id="${p.id}"><span class="dot" style="background:${color(p.color)}"></span>${esc(p.name)}</button>`)].join('');

  const info = [];
  if (t.status === 'done' && t.done_at) info.push(`Выполнено ${relDay(iso(new Date(t.done_at))).toLowerCase()}`);
  if (t.status === 'missed') info.push(`Пропущено ${relDay(t.date).toLowerCase()}`);
  if (t.carry_count) info.push(`Переносилась ${t.carry_count} ${plural(t.carry_count, 'раз', 'раза', 'раз')}`);
  if (t.original_date && t.original_date !== t.date) info.push(`изначально на ${relDay(t.original_date).toLowerCase()}`);
  const rule = t.recurring_id && byId(S.recurring, t.recurring_id);
  if (rule) info.push(`Повтор: ${weekdaysLabel(rule.weekdays).toLowerCase()}`);
  info.push(`Создана ${dayMonth(iso(new Date(t.created_at)))}`);

  morph(root, `
    <div class="scrim" data-act="ed-close"></div>
    <div class="sheet" role="dialog" aria-modal="true" aria-label="Задача">
      <div class="sheet-grabber"></div>
      <input id="ed-title" class="sheet-title" value="${esc(e.title)}" placeholder="Название" autocomplete="off" enterkeyhint="done">
      <textarea id="ed-notes" class="sheet-notes" placeholder="Заметка">${esc(e.notes)}</textarea>
      ${locked ? '' : `<div class="sheet-section">
        <div class="field-label">${t.status === 'missed' ? 'Перенести на день' : 'День'}</div>
        <div class="chips">${dayChips}
          <button type="button" class="chip ${e.date === null ? 'on' : ''}" data-act="ed-date" data-date="">Без даты</button>
          <input type="date" class="text-input ${custom ? 'on' : ''}" id="ed-date-input" min="${S.today}" value="${e.date && custom ? e.date : ''}" aria-label="Другая дата">
        </div>
      </div>`}
      <div class="sheet-section"><div class="field-label">Проект</div><div class="chips">${projChips}</div></div>
      <div class="sheet-info">${info.join(' · ')}</div>
      <div class="sheet-actions">
        <button class="btn danger" data-act="ed-delete">Удалить</button>
        <span class="spacer"></span>
        <button class="btn ghost" data-act="ed-close">Отмена</button>
        <button class="btn primary" data-act="ed-save">Готово</button>
      </div>
    </div>`);
}

async function saveEditor() {
  captureEditor();
  const e = S.ed;
  const t = byId(S.tasks, e.id);
  S.ed = null;
  renderSheet();
  if (!t) return;
  const patch = {};
  const title = e.title.trim();
  if (title && title !== t.title) patch.title = title;
  if (e.notes !== t.notes) patch.notes = e.notes;
  if ((e.project_id || null) !== (t.project_id || null)) patch.project_id = e.project_id || null;
  const dateChanged = (e.date || null) !== (t.date || null) && t.status !== 'missed' && t.status !== 'cancelled';
  if (Object.keys(patch).length) await patchTask(t.id, patch);
  if (t.status === 'missed' && e.date !== undefined) await reviveTask(t.id, e.date || null);
  else if (dateChanged) await moveTask(t.id, e.date || null);
}

/* ---------- Вход и настройка ---------- */

const authOrb = () => `<img class="auth-lq" src="assets/liquid.webp" alt="" aria-hidden="true">`;

function viewLogin() {
  return `<div class="auth"><div class="auth-card">
    ${authOrb()}
    <h1>Фокус</h1><p>Наполняй день, а не распыляйся.</p>
    <form data-form="login">
      ${CONFIG.loginEmail
        ? `<input type="email" name="email" value="${esc(CONFIG.loginEmail)}" autocomplete="username" hidden>`
        : `<input class="text-input" type="email" name="email" placeholder="Почта" autocomplete="username" required>`}
      <input class="text-input" type="password" name="password" placeholder="Пароль" aria-label="Пароль" autocomplete="current-password" required autofocus>
      <button class="btn primary wide" type="submit">Войти</button>
      <div class="auth-err">${esc(S.loginError)}</div>
    </form>
  </div></div>`;
}

function viewSetup() {
  return `<div class="auth"><div class="auth-card">
    ${authOrb()}
    <h1>Подключение</h1><p>Вставь адрес и публичный ключ проекта Supabase. Их можно найти в Project Settings → API.</p>
    <form data-form="setup">
      <input class="text-input" name="url" placeholder="https://xxxx.supabase.co" autocomplete="off" required>
      <input class="text-input" name="key" placeholder="Публичный ключ (anon / publishable)" autocomplete="off" required>
      <button class="btn primary wide" type="submit">Подключить</button>
      <div class="auth-err">${esc(S.loginError)}</div>
    </form>
    <div class="auth-alt"><button data-act="demo">Посмотреть в демо-режиме</button></div>
  </div></div>`;
}

/* ---------- Тост ---------- */

let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

/* ==========================================================================
   События
   ========================================================================== */

document.addEventListener('click', async (ev) => {
  const el = ev.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  const id = el.dataset.id;

  switch (act) {
    case 'nav':
      S.view = el.dataset.view;
      S.addingProject = false;
      if (S.view === 'week' || S.view === 'stats') { /* оставляем выбранную неделю */ }
      render();
      $('.main')?.scrollTo({ top: 0 });
      window.scrollTo({ top: 0 });
      break;
    case 'open-project': S.view = 'project'; S.project = id; render(); break;
    case 'add-project': S.addingProject = true; render(); setTimeout(() => $('[data-focus="new-project"]')?.focus(), 0); break;
    case 'rename-project': {
      const p = project(id);
      const name = prompt('Название проекта', p?.name || '');
      if (name && name.trim()) await patchProject(id, { name: name.trim() });
      break;
    }
    case 'color-project': { const p = project(id); if (p) await patchProject(id, { color: (p.color + 1) % COLORS.length }); break; }
    case 'delete-project': await deleteProject(id); break;

    case 'select-day':
      S.selected = el.dataset.date;
      if (S.mode === 'board') S.mode = 'day';
      render();
      break;
    case 'mode': S.mode = el.dataset.mode; savePrefs(); render(); break;
    case 'week-shift':
      S.week = addDays(S.week, 7 * Number(el.dataset.n));
      S.selected = range7(S.week).includes(S.today) ? S.today : S.week;
      render();
      await ensureRecurring();
      render();
      break;
    case 'week-today': S.week = weekStart(S.today); S.selected = S.today; render(); break;

    case 'toggle-preview': {
      const rect = el.getBoundingClientRect();
      const d = el.dataset.date;
      const pending = completePreview(id, d);
      celebrate(rect, d, null);
      await pending;
      break;
    }
    case 'toggle': {
      const t = byId(S.tasks, id);
      const wasOpen = t?.status === 'open';
      const rect = el.getBoundingClientRect();
      const pending = toggleDone(id);
      if (wasOpen) celebrate(rect, byId(S.tasks, id)?.date, id);
      await pending;
      break;
    }
    case 'edit': openEditor(id); break;
    case 'move': await moveTask(id, el.dataset.date || null); break;
    case 'revive-day': await reviveDay(el.dataset.date); break;

    case 'ed-close': S.ed = null; renderSheet(); break;
    case 'ed-save': await saveEditor(); break;
    case 'ed-date': captureEditor(); S.ed.date = el.dataset.date || null; renderSheet(); break;
    case 'ed-project': captureEditor(); S.ed.project_id = el.dataset.id || null; renderSheet(); break;
    case 'ed-delete': {
      const tid = S.ed.id;
      S.ed = null;
      renderSheet();
      await deleteTask(tid);
      toast('Задача удалена');
      break;
    }

    case 'rf-day': {
      S.rf.title = $('#rf-title')?.value || '';
      const i = Number(el.dataset.i);
      S.rf.weekdays = S.rf.weekdays.includes(i) ? S.rf.weekdays.filter((x) => x !== i) : [...S.rf.weekdays, i];
      render();
      break;
    }
    case 'rf-preset':
      S.rf.title = $('#rf-title')?.value || '';
      S.rf.weekdays = el.dataset.p === 'all' ? [0, 1, 2, 3, 4, 5, 6] : [0, 1, 2, 3, 4];
      render();
      break;
    case 'rf-project': S.rf.title = $('#rf-title')?.value || ''; S.rf.project_id = id || null; render(); break;
    case 'rf-edit': {
      const r = byId(S.recurring, id);
      if (r) { S.rf = { id: r.id, title: r.title, weekdays: [...r.weekdays], project_id: r.project_id }; render(); $('.main')?.scrollTo({ top: 0 }); window.scrollTo({ top: 0 }); }
      break;
    }
    case 'rf-cancel': S.rf = blankRule(); render(); break;
    case 'rf-toggle': await toggleRule(id); break;
    case 'rf-delete': await deleteRule(id); break;

    case 'logout':
      if (!confirm(api.kind === 'local' ? 'Выйти из демо-режима?' : 'Выйти из аккаунта?')) return;
      await api.signOut();
      location.reload();
      break;
    case 'change-password': {
      const p1 = prompt('Новый пароль (минимум 8 символов)');
      if (!p1) return;
      if (p1.length < 8) { toast('Пароль слишком короткий — нужно минимум 8 символов'); return; }
      const p2 = prompt('Повтори новый пароль');
      if (p1 !== p2) { toast('Пароли не совпали'); return; }
      try { await api.changePassword(p1); toast('Пароль изменён'); } catch (e) { console.error(e); toast('Не удалось сменить пароль'); }
      break;
    }
    case 'exit-demo':
      try { localStorage.removeItem('focus.mode'); } catch { /* */ }
      location.href = location.pathname;
      break;
    case 'demo':
      try { localStorage.setItem('focus.mode', 'demo'); } catch { /* */ }
      location.reload();
      break;
    default: break;
  }
});

document.addEventListener('submit', async (ev) => {
  const form = ev.target.closest('form[data-form]');
  if (!form) return;
  ev.preventDefault();
  const kind = form.dataset.form;

  if (kind === 'add') {
    const input = form.elements.title;
    const title = input.value;
    input.value = '';
    await addTask({ title, date: form.dataset.date || null, project_id: form.dataset.project || null });
  } else if (kind === 'project') {
    const name = form.elements.name.value;
    S.addingProject = false;
    await addProject(name);
  } else if (kind === 'rule') {
    await saveRule();
  } else if (kind === 'login') {
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Вхожу…';
    try {
      await api.signIn(form.elements.email.value.trim(), form.elements.password.value);
      S.loginError = '';
      await enterApp();
    } catch (e) {
      S.loginError = /invalid/i.test(e?.message || '') ? (CONFIG.loginEmail ? 'Неверный пароль' : 'Неверная почта или пароль') : 'Не получилось войти. Проверь интернет.';
      render();
    }
  } else if (kind === 'setup') {
    const url = form.elements.url.value.trim().replace(/\/+$/, '');
    const key = form.elements.key.value.trim();
    if (!/^https:\/\/.+/.test(url)) { S.loginError = 'Адрес должен начинаться с https://'; render(); return; }
    try { localStorage.setItem('focus.config', JSON.stringify({ url, key })); } catch { /* */ }
    location.reload();
  }
});

// Закрытие формы проекта при потере фокуса
document.addEventListener('focusout', (ev) => {
  if (ev.target.dataset?.focus === 'new-project' && S.addingProject) {
    setTimeout(() => { if (S.addingProject && document.activeElement?.dataset?.focus !== 'new-project') { S.addingProject = false; render(); } }, 120);
  }
});

document.addEventListener('change', (ev) => {
  if (ev.target.id === 'ed-date-input' && S.ed) {
    captureEditor();
    const v = ev.target.value;
    if (v && v < S.today) { toast('Нельзя выбрать прошедший день'); return; }
    S.ed.date = v || null;
    renderSheet();
  }
});

document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') {
    if (S.ed) { S.ed = null; renderSheet(); return; }
    if (S.addingProject) { S.addingProject = false; render(); return; }
    if (document.activeElement?.blur) document.activeElement.blur();
  }
  if (ev.key === 'Enter' && S.ed && ev.target.id === 'ed-title') { ev.preventDefault(); saveEditor(); return; }
  if (ev.key === 'Enter' && (ev.metaKey || ev.ctrlKey) && S.ed) { ev.preventDefault(); saveEditor(); return; }

  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '');
  if (typing || S.ed || S.screen !== 'app' || ev.metaKey || ev.ctrlKey || ev.altKey) return;
  // N — новая задача
  if (ev.key === 'n' || ev.key === 'т') {
    const input = document.querySelector('.add input');
    if (input) { ev.preventDefault(); input.focus(); }
  }
});

/* ---------- Перетаскивание: порядок внутри дня и перенос между днями ----------
   Мышь: тянем сразу. Палец: долгое нажатие (~0,35 с), потом тянем — обычный
   свайп по-прежнему прокручивает страницу. */

const SORT_STEP = 1024;
const LONG_PRESS = 350;

let press = null;          // нажатие, которое может стать перетаскиванием
let suppressClick = false; // гасим клик, который браузер шлёт после броска

const listOf = (zone) => (zone?.matches('[data-list]') ? zone : zone?.querySelector('ul[data-list]')) || null;
const listDate = (list) => (list.dataset.list === 'inbox' ? null : list.dataset.list || undefined);
const dragItems = (list) => Array.from(list.querySelectorAll(':scope > li.task[data-drag]:not(.drag-src)'));

function scrollerOf(el) {
  for (let n = el?.parentElement; n && n !== document.body; n = n.parentElement) {
    const oy = getComputedStyle(n).overflowY;
    if ((oy === 'auto' || oy === 'scroll') && n.scrollHeight > n.clientHeight) return n;
  }
  return document.scrollingElement;
}

document.addEventListener('pointerdown', (ev) => {
  if (S.screen !== 'app' || DRAG.on || press) return;
  if (ev.pointerType === 'mouse' && ev.button !== 0) return;
  const li = ev.target.closest?.('li.task[data-drag]');
  if (!li || !(li.closest('[data-list]') || li.classList.contains('missed')) || ev.target.closest('button, a, input, textarea, select')) return;
  press = { li, id: li.dataset.id, pid: ev.pointerId, touch: ev.pointerType !== 'mouse', x0: ev.clientX, y0: ev.clientY, x: ev.clientX, y: ev.clientY, timer: 0 };
  if (press.touch) {
    li.classList.add('drag-press');
    press.timer = setTimeout(() => { if (press) beginDrag(); }, LONG_PRESS);
  }
});

document.addEventListener('pointermove', (ev) => {
  if (!press || ev.pointerId !== press.pid) return;
  press.x = ev.clientX; press.y = ev.clientY;
  if (DRAG.on) { ev.preventDefault(); moveDrag(); return; }
  const dist = Math.hypot(press.x - press.x0, press.y - press.y0);
  if (press.touch) { if (dist > 8) cancelPress(); } // это прокрутка, а не перетаскивание
  else if (dist > 5) beginDrag();
}, { passive: false });

document.addEventListener('pointerup', (ev) => {
  if (!press || ev.pointerId !== press.pid) return;
  if (DRAG.on) dropDrag(); else cancelPress();
});
document.addEventListener('pointercancel', (ev) => {
  if (!press || ev.pointerId !== press.pid) return;
  if (DRAG.on) dropDrag(true); else cancelPress();
});

// Пока палец тащит задачу, страница не прокручивается и не всплывает меню
document.addEventListener('touchmove', (ev) => { if (DRAG.on) ev.preventDefault(); }, { passive: false });
document.addEventListener('contextmenu', (ev) => { if (DRAG.on || press?.touch) ev.preventDefault(); });
document.addEventListener('click', (ev) => {
  if (!suppressClick) return;
  suppressClick = false;
  ev.preventDefault();
  ev.stopImmediatePropagation();
}, true);

function cancelPress() {
  if (!press) return;
  clearTimeout(press.timer);
  press.li.classList.remove('drag-press');
  press = null;
}

function beginDrag() {
  const { li } = press;
  clearTimeout(press.timer);
  li.classList.remove('drag-press');
  if (!li.isConnected) { press = null; return; }
  document.activeElement?.blur?.();
  const r = li.getBoundingClientRect();
  const list = li.closest('[data-list]') || li.parentElement;

  // Летящая копия задачи — в той же «обёртке», чтобы выглядела так же
  const inCol = !!li.closest('.col');
  const ghost = document.createElement(inCol ? 'section' : 'div');
  ghost.className = `drag-ghost${inCol ? ' col' : ''}`;
  const ul = document.createElement('ul');
  ul.className = 'group bare';
  const copy = li.cloneNode(true);
  copy.removeAttribute('data-key');
  copy.querySelectorAll('[data-act]').forEach((n) => n.removeAttribute('data-act'));
  ul.appendChild(copy);
  ghost.appendChild(ul);
  Object.assign(ghost.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px` });
  document.body.appendChild(ghost);

  const slot = document.createElement('li');
  slot.className = 'drag-slot';
  slot.style.height = `${r.height}px`;
  li.before(slot);
  li.classList.add('drag-src');

  Object.assign(DRAG, {
    on: true, pending: false, id: press.id, li, ghost, slot, list,
    fromIndex: indexInList(list, slot),
    dx: press.x - r.left, dy: press.y - r.top, overDay: null, raf: 0,
  });
  document.body.classList.add('is-dragging');
  navigator.vibrate?.(8);
  ghost.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.035)' }], { duration: 220, easing: SPRING, fill: 'forwards' });
  moveDrag();
  autoScroll();
}

const indexInList = (list, slot) => {
  let i = 0;
  for (const n of list.children) { if (n === slot) return i; if (n.matches('li.task[data-drag]:not(.drag-src)')) i++; }
  return i;
};

function moveDrag() {
  const { ghost } = DRAG;
  ghost.style.left = `${press.x - DRAG.dx}px`;
  ghost.style.top = `${press.y - DRAG.dy}px`;

  const el = document.elementFromPoint(press.x, press.y);
  const zone = el?.closest('[data-list], [data-drop]');
  const list = listOf(zone);

  // Капсула дня в полосе недели: бросить задачу на этот день
  const dayBtn = !list && zone?.matches('.day[data-drop]') && zone.dataset.drop >= S.today ? zone : null;
  if (dayBtn !== DRAG.overDay) {
    DRAG.overDay?.classList.remove('drop-over');
    dayBtn?.classList.add('drop-over');
    DRAG.overDay = dayBtn;
  }
  if (list) placeSlot(list, press.y);
}

/** Ставит пустое место в список туда, где сейчас палец/курсор. */
function placeSlot(list, y) {
  const items = dragItems(list);
  let before = null;
  for (const n of items) {
    const r = n.getBoundingClientRect();
    if (y < r.top + r.height / 2) { before = n; break; }
  }
  const { slot } = DRAG;
  let ref;
  if (before) ref = before;
  else if (items.length) ref = items[items.length - 1].nextSibling;
  else ref = list.firstChild;
  if (ref === slot || (slot.parentNode === list && slot.nextSibling === ref)) return;

  // Соседи плавно расступаются
  const moved = [...dragItems(list), ...(slot.parentNode && slot.parentNode !== list ? dragItems(slot.parentNode) : [])];
  const first = new Map(moved.map((n) => [n, n.getBoundingClientRect().top]));
  list.insertBefore(slot, ref);
  DRAG.list = list;
  if (reduceMotion.matches) return;
  for (const n of moved) {
    const dy = first.get(n) - n.getBoundingClientRect().top;
    if (Math.abs(dy) > 1) n.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 260, easing: SPRING });
  }
}

function autoScroll() {
  if (!DRAG.on) return;
  const sc = scrollerOf(DRAG.list);
  const isDoc = sc === document.scrollingElement;
  const top = isDoc ? 0 : sc.getBoundingClientRect().top;
  const bottom = isDoc ? window.innerHeight : sc.getBoundingClientRect().bottom;
  const edge = 70;
  let v = 0;
  if (press.y < top + edge) v = -Math.ceil((top + edge - press.y) / 5);
  else if (press.y > bottom - edge) v = Math.ceil((press.y - (bottom - edge)) / 5);
  if (v) { sc.scrollTop += Math.max(-18, Math.min(18, v)); moveDrag(); }
  DRAG.raf = requestAnimationFrame(autoScroll);
}

function dropDrag(cancelled = false) {
  const { li, ghost, slot, overDay, id } = DRAG;
  cancelAnimationFrame(DRAG.raf);
  overDay?.classList.remove('drop-over');
  document.body.classList.remove('is-dragging');
  if (press.touch || Math.hypot(press.x - press.x0, press.y - press.y0) > 3) suppressClick = true;
  setTimeout(() => { suppressClick = false; }, 0);
  press = null;

  // Куда бросили
  let plan = null;
  const t = byId(S.tasks, id);
  if (!cancelled && t) {
    if (overDay) {
      plan = { date: overDay.dataset.drop, end: true };
    } else if (slot.parentNode) {
      const list = slot.parentNode;
      const ids = [];
      for (const n of list.children) {
        if (n === slot) ids.push(id);
        else if (n.matches('li.task[data-drag]:not(.drag-src)')) ids.push(n.dataset.id);
      }
      if (!list.matches('[data-list]')) plan = null; // вернули на прошедший день — ничего не меняем
      else plan = { date: listDate(list), ids, desc: list.dataset.list === 'inbox', moved: list !== li.parentNode || indexInList(list, slot) !== DRAG.fromIndex };
    }
  }

  // Возвращаем строку на новое место — оттуда её подхватит перерисовка
  if (plan && !plan.end) slot.replaceWith(li); else slot.remove();
  li.classList.remove('drag-src');
  DRAG.on = false;

  // Копия мягко садится на место
  const target = plan?.end ? overDay : li;
  const to = target?.isConnected ? target.getBoundingClientRect() : null;
  const from = ghost.getBoundingClientRect();
  if (to && !reduceMotion.matches) {
    const k = plan?.end ? 0.3 : 1;
    const tx = plan?.end ? to.left + to.width / 2 - from.left - from.width / 2 : to.left - from.left;
    const ty = plan?.end ? to.top + to.height / 2 - from.top - from.height / 2 : to.top - from.top;
    ghost.getAnimations().forEach((a) => a.cancel());
    ghost.animate([{ transform: 'scale(1.035)', opacity: 1 }, { transform: `translate(${tx}px, ${ty}px) scale(${k})`, opacity: plan?.end ? 0 : 1 }],
      { duration: plan?.end ? 380 : 260, easing: SPRING, fill: 'forwards' }).onfinish = () => ghost.remove();
  } else ghost.remove();

  if (plan) commitDrop(t, plan);
  else if (DRAG.pending) render();
  DRAG.pending = false;
}

/** Сохраняет новый день и место задачи. Порядок хранится в поле sort. */
async function commitDrop(t, plan) {
  const { date } = plan;
  if (date && date < S.today) { toast('Нельзя перенести на прошедший день'); render(); return; }
  const revive = t.status === 'missed'; // пропущенный повтор снова в работе
  const dateChanged = revive || (t.date || null) !== date;
  if (!dateChanged && !plan.moved && !plan.end) { render(); return; }

  const sortOf = (tid) => byId(S.tasks, tid)?.sort ?? 0;
  let sort = t.sort;
  let reseq = null;

  if (plan.end) {
    const others = tasksOn(date).filter((x) => x.status === 'open' && x.id !== t.id);
    sort = endSort(date, t.id);
  } else {
    const i = plan.ids.indexOf(t.id);
    const prev = i > 0 ? sortOf(plan.ids[i - 1]) : null;
    const next = i < plan.ids.length - 1 ? sortOf(plan.ids[i + 1]) : null;
    const dir = plan.desc ? -1 : 1; // во Входящих новые сверху — порядок обратный
    if (prev !== null && next !== null) {
      sort = (prev + next) / 2;
      if (Math.abs(next - prev) < 1e-3 || sort === prev || sort === next) reseq = plan.ids;
    } else if (prev !== null) sort = prev + dir * SORT_STEP;
    else if (next !== null) sort = next - dir * SORT_STEP;
  }

  const patch = { sort };
  if (dateChanged) {
    patch.date = date;
    if (date && !t.original_date) patch.original_date = date;
  }
  if (revive) Object.assign(patch, { status: 'open', carry_count: t.carry_count + 1 });

  if (reseq) {
    // Места между соседями не осталось — раздаём всем задачам дня новые номера
    const base = plan.desc ? Math.max(...reseq.map(sortOf)) : Math.min(...reseq.map(sortOf));
    const updates = reseq.map((tid, k) => ({ id: tid, sort: base + (plan.desc ? -k : k) * SORT_STEP }));
    if (dateChanged) { const { sort: _s, ...rest } = patch; Object.assign(t, rest); }
    for (const u of updates) { const x = byId(S.tasks, u.id); if (x) x.sort = u.sort; }
    render();
    await persist(() => Promise.all(updates.map((u) => api.update('tasks', u.id, u.id === t.id ? { ...patch, sort: u.sort } : { sort: u.sort }))));
  } else {
    await patchTask(t.id, patch);
  }

  if (dateChanged) toast(date ? `Перенесено: ${relDay(date).toLowerCase()}` : 'Перенесено во Входящие');
}

/* ==========================================================================
   Запуск
   ========================================================================== */

function getConfig() {
  if (CONFIG.supabaseUrl && CONFIG.supabaseKey) return { url: CONFIG.supabaseUrl, key: CONFIG.supabaseKey };
  try {
    const c = JSON.parse(localStorage.getItem('focus.config'));
    if (c?.url && c?.key) return c;
  } catch { /* */ }
  return null;
}

async function enterApp() {
  const session = await api.session();
  S.email = session?.user?.email || '';
  S.screen = 'app';
  await reload();
  await maintain();
  render();
}

let lastSync = 0;
async function syncIfNeeded(force = false) {
  if (S.screen !== 'app') return;
  const now = Date.now();
  const dayChanged = todayISO() !== S.today;
  if (!force && !dayChanged && now - lastSync < 15000) return;
  lastSync = now;
  try {
    if (dayChanged) {
      const wasCurrent = S.week === weekStart(S.today);
      const wasSelected = S.selected === S.today;
      S.today = todayISO();
      if (wasCurrent) S.week = weekStart(S.today);
      if (wasSelected) S.selected = S.today;
    }
    if (!S.ed) {
      await reload();
      await maintain();
      render();
    }
  } catch (e) { console.warn(e); }
}

async function boot() {
  const demo = new URLSearchParams(location.search).has('demo') || (() => { try { return localStorage.getItem('focus.mode') === 'demo'; } catch { return false; } })();
  const cfg = getConfig();

  if (demo) {
    try { localStorage.setItem('focus.mode', 'demo'); } catch { /* */ }
    api = makeLocal();
    if (api.isEmpty()) api.seed(demoData());
  } else if (cfg) {
    if (!window.supabase?.createClient) {
      $('#root').innerHTML = `<div class="auth"><div class="auth-card"><h1>Нет связи</h1><p>Не удалось загрузить сервис синхронизации. Проверь интернет и обнови страницу.</p></div></div>`;
      return;
    }
    api = makeSupabase(cfg.url, cfg.key);
  } else {
    S.screen = 'setup';
    render();
    return;
  }

  try {
    const session = await api.session();
    if (!session) { S.screen = 'login'; render(); return; }
    await enterApp();
  } catch (e) {
    console.error(e);
    S.screen = 'login';
    S.loginError = 'Не удалось загрузить данные. Войди снова.';
    render();
  }

  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') syncIfNeeded(); });
  window.addEventListener('focus', () => syncIfNeeded());
  setInterval(() => { if (todayISO() !== S.today) syncIfNeeded(true); }, 30000);
}

/* ---------- Демо-данные ---------- */

function demoData() {
  const today = todayISO();
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const now = new Date().toISOString();
  const P = [
    { id: uid(), name: 'Работа', color: 0, created_at: now },
    { id: uid(), name: 'Спорт', color: 1, created_at: now },
    { id: uid(), name: 'Личное', color: 2, created_at: now },
  ];
  const gym = { id: uid(), title: 'Тренировка', weekdays: [0, 2, 4], project_id: P[1].id, start_date: addDays(today, -35), active: true, created_at: now };
  const read = { id: uid(), title: 'Читать 30 минут', weekdays: [0, 1, 2, 3, 4, 5, 6], project_id: P[2].id, start_date: addDays(today, -35), active: true, created_at: now };
  const titles = ['Ответить на письма', 'Созвон с командой', 'Подготовить отчёт', 'Сверстать лендинг', 'Разобрать документы', 'Оплатить счета',
    'Написать пост', 'Позвонить маме', 'Обновить портфолио', 'Сходить в магазин', 'Сделать ревью макета', 'Записаться к врачу', 'Купить подарок', 'Почистить почту'];
  const tasks = [];
  const mk = (f) => tasks.push({ id: uid(), notes: '', project_id: null, recurring_id: null, done_at: null, carry_count: 0, slips: [], sort: tasks.length, created_at: now, ...f });

  for (let back = 34; back >= 1; back--) {
    const d = addDays(today, -back);
    const older = back > 7;
    const n = 2 + Math.floor(rnd() * 3);
    for (let k = 0; k < n; k++) {
      const title = titles[Math.floor(rnd() * titles.length)];
      const proj = rnd() < 0.6 ? P[0].id : rnd() < 0.5 ? P[2].id : null;
      const slipChance = older ? 0.32 : 0.18;
      if (rnd() < slipChance) {
        const delay = 1 + Math.floor(rnd() * 2);
        const doneDay = addDays(d, delay);
        const slips = Array.from({ length: delay }, (_, i) => addDays(d, i));
        if (doneDay < today) mk({ title, project_id: proj, date: doneDay, original_date: d, status: 'done', done_at: new Date(parse(doneDay).getTime() + 15 * 3600e3).toISOString(), carry_count: delay, slips });
        else mk({ title, project_id: proj, date: today, original_date: d, status: 'open', carry_count: slips.length, slips });
      } else {
        mk({ title, project_id: proj, date: d, original_date: d, status: 'done', done_at: new Date(parse(d).getTime() + 14 * 3600e3).toISOString() });
      }
    }
    if (gym.weekdays.includes(wdIdx(d))) {
      const ok = rnd() < (older ? 0.65 : 0.85);
      mk({ title: gym.title, project_id: gym.project_id, recurring_id: gym.id, date: d, original_date: d, status: ok ? 'done' : 'missed', slips: ok ? [] : [d], done_at: ok ? new Date(parse(d).getTime() + 19 * 3600e3).toISOString() : null });
    }
    const okRead = rnd() < (older ? 0.55 : 0.8);
    mk({ title: read.title, project_id: read.project_id, recurring_id: read.id, date: d, original_date: d, status: okRead ? 'done' : 'missed', slips: okRead ? [] : [d], done_at: okRead ? new Date(parse(d).getTime() + 22 * 3600e3).toISOString() : null });
  }

  mk({ title: 'Отправить коммерческое предложение', project_id: P[0].id, date: today, original_date: addDays(today, -3), status: 'open', carry_count: 3, slips: [addDays(today, -3), addDays(today, -2), addDays(today, -1)] });
  mk({ title: 'Утренний разбор задач', project_id: null, date: today, original_date: today, status: 'done', done_at: now });
  mk({ title: 'Созвон с клиентом в 15:00', project_id: P[0].id, date: today, original_date: today, status: 'open', notes: 'Обсудить сроки и бюджет' });
  mk({ title: 'Купить продукты на неделю', project_id: P[2].id, date: today, original_date: today, status: 'open' });
  for (let i = 1; i <= 4; i++) {
    const d = addDays(today, i);
    if (weekStart(d) !== weekStart(today)) break;
    mk({ title: titles[(i * 3) % titles.length], project_id: P[0].id, date: d, original_date: d, status: 'open' });
  }
  mk({ title: 'Идея: сделать рассылку для клиентов', date: null, original_date: null, status: 'open', sort: 1e15 });
  mk({ title: 'Посмотреть курс по анимации', date: null, original_date: null, status: 'open', project_id: P[2].id, sort: 1e15 + 1 });

  return { tasks, projects: P, recurring: [gym, read] };
}

boot();
