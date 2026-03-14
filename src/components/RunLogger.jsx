import { useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { getCurrentWeek, getTodayKey } from '../utils/dates';
import { getWeekData } from '../data/program';

function parsePace(distKm, timeStr) {
  const parts = timeStr.split(':');
  if (parts.length !== 2) return null;
  const totalMin = parseInt(parts[0]) * 60 + parseInt(parts[1]);
  if (!totalMin || !distKm) return null;
  const paceSeconds = (totalMin / distKm);
  const m = Math.floor(paceSeconds / 60);
  const s = Math.round(paceSeconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

const TYPE_COLORS = {
  easy: 'bg-green/15 text-green', tempo: 'bg-yellow/15 text-yellow',
  intervals: 'bg-accent/15 text-accent', race: 'bg-red/15 text-red',
};

export default function RunLogger() {
  const [runs, setRuns] = useLocalStorage('run_log', []);
  const [form, setForm] = useState({ distance: '', time: '', type: 'easy', notes: '' });
  const [showForm, setShowForm] = useState(false);
  const week = getCurrentWeek();
  const weekData = getWeekData(week);
  const weekRuns = weekData.runs;

  function logRun() {
    const dist = parseFloat(form.distance);
    if (!dist || !form.time) return;
    const pace = parsePace(dist, form.time);
    setRuns(prev => [...prev, {
      id: Date.now(), date: getTodayKey(), distance: dist,
      time: form.time, pace, type: form.type, notes: form.notes,
    }]);
    setForm({ distance: '', time: '', type: 'easy', notes: '' });
    setShowForm(false);
  }

  function deleteRun(id) {
    setRuns(prev => prev.filter(r => r.id !== id));
  }

  const thisWeekRuns = runs.filter(r => {
    const d = new Date(r.date);
    const start = new Date('2026-03-09');
    start.setDate(start.getDate() + (week - 1) * 7);
    const end = new Date(start);
    end.setDate(end.getDate() + 7);
    return d >= start && d < end;
  });

  const thisWeekKm = thisWeekRuns.reduce((sum, r) => sum + r.distance, 0);
  const targetKm = weekRuns?.total || 0;
  const fiveKRuns = runs.filter(r => r.type === 'race' || r.notes?.toLowerCase().includes('5k'));

  return (
    <div className="space-y-4">
      {/* This week's target */}
      <div className="bg-surface border border-border rounded-xl p-4">
        <div className="font-mono text-xs font-bold text-teal uppercase tracking-wider mb-3">Week {week} Running</div>
        <div className="flex items-end gap-2 mb-3">
          <span className="text-3xl font-bold font-mono text-teal">{thisWeekKm.toFixed(1)}</span>
          <span className="text-sm text-dim font-mono mb-1">/ {targetKm}km</span>
        </div>
        <div className="h-2 bg-border rounded-full overflow-hidden mb-3">
          <div className="h-full bg-teal rounded-full transition-all"
            style={{ width: `${Math.min(100, (thisWeekKm / Math.max(1, targetKm)) * 100)}%` }} />
        </div>
        {weekRuns && (
          <div className="space-y-2">
            {['tue', 'thu', 'sat'].map(day => {
              const run = weekRuns[day];
              if (!run) return null;
              return (
                <div key={day} className="flex items-center gap-2">
                  <span className="font-mono text-xs text-accent w-7 uppercase">{day}</span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${TYPE_COLORS[run.type] || 'bg-teal/15 text-teal'}`}>
                    {run.type}
                  </span>
                  <span className="text-xs text-dim flex-1 truncate">{run.detail}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Log button */}
      <button onClick={() => setShowForm(!showForm)}
        className="w-full py-3 font-mono text-sm font-bold text-accent bg-accent/10 border border-accent/30 rounded-xl">
        {showForm ? 'Cancel' : '+ Log a Run'}
      </button>

      {/* Log form */}
      {showForm && (
        <div className="bg-surface border border-border rounded-xl p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] text-dim font-mono block mb-1">Distance (km)</label>
              <input type="number" step="0.1" value={form.distance}
                onChange={e => setForm(p => ({ ...p, distance: e.target.value }))}
                className="w-full text-sm" placeholder="5.0" />
            </div>
            <div>
              <label className="text-[10px] text-dim font-mono block mb-1">Time (mm:ss)</label>
              <input type="text" value={form.time}
                onChange={e => setForm(p => ({ ...p, time: e.target.value }))}
                className="w-full text-sm" placeholder="25:30" />
            </div>
          </div>
          <div>
            <label className="text-[10px] text-dim font-mono block mb-1">Type</label>
            <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}
              className="w-full text-sm">
              <option value="easy">Easy</option>
              <option value="tempo">Tempo</option>
              <option value="intervals">Intervals</option>
              <option value="race">Race / Time Trial</option>
            </select>
          </div>
          <div>
            <label className="text-[10px] text-dim font-mono block mb-1">Notes</label>
            <input type="text" value={form.notes}
              onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
              className="w-full text-sm" placeholder="5K time trial, felt good..." />
          </div>
          {form.distance && form.time && (
            <div className="text-sm font-mono text-teal">
              Pace: {parsePace(parseFloat(form.distance), form.time) || '—'}/km
            </div>
          )}
          <button onClick={logRun}
            className="w-full py-2.5 font-mono text-sm font-bold text-green bg-green/10 border border-green/30 rounded-lg">
            Save Run
          </button>
        </div>
      )}

      {/* 5K Time Trials */}
      {fiveKRuns.length > 0 && (
        <div className="bg-surface border border-border rounded-xl p-4">
          <div className="font-mono text-xs font-bold text-red uppercase tracking-wider mb-3">5K Time Trials</div>
          {fiveKRuns.map(r => (
            <div key={r.id} className="flex justify-between items-center py-1.5 border-b border-border last:border-b-0">
              <span className="text-xs font-mono text-dim">{r.date}</span>
              <span className="text-sm font-mono font-bold text-red">{r.time}</span>
              <span className="text-xs font-mono text-dim">{r.pace}/km</span>
            </div>
          ))}
        </div>
      )}

      {/* Run history */}
      <div className="bg-surface border border-border rounded-xl p-4">
        <div className="font-mono text-xs font-bold text-dim uppercase tracking-wider mb-3">
          Run History ({runs.length})
        </div>
        {runs.length === 0 ? (
          <p className="text-xs text-dim">No runs logged yet. Hit "+ Log a Run" after your next session.</p>
        ) : (
          <div className="space-y-0">
            {runs.slice(-15).reverse().map(r => (
              <div key={r.id} className="flex items-center gap-2 py-2 border-b border-border last:border-b-0">
                <span className="text-xs font-mono text-dim w-20">{r.date}</span>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${TYPE_COLORS[r.type] || 'bg-teal/15 text-teal'}`}>
                  {r.type}
                </span>
                <span className="text-xs font-mono flex-1">{r.distance}km</span>
                <span className="text-xs font-mono text-teal">{r.time}</span>
                <span className="text-xs font-mono text-dim">{r.pace}/km</span>
                <button onClick={() => deleteRun(r.id)} className="text-red text-xs ml-1">✕</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
