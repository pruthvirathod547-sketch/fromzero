import { useState } from 'react';
import { getCurrentWeek, getPhase } from '../utils/dates';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { hapticTap } from '../utils/haptics';
import MiniChart from './MiniChart';
import DataBackup from './DataBackup';

const MILESTONES = [
  { label: 'Start', sq: '100x5', bn: '60x5', dl: '140x3', ohp: '50x3', pu: '3', dip: '+10x8', fk: '26:00', split: '8"' },
  { label: 'M2', sq: '107x5', bn: '65x5', dl: '150x3', ohp: '53x3', pu: '6-8', dip: '+15x8', fk: '24:00', split: '6"' },
  { label: 'M4', sq: '115x5', bn: '70x5', dl: '160x3', ohp: '57x3', pu: '10', dip: '+20x8', fk: '22:00', split: '4"' },
  { label: 'M6', sq: '125x5', bn: '77.5x5', dl: '170x3', ohp: '60x3', pu: '12-15', dip: '+25x8', fk: '21:00', split: '2"' },
];

const DELOAD_SIGNS = [
  'Persistent fatigue despite good sleep',
  'Strength regression on 2+ lifts for 2+ sessions',
  'Resting HR elevated 5+ bpm above baseline',
  'Persistent joint pain (not just soreness)',
  'Poor sleep despite good hygiene',
  'Loss of motivation or dread toward training',
  'Getting sick frequently',
];

function timeToSeconds(t) {
  if (!t) return 0;
  const parts = t.split(':');
  return parseInt(parts[0]) * 60 + parseInt(parts[1] || 0);
}

export default function Progress() {
  const week = getCurrentWeek();
  const phase = getPhase(week);
  const [bodyweight, setBodyweight] = useLocalStorage('bodyweight_log', []);
  const [runLog] = useLocalStorage('run_log', []);
  const [splitLog] = useLocalStorage('split_log', []);
  const [newBw, setNewBw] = useState('');

  function logBw() {
    const val = parseFloat(newBw);
    if (!val) return;
    hapticTap();
    setBodyweight(prev => [...prev, { date: new Date().toISOString().slice(0, 10), weight: val }]);
    setNewBw('');
  }

  const avgBw = bodyweight.length > 0
    ? (bodyweight.slice(-7).reduce((s, e) => s + e.weight, 0) / Math.min(7, bodyweight.length)).toFixed(1)
    : '—';

  const bwChartData = bodyweight.slice(-20).map(e => ({
    value: e.weight, label: e.date.slice(5),
  }));

  const fiveKRuns = runLog.filter(r => r.type === 'race' || (r.distance >= 4.5 && r.distance <= 5.5));
  const fiveKChart = fiveKRuns.map(r => ({
    value: timeToSeconds(r.time), label: r.date.slice(5),
    displayValue: r.time,
  }));

  const splitChartFront = splitLog.filter(e => e.front_l).map(e => ({
    value: parseFloat(e.front_l), label: e.date.slice(5),
  }));
  const splitChartMiddle = splitLog.filter(e => e.middle).map(e => ({
    value: parseFloat(e.middle), label: e.date.slice(5),
  }));

  return (
    <div className="space-y-4">
      {/* Current status */}
      <div className="bg-surface border border-border rounded-xl p-4">
        <div className="flex justify-between items-center">
          <div>
            <div className="font-mono text-xs text-dim">Current</div>
            <div className="font-mono text-2xl font-bold text-accent">Week {week}</div>
            <div className="font-mono text-xs text-teal">Phase {phase}</div>
          </div>
          <div className="text-right">
            <div className="font-mono text-xs text-dim">7-day avg BW</div>
            <div className="font-mono text-xl font-bold">{avgBw}<span className="text-xs text-dim ml-1">kg</span></div>
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          <input type="number" step="0.1" value={newBw} onChange={e => setNewBw(e.target.value)}
            className="flex-1 text-sm" placeholder="Today's weight (kg)"
            onKeyDown={e => e.key === 'Enter' && logBw()} />
          <button onClick={logBw}
            className="px-4 py-2 text-xs font-mono font-bold text-green bg-green/10 border border-green/30 rounded-lg active:bg-green/20">
            Log
          </button>
        </div>
      </div>

      {/* Charts */}
      {bwChartData.length >= 2 && (
        <MiniChart data={bwChartData} color="#4ecdc4" label="Bodyweight" unit="kg" />
      )}

      {fiveKChart.length >= 2 && (
        <MiniChart
          data={fiveKChart.map(d => ({ ...d, value: d.value / 60 }))}
          color="#e74c3c" label="5K Time" unit="min" invert={true}
        />
      )}

      {splitChartFront.length >= 2 && (
        <MiniChart data={splitChartFront} color="#ffe66d" label="Front Split (L)" unit='"' invert={true} />
      )}

      {splitChartMiddle.length >= 2 && (
        <MiniChart data={splitChartMiddle} color="#ff6b35" label="Middle Split" unit='"' invert={true} />
      )}

      {/* Milestone table */}
      <div className="bg-surface border border-border rounded-xl p-4 overflow-x-auto">
        <div className="font-mono text-xs font-bold text-accent uppercase tracking-wider mb-3">Target Milestones</div>
        <table className="w-full text-xs font-mono">
          <thead>
            <tr className="text-dim">
              <th className="text-left py-1 pr-2">Metric</th>
              {MILESTONES.map(m => <th key={m.label} className="text-left py-1 px-1">{m.label}</th>)}
            </tr>
          </thead>
          <tbody>
            {[
              ['Squat', 'sq'], ['Bench', 'bn'], ['Deadlift', 'dl'], ['OHP', 'ohp'],
              ['Pull-ups', 'pu'], ['Dips', 'dip'], ['5K', 'fk'], ['Splits', 'split'],
            ].map(([label, key]) => (
              <tr key={key} className="border-t border-border">
                <td className="py-1.5 pr-2 text-accent font-bold">{label}</td>
                {MILESTONES.map(m => <td key={m.label} className="py-1.5 px-1">{m[key]}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Program structure */}
      <div className="bg-surface border border-border rounded-xl p-4">
        <div className="font-mono text-xs font-bold text-accent uppercase tracking-wider mb-3">Weekly Structure</div>
        <div className="text-xs leading-relaxed space-y-1.5">
          <p><span className="text-accent font-bold font-mono">Mon:</span> Trap Bar Jump + Squat + OHP <span className="text-dim">(ss Pull-ups)</span> + Face Pull + Lateral Raise</p>
          <p><span className="text-teal font-bold font-mono">Tue:</span> Easy run <span className="text-dim">(recovery)</span></p>
          <p><span className="text-accent font-bold font-mono">Wed:</span> Plyo Push-up + Bench + Pull-ups AMRAP + Row + Bicep Curl</p>
          <p><span className="text-teal font-bold font-mono">Thu:</span> Quality run <span className="text-dim">(intervals or tempo)</span></p>
          <p><span className="text-accent font-bold font-mono">Fri:</span> Broad Jump + Deadlift + Dips + RDL + Lat Pulldown</p>
          <p><span className="text-accent font-bold font-mono">Sat:</span> KB Swing + BSS + Face Pull + Core + Calves + <span className="text-teal">Long run</span></p>
          <p><span className="text-dim font-bold font-mono">Sun:</span> REST + extended flexibility</p>
        </div>
      </div>

      {/* Deload schedule */}
      <div className="bg-surface border border-border rounded-xl p-4">
        <div className="font-mono text-xs font-bold text-red uppercase tracking-wider mb-2">Deload Weeks</div>
        <p className="text-xs text-dim leading-relaxed">
          Weeks 4, 8, 12, 16 + test weeks 20, 24. Reduce weights to 70%, running 50%.
          Keep flexibility at full volume. Sleep 8+ hours.
        </p>
      </div>

      {/* Unscheduled deload signs */}
      <div className="bg-surface border border-border rounded-xl p-4">
        <div className="font-mono text-xs font-bold text-red uppercase tracking-wider mb-3">Need an Extra Deload?</div>
        <p className="text-xs text-dim mb-2">Take one if 3+ of these are true:</p>
        {DELOAD_SIGNS.map((sign, i) => (
          <div key={i} className="text-xs py-1 pl-2 border-l-2 border-border text-dim">{sign}</div>
        ))}
      </div>

      {/* Recovery */}
      <div className="bg-surface border border-border rounded-xl p-4">
        <div className="font-mono text-xs font-bold text-green uppercase tracking-wider mb-3">Recovery Protocol</div>
        <div className="text-xs leading-relaxed space-y-2">
          <p><span className="text-accent font-bold">Sleep:</span> 8 hrs, 10:30 PM - 6:30 AM, 18-20C room</p>
          <p><span className="text-accent font-bold">Foam roll:</span> 10 min post-lift in the morning (quads, glutes, lats, t-spine, calves)</p>
          <p><span className="text-accent font-bold">Cycle commute:</span> Keep it easy — active recovery, not a workout</p>
          <p><span className="text-accent font-bold">Sunday:</span> Full rest. Extended mobility + light walk only.</p>
        </div>
      </div>

      {/* Data backup */}
      <DataBackup />
    </div>
  );
}
