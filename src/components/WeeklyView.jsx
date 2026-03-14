import { useState } from 'react';
import { getCurrentWeek, getWeekDates, isToday, isPast, getPhase } from '../utils/dates';
import { getWeekData } from '../data/program';

const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function SessionCard({ day, weekData }) {
  const key = DAY_KEYS[day];
  const strength = weekData.strength[key];
  const run = weekData.runs?.[key];

  if (key === 'sun') {
    return (
      <div className="p-3">
        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-dim/15 text-dim uppercase">REST</span>
        <p className="text-xs text-dim mt-2">Extended mobility + light walk only</p>
      </div>
    );
  }

  if (strength) {
    return (
      <div className="p-3 space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-accent/15 text-accent uppercase">LIFT</span>
          <span className="text-sm font-semibold">{strength.title}</span>
        </div>
        <div className="space-y-1">
          {strength.exercises.map((ex, i) => (
            <div key={i} className="flex justify-between text-xs">
              <span className="text-text">{ex.name}</span>
              <span className="font-mono text-dim">
                {ex.sets}x{ex.reps} {typeof ex.weight === 'number' && ex.weight > 0 ? `${ex.weight}kg` : typeof ex.weight === 'string' ? ex.weight : ''}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (run) {
    const typeColors = {
      easy: 'bg-green/15 text-green', tempo: 'bg-yellow/15 text-yellow',
      intervals: 'bg-accent/15 text-accent', race: 'bg-red/15 text-red',
      long: 'bg-green/15 text-green',
    };
    return (
      <div className="p-3 space-y-2">
        <div className="flex items-center gap-2">
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${typeColors[run.type] || 'bg-teal/15 text-teal'}`}>
            {run.type}
          </span>
          <span className="text-sm font-semibold">{run.dist}km</span>
          {run.pace && <span className="text-xs text-dim">@ {run.pace}/km</span>}
        </div>
        <p className="text-xs text-dim">{run.detail}</p>
      </div>
    );
  }

  return <div className="p-3 text-xs text-dim">No session</div>;
}

export default function WeeklyView() {
  const currentWeek = getCurrentWeek();
  const [week, setWeek] = useState(currentWeek);
  const weekData = getWeekData(week);
  const dates = getWeekDates(week);
  const phase = getPhase(week);
  const [selectedDay, setSelectedDay] = useState(new Date().getDay());

  return (
    <div className="space-y-4">
      {/* Week selector */}
      <div className="bg-surface border border-border rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <button onClick={() => setWeek(w => Math.max(1, w - 1))} className="text-accent font-mono text-sm px-2">◀</button>
          <div className="text-center">
            <div className="font-mono text-xs text-dim">Phase {phase} / {weekData.type === 'deload' ? 'DELOAD' : weekData.type === 'test' ? 'TEST' : weekData.type?.toUpperCase()}</div>
            <div className="font-mono text-lg font-bold">Week {week}</div>
            {weekData.runs && <div className="font-mono text-xs text-teal">{weekData.runs.total}km running</div>}
          </div>
          <button onClick={() => setWeek(w => Math.min(24, w + 1))} className="text-accent font-mono text-sm px-2">▶</button>
        </div>

        {/* Day pills */}
        <div className="flex gap-1">
          {dates.map((date, i) => {
            const dayIdx = date.getDay();
            const active = selectedDay === dayIdx;
            const today = isToday(date);
            const past = isPast(date);
            return (
              <button key={i} onClick={() => setSelectedDay(dayIdx)}
                className={`flex-1 py-2 rounded-lg text-center transition-all ${
                  active ? 'bg-accent/20 border border-accent/40' :
                  today ? 'bg-surface2 border border-teal/30' :
                  'bg-surface2 border border-transparent'
                } ${past && !today ? 'opacity-50' : ''}`}>
                <div className={`text-[10px] font-mono font-bold ${today ? 'text-teal' : active ? 'text-accent' : 'text-dim'}`}>
                  {DAY_LABELS[dayIdx]}
                </div>
                <div className={`text-xs font-mono ${active ? 'text-text' : 'text-dim'}`}>{date.getDate()}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected day detail */}
      <div className="bg-surface border border-border rounded-xl overflow-hidden">
        <div className="px-4 py-2 border-b border-border">
          <span className="font-mono text-xs font-bold text-accent uppercase">{DAY_LABELS[selectedDay]}</span>
        </div>
        <SessionCard day={selectedDay} weekData={weekData} />
      </div>

      {/* Week overview */}
      <div className="bg-surface border border-border rounded-xl p-4">
        <div className="font-mono text-xs font-bold text-teal uppercase tracking-wider mb-3">Full Week</div>
        {[1, 2, 3, 4, 5, 6, 0].map(dayIdx => {
          const key = DAY_KEYS[dayIdx];
          const s = weekData.strength[key];
          const ru = weekData.runs?.[key];
          const label = s ? s.title : ru ? `Run: ${ru.type} (${ru.dist}km)` : dayIdx === 0 ? 'REST' : '';
          const typeClass = s ? 'text-accent' : ru ? 'text-teal' : 'text-dim';
          return (
            <button key={dayIdx} onClick={() => setSelectedDay(dayIdx)}
              className="flex items-center gap-2 w-full py-2 border-b border-border last:border-b-0 text-left">
              <span className="font-mono text-xs font-bold w-8 text-accent">{DAY_LABELS[dayIdx]}</span>
              <span className={`text-sm ${typeClass}`}>{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
