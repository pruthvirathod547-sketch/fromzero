export const PROGRAM_START = new Date('2026-03-09T00:00:00');
const DAY_MS = 24 * 60 * 60 * 1000;

function getFreezeState() {
  try {
    const raw = localStorage.getItem('freeze_state');
    return raw ? JSON.parse(raw) : { frozen: false, frozenAt: null, totalFrozenDays: 0, freezeLog: [] };
  } catch { return { frozen: false, frozenAt: null, totalFrozenDays: 0, freezeLog: [] }; }
}

export function isFrozen() {
  return getFreezeState().frozen;
}

export function getFrozenDays() {
  const state = getFreezeState();
  let total = state.totalFrozenDays || 0;
  if (state.frozen && state.frozenAt) {
    const frozenStart = new Date(state.frozenAt);
    frozenStart.setHours(0, 0, 0, 0);
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    total += Math.max(0, Math.floor((now - frozenStart) / DAY_MS));
  }
  return total;
}

export function toggleFreeze() {
  const state = getFreezeState();
  const now = new Date();
  const todayKey = now.toISOString().slice(0, 10);

  if (state.frozen) {
    const frozenStart = new Date(state.frozenAt);
    frozenStart.setHours(0, 0, 0, 0);
    now.setHours(0, 0, 0, 0);
    const daysFrozen = Math.max(0, Math.floor((now - frozenStart) / DAY_MS));
    state.totalFrozenDays = (state.totalFrozenDays || 0) + daysFrozen;
    state.freezeLog = [...(state.freezeLog || []), { from: state.frozenAt, to: todayKey, days: daysFrozen }];
    state.frozen = false;
    state.frozenAt = null;
  } else {
    state.frozen = true;
    state.frozenAt = todayKey;
  }

  localStorage.setItem('freeze_state', JSON.stringify(state));
  return state;
}

export function getFreezeLog() {
  return getFreezeState().freezeLog || [];
}

export function isDateFrozen(dateStr) {
  const state = getFreezeState();
  for (const entry of (state.freezeLog || [])) {
    if (dateStr >= entry.from && dateStr <= entry.to) return true;
  }
  if (state.frozen && state.frozenAt && dateStr >= state.frozenAt) return true;
  return false;
}

export function getEffectiveStart() {
  const frozenDays = getFrozenDays();
  const start = new Date(PROGRAM_START);
  start.setDate(start.getDate() + frozenDays);
  return start;
}

export function getCurrentWeek() {
  const state = getFreezeState();
  if (state.frozen && state.frozenAt) {
    const frozenStart = new Date(state.frozenAt);
    frozenStart.setHours(0, 0, 0, 0);
    const priorFrozen = state.totalFrozenDays || 0;
    const diff = frozenStart - PROGRAM_START - priorFrozen * DAY_MS;
    const weekNum = Math.floor(diff / (7 * DAY_MS)) + 1;
    return Math.max(1, Math.min(24, weekNum));
  }
  const now = new Date();
  const frozenDays = getFrozenDays();
  const effectiveDiff = now - PROGRAM_START - frozenDays * DAY_MS;
  const weekNum = Math.floor(effectiveDiff / (7 * DAY_MS)) + 1;
  return Math.max(1, Math.min(24, weekNum));
}

export function getPhase(week) {
  if (week <= 8) return 1;
  if (week <= 16) return 2;
  return 3;
}

export function getDayOfWeek() {
  return new Date().getDay();
}

export function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

export function getYesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

export function getWeekDates(weekNum) {
  const frozenDays = getFrozenDays();
  const start = new Date(PROGRAM_START);
  start.setDate(start.getDate() + frozenDays + (weekNum - 1) * 7);
  const dates = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    dates.push(d);
  }
  return dates;
}

export function formatDate(d) {
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export function dayName(d) {
  return DAY_NAMES[d instanceof Date ? d.getDay() : d];
}

export function isToday(date) {
  const now = new Date();
  return date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();
}

export function isPast(date) {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return date < now;
}
