import { useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { PROGRAM_START, getCurrentWeek, isDateFrozen } from '../utils/dates';
import { getTodaySession, getWeekData } from '../data/program';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY_HEADERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

function getMonthDays(year, month) {
  const first = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0).getDate();
  let startDay = first.getDay() - 1;
  if (startDay < 0) startDay = 6;
  const days = [];
  for (let i = 0; i < startDay; i++) days.push(null);
  for (let d = 1; d <= lastDay; d++) days.push(new Date(year, month, d));
  return days;
}

function dateKey(d) {
  return d.toISOString().slice(0, 10);
}

function getWeekNum(d) {
  const diff = d - PROGRAM_START;
  return Math.floor(diff / (7 * 24 * 60 * 60 * 1000)) + 1;
}

function getDayStatus(d, allChecks, runLog) {
  const key = dateKey(d);
  const checks = allChecks[key];
  const now = new Date();
  now.setHours(23, 59, 59);
  if (d > now) return 'future';

  const weekNum = getWeekNum(d);
  if (weekNum < 1 || weekNum > 24) return 'outside';

  const dayOfWeek = d.getDay();
  if (dayOfWeek === 0) return checks && Object.values(checks).some(v => v) ? 'rest-done' : 'rest';

  if (isDateFrozen(key)) return 'frozen';

  const hasChecks = checks && Object.values(checks).filter(v => v).length >= 5;
  const hasRun = runLog.some(r => r.date === key);

  if (hasChecks) return 'complete';
  if (hasRun || (checks && Object.values(checks).some(v => v))) return 'partial';
  return 'missed';
}

const STATUS_COLORS = {
  complete: 'bg-green',
  partial: 'bg-yellow',
  missed: 'bg-surface2',
  rest: 'bg-surface2',
  'rest-done': 'bg-teal/40',
  frozen: 'bg-blue/30',
  future: 'bg-transparent',
  outside: 'bg-transparent',
};

const STATUS_BORDERS = {
  complete: 'border-green/50',
  partial: 'border-yellow/50',
  missed: 'border-border',
  rest: 'border-border',
  'rest-done': 'border-teal/30',
  frozen: 'border-blue/40',
  future: 'border-border/30',
  outside: 'border-transparent',
};

export default function Calendar() {
  const today = new Date();
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [selectedDate, setSelectedDate] = useState(null);
  const [allChecks] = useLocalStorage('training_checks', {});
  const [runLog] = useLocalStorage('run_log', []);

  const days = getMonthDays(viewYear, viewMonth);
  const todayKey = dateKey(today);

  function prevMonth() {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  }
  function nextMonth() {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  }

  const programDays = days.filter(d => d && getWeekNum(d) >= 1 && getWeekNum(d) <= 24 && d <= today);
  const completeDays = programDays.filter(d => getDayStatus(d, allChecks, runLog) === 'complete').length;
  const totalDays = programDays.filter(d => d.getDay() !== 0).length;

  function getDayDetail(d) {
    if (!d) return null;
    const key = dateKey(d);
    const weekNum = getWeekNum(d);
    if (weekNum < 1 || weekNum > 24) return null;

    const weekData = getWeekData(weekNum);
    const dayMap = { 1: 'mon', 2: 'tue', 3: 'wed', 4: 'thu', 5: 'fri', 6: 'sat', 0: 'sun' };
    const dayKey = dayMap[d.getDay()];

    const strength = weekData.strength[dayKey];
    const run = weekData.runs?.[dayKey];
    const checks = allChecks[key] || {};
    const dayRuns = runLog.filter(r => r.date === key);
    const checkedCount = Object.values(checks).filter(v => v).length;

    return { weekNum, dayKey, strength, run, checks, checkedCount, dayRuns, date: d };
  }

  const detail = selectedDate ? getDayDetail(selectedDate) : null;

  return (
    <div className="space-y-4">
      {/* Month header */}
      <div className="bg-surface border border-border rounded-xl p-4">
        <div className="flex items-center justify-between mb-4">
          <button onClick={prevMonth} className="text-accent font-mono text-sm px-2">◀</button>
          <div className="text-center">
            <div className="font-mono text-lg font-bold">{MONTH_NAMES[viewMonth]} {viewYear}</div>
            {totalDays > 0 && (
              <div className="font-mono text-[11px] text-dim">{completeDays}/{totalDays} training days completed</div>
            )}
          </div>
          <button onClick={nextMonth} className="text-accent font-mono text-sm px-2">▶</button>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 gap-1 mb-1">
          {DAY_HEADERS.map((d, i) => (
            <div key={i} className="text-center text-[10px] font-mono text-dim font-bold">{d}</div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-1">
          {days.map((d, i) => {
            if (!d) return <div key={`empty-${i}`} />;
            const status = getDayStatus(d, allChecks, runLog);
            const isToday = dateKey(d) === todayKey;
            const isSelected = selectedDate && dateKey(d) === dateKey(selectedDate);
            return (
              <button key={dateKey(d)} onClick={() => setSelectedDate(d)}
                className={`aspect-square rounded-lg flex items-center justify-center text-xs font-mono relative border ${STATUS_BORDERS[status]} ${
                  isSelected ? 'ring-2 ring-accent' : ''
                } ${isToday ? 'ring-1 ring-teal' : ''}`}>
                <div className={`w-full h-full rounded-lg flex items-center justify-center ${STATUS_COLORS[status]} ${
                  status === 'future' || status === 'outside' ? 'opacity-30' : ''
                }`}>
                  <span className={`${isToday ? 'text-teal font-bold' : status === 'complete' ? 'text-bg font-bold' : 'text-text'}`}>
                    {d.getDate()}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex gap-3 mt-3 justify-center">
          {[['complete', 'All done', 'bg-green'], ['partial', 'Partial', 'bg-yellow'], ['frozen', 'Frozen', 'bg-blue/30'], ['missed', 'Missed', 'bg-surface2']].map(([, label, bg]) => (
            <div key={label} className="flex items-center gap-1">
              <div className={`w-2.5 h-2.5 rounded ${bg}`} />
              <span className="text-[10px] text-dim font-mono">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Selected day detail */}
      {detail && (
        <div className="bg-surface border border-border rounded-xl p-4">
          <div className="flex justify-between items-center mb-3">
            <div className="font-mono text-xs font-bold text-accent uppercase">
              {detail.date.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}
            </div>
            <div className="font-mono text-[11px] text-dim">Week {detail.weekNum}</div>
          </div>

          {/* Checklist summary */}
          <div className="mb-3">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-[11px] text-dim">Checklist:</span>
              <span className={`font-mono text-xs font-bold ${detail.checkedCount >= 8 ? 'text-green' : detail.checkedCount >= 4 ? 'text-yellow' : 'text-dim'}`}>
                {detail.checkedCount} items
              </span>
            </div>
            <div className="h-1 bg-border rounded-full overflow-hidden">
              <div className={`h-full rounded-full ${detail.checkedCount >= 8 ? 'bg-green' : detail.checkedCount >= 4 ? 'bg-yellow' : 'bg-dim'}`}
                style={{ width: `${Math.min(100, (detail.checkedCount / 15) * 100)}%` }} />
            </div>
          </div>

          {/* Workout */}
          {detail.strength && (
            <div className="mb-3">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-accent/15 text-accent uppercase">LIFT</span>
                <span className="text-sm font-semibold">{detail.strength.title}</span>
              </div>
              {detail.strength.exercises.map((ex, i) => (
                <div key={i} className="flex justify-between text-xs py-0.5">
                  <span className="text-dim">{ex.name}</span>
                  <span className="font-mono text-dim">{ex.sets}x{ex.reps} {typeof ex.weight === 'number' && ex.weight > 0 ? `${ex.weight}kg` : ''}</span>
                </div>
              ))}
            </div>
          )}

          {detail.run && (
            <div className="mb-3">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-teal/15 text-teal uppercase">{detail.run.type}</span>
                <span className="text-sm">{detail.run.dist}km @ {detail.run.pace}/km</span>
              </div>
              <div className="text-xs text-dim">{detail.run.detail}</div>
            </div>
          )}

          {detail.dayKey === 'sun' && (
            <div className="text-xs text-dim">REST DAY — Extended mobility + light walk only</div>
          )}

          {/* Logged runs */}
          {detail.dayRuns.length > 0 && (
            <div className="mt-2 pt-2 border-t border-border">
              <div className="font-mono text-[10px] text-teal uppercase mb-1">Logged Runs</div>
              {detail.dayRuns.map((r, i) => (
                <div key={i} className="flex gap-3 text-xs font-mono">
                  <span>{r.distance}km</span>
                  <span className="text-teal">{r.time}</span>
                  <span className="text-dim">{r.pace}/km</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Weekly summary */}
      <WeeklySummary allChecks={allChecks} runLog={runLog} />
    </div>
  );
}

function WeeklySummary({ allChecks, runLog }) {
  const week = getCurrentWeek();
  const weekData = getWeekData(week);
  const start = new Date(PROGRAM_START);
  start.setDate(start.getDate() + (week - 1) * 7);

  let trainDays = 0;
  let totalChecked = 0;
  let perfectDays = 0;

  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    const key = dateKey(d);
    const checks = allChecks[key];
    if (!checks) continue;
    const ct = Object.values(checks).filter(v => v).length;
    totalChecked += ct;
    if (ct >= 5) trainDays++;
    if (ct >= 15) perfectDays++;
  }

  const weekRuns = runLog.filter(r => {
    const d = new Date(r.date);
    const end = new Date(start);
    end.setDate(end.getDate() + 7);
    return d >= start && d < end;
  });
  const weekKm = weekRuns.reduce((s, r) => s + r.distance, 0);
  const targetKm = weekData.runs?.total || 0;

  return (
    <div className="bg-surface border border-border rounded-xl p-4">
      <div className="font-mono text-xs font-bold text-yellow uppercase tracking-wider mb-3">Week {week} Summary</div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <div className="text-[10px] text-dim font-mono">Training Days</div>
          <div className="font-mono text-lg font-bold text-accent">{trainDays}<span className="text-xs text-dim">/6</span></div>
        </div>
        <div>
          <div className="text-[10px] text-dim font-mono">Perfect Days</div>
          <div className="font-mono text-lg font-bold text-green">{perfectDays}<span className="text-xs text-dim">/7</span></div>
        </div>
        <div>
          <div className="text-[10px] text-dim font-mono">Running</div>
          <div className="font-mono text-lg font-bold text-teal">{weekKm.toFixed(1)}<span className="text-xs text-dim">/{targetKm}km</span></div>
        </div>
        <div>
          <div className="text-[10px] text-dim font-mono">Avg Checks/Day</div>
          <div className="font-mono text-lg font-bold">{trainDays > 0 ? (totalChecked / 7).toFixed(1) : '—'}</div>
        </div>
      </div>
    </div>
  );
}
