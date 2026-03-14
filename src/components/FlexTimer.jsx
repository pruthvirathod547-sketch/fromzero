import { useState, useEffect, useRef, useCallback } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { DAILY_ROUTINE, EXTENDED_ROUTINE, SPLIT_MILESTONES } from '../data/flexibility';
import { getCurrentWeek, getTodayKey } from '../utils/dates';
import { hapticComplete, hapticTap } from '../utils/haptics';

function beep() {
  hapticComplete();
}

function Timer({ duration, onComplete, exerciseName, autoStart = false }) {
  const [remaining, setRemaining] = useState(duration);
  const [running, setRunning] = useState(autoStart);
  const intervalRef = useRef(null);

  useEffect(() => {
    setRemaining(duration);
    setRunning(autoStart);
  }, [duration, exerciseName, autoStart]);

  useEffect(() => {
    if (running && remaining > 0) {
      intervalRef.current = setInterval(() => {
        setRemaining(prev => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            setRunning(false);
            beep();
            onComplete?.();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [running, remaining, onComplete]);

  const pct = ((duration - remaining) / duration) * 100;

  return (
    <div className="flex flex-col items-center py-6">
      <div className="relative w-40 h-40 mb-4">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="45" fill="none" stroke="#2a2a2a" strokeWidth="6" />
          <circle cx="50" cy="50" r="45" fill="none" stroke={remaining === 0 ? '#2ecc71' : '#ff6b35'}
            strokeWidth="6" strokeLinecap="round" strokeDasharray={`${pct * 2.827} 282.7`}
            className="transition-all duration-1000" />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-mono text-4xl font-bold">{remaining}</span>
        </div>
      </div>
      <div className="flex gap-3">
        <button onClick={() => { hapticTap(); setRunning(!running); }}
          className={`px-6 py-2 rounded-lg font-mono text-sm font-bold ${
            running ? 'bg-red/20 text-red border border-red/30' : 'bg-accent/20 text-accent border border-accent/30'
          }`}>
          {running ? 'Pause' : remaining === duration ? 'Start' : remaining === 0 ? 'Done' : 'Resume'}
        </button>
        <button onClick={() => { setRemaining(duration); setRunning(false); }}
          className="px-4 py-2 rounded-lg font-mono text-sm text-dim bg-surface2 border border-border">
          Reset
        </button>
      </div>
    </div>
  );
}

export default function FlexTimer() {
  const isSunday = new Date().getDay() === 0;
  const routine = isSunday ? [...DAILY_ROUTINE, ...EXTENDED_ROUTINE] : DAILY_ROUTINE;
  const [activeIdx, setActiveIdx] = useState(null);
  const [flowMode, setFlowMode] = useState(false);
  const [completedToday, setCompletedToday] = useLocalStorage(`flex_done_${getTodayKey()}`, {});
  const [splitLog, setSplitLog] = useLocalStorage('split_log', []);
  const [showLog, setShowLog] = useState(false);
  const [newMeasure, setNewMeasure] = useState({ front_l: '', front_r: '', middle: '' });
  const week = getCurrentWeek();

  const handleComplete = useCallback(() => {
    if (activeIdx !== null) {
      setCompletedToday(prev => ({ ...prev, [routine[activeIdx].id]: true }));
      if (flowMode && activeIdx < routine.length - 1) {
        setTimeout(() => setActiveIdx(prev => prev + 1), 1500);
      }
    }
  }, [activeIdx, routine, setCompletedToday, flowMode]);

  const doneCt = routine.filter(ex => completedToday[ex.id]).length;

  function startFlow() {
    setFlowMode(true);
    setActiveIdx(0);
  }

  function stopFlow() {
    setFlowMode(false);
    setActiveIdx(null);
  }

  function saveMeasurement() {
    if (!newMeasure.front_l && !newMeasure.front_r && !newMeasure.middle) return;
    hapticTap();
    setSplitLog(prev => [...prev, { date: getTodayKey(), ...newMeasure }]);
    setNewMeasure({ front_l: '', front_r: '', middle: '' });
  }

  return (
    <div className="space-y-4">
      {/* Progress bar */}
      <div className="bg-surface border border-border rounded-xl p-4">
        <div className="flex justify-between items-center mb-2">
          <span className="font-mono text-xs font-bold text-yellow uppercase">
            {isSunday ? 'Extended' : 'Daily'} Routine
          </span>
          <span className="font-mono text-xs text-dim">{doneCt}/{routine.length}</span>
        </div>
        <div className="h-1.5 bg-border rounded-full overflow-hidden">
          <div className="h-full bg-yellow rounded-full transition-all" style={{ width: `${(doneCt / routine.length) * 100}%` }} />
        </div>
      </div>

      {/* Flow mode button */}
      {activeIdx === null ? (
        <button onClick={startFlow}
          className="w-full py-3 font-mono text-sm font-bold text-yellow bg-yellow/10 border border-yellow/30 rounded-xl active:bg-yellow/20 transition-colors">
          ▶ Start Flow Mode (auto-advance)
        </button>
      ) : (
        <div className="flex gap-2">
          <button onClick={stopFlow}
            className="flex-1 py-2.5 font-mono text-xs font-bold text-red bg-red/10 border border-red/30 rounded-xl">
            Stop Flow
          </button>
          <div className={`flex-1 py-2.5 text-center font-mono text-xs font-bold rounded-xl ${
            flowMode ? 'text-yellow bg-yellow/10 border border-yellow/30' : 'text-dim bg-surface2 border border-border'
          }`}>
            {flowMode ? 'Auto-advance ON' : 'Manual mode'}
          </div>
        </div>
      )}

      {/* Active timer */}
      {activeIdx !== null && (
        <div className="bg-surface border border-accent/30 rounded-xl">
          <div className="px-4 pt-3 flex justify-between items-center">
            <div>
              <div className="font-mono text-xs text-accent font-bold">{routine[activeIdx].name}</div>
              {routine[activeIdx].note && <div className="text-xs text-dim mt-1">{routine[activeIdx].note}</div>}
            </div>
            <div className="font-mono text-xs text-dim">{activeIdx + 1}/{routine.length}</div>
          </div>
          <Timer
            key={`${routine[activeIdx].id}-${activeIdx}`}
            duration={routine[activeIdx].duration}
            exerciseName={routine[activeIdx].name}
            onComplete={handleComplete}
            autoStart={flowMode}
          />
          <div className="flex gap-2 px-4 pb-3">
            {activeIdx > 0 && (
              <button onClick={() => setActiveIdx(activeIdx - 1)}
                className="flex-1 py-2 text-xs font-mono text-dim bg-surface2 border border-border rounded-lg">Prev</button>
            )}
            <button onClick={() => {
              setCompletedToday(prev => ({ ...prev, [routine[activeIdx].id]: true }));
              if (activeIdx < routine.length - 1) setActiveIdx(activeIdx + 1);
              else { setActiveIdx(null); setFlowMode(false); }
            }}
              className="flex-1 py-2 text-xs font-mono text-green bg-green/10 border border-green/30 rounded-lg">
              Skip
            </button>
            {activeIdx < routine.length - 1 && (
              <button onClick={() => setActiveIdx(activeIdx + 1)}
                className="flex-1 py-2 text-xs font-mono text-accent bg-accent/10 border border-accent/30 rounded-lg">Next</button>
            )}
          </div>
        </div>
      )}

      {/* Exercise list */}
      <div className="bg-surface border border-border rounded-xl p-4">
        {routine.map((ex, i) => (
          <button key={ex.id} onClick={() => { setFlowMode(false); setActiveIdx(i); }}
            className={`flex items-center gap-3 w-full py-2.5 border-b border-border last:border-b-0 text-left ${
              activeIdx === i ? 'bg-accent/5 -mx-1 px-1 rounded' : ''
            }`}>
            <span className="font-mono text-xs text-yellow w-5">{i + 1}</span>
            <div className="flex-1">
              <span className={`text-sm ${completedToday[ex.id] ? 'text-dim line-through' : ''}`}>{ex.name}</span>
            </div>
            <span className="font-mono text-[11px] text-teal">{ex.unit}</span>
            {completedToday[ex.id] && <span className="text-green text-xs">✓</span>}
          </button>
        ))}
      </div>

      {/* Split measurement */}
      <div className="bg-surface border border-border rounded-xl p-4">
        <button onClick={() => setShowLog(!showLog)} className="w-full flex justify-between items-center">
          <span className="font-mono text-xs font-bold text-green uppercase">Split Progress Log</span>
          <span className="text-xs text-dim">{showLog ? 'v' : '>'}</span>
        </button>
        {showLog && (
          <div className="mt-3 space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[10px] text-dim font-mono block mb-1">Front L (in)</label>
                <input type="number" step="0.5" value={newMeasure.front_l}
                  onChange={e => setNewMeasure(p => ({ ...p, front_l: e.target.value }))}
                  className="w-full text-sm" placeholder="8" />
              </div>
              <div>
                <label className="text-[10px] text-dim font-mono block mb-1">Front R</label>
                <input type="number" step="0.5" value={newMeasure.front_r}
                  onChange={e => setNewMeasure(p => ({ ...p, front_r: e.target.value }))}
                  className="w-full text-sm" placeholder="8" />
              </div>
              <div>
                <label className="text-[10px] text-dim font-mono block mb-1">Middle</label>
                <input type="number" step="0.5" value={newMeasure.middle}
                  onChange={e => setNewMeasure(p => ({ ...p, middle: e.target.value }))}
                  className="w-full text-sm" placeholder="10" />
              </div>
            </div>
            <button onClick={saveMeasurement}
              className="w-full py-2 text-xs font-mono font-bold text-green bg-green/10 border border-green/30 rounded-lg">
              Save Measurement
            </button>
            {splitLog.length > 0 && (
              <div className="space-y-1 mt-2">
                {splitLog.slice(-8).reverse().map((entry, i) => (
                  <div key={i} className="flex justify-between text-xs font-mono">
                    <span className="text-dim">{entry.date}</span>
                    <span>L:{entry.front_l || '-'}" R:{entry.front_r || '-'}" M:{entry.middle || '-'}"</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Expected milestones */}
      <div className="bg-surface border border-border rounded-xl p-4">
        <div className="font-mono text-xs font-bold text-teal uppercase tracking-wider mb-3">Expected Progress</div>
        <div className="space-y-1">
          {SPLIT_MILESTONES.map(m => (
            <div key={m.week} className={`flex justify-between text-xs font-mono py-1 ${m.week === week ? 'text-accent font-bold' : 'text-dim'}`}>
              <span>Wk {m.week}</span>
              <span>Front: {m.front}" | Middle: {m.middle}"</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
