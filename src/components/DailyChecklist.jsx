import { useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { getTodayKey, getCurrentWeek, isFrozen, toggleFreeze, getFrozenDays, getFreezeLog } from '../utils/dates';
import { getTodaySession } from '../data/program';
import { hapticSuccess, hapticTap } from '../utils/haptics';
import DailySchedule from './DailySchedule';

function buildSections(session) {
  const sections = [];

  sections.push({
    id: 'morning', label: 'Morning', color: 'text-teal',
    items: [
      { key: 'wake_water', label: '500ml water + salt on waking' },
      { key: 'flexibility', label: 'Flexibility routine (15-20 min)' },
      { key: 'breakfast', label: 'Breakfast' },
    ],
  });

  if (session.type === 'strength' && session.exercises) {
    const exItems = session.exercises.map((ex, i) => {
      const w = typeof ex.weight === 'number' && ex.weight > 0 ? ` @ ${ex.weight}kg` : typeof ex.weight === 'string' ? ` @ ${ex.weight}` : '';
      const label = `${ex.name} ${ex.sets}x${ex.reps}${w}`;
      return { key: `ex_${i}`, label };
    });
    exItems.push({ key: 'foam_roll', label: 'Foam roll post-training (10 min)' });
    sections.push({ id: 'training', label: 'Training', color: 'text-accent', items: exItems });
  } else if (session.type === 'run') {
    sections.push({
      id: 'training', label: 'Training', color: 'text-teal',
      items: [
        { key: 'run_done', label: `${session.detail || session.title}` },
        { key: 'post_run_stretch', label: 'Post-run stretch (5 min)' },
      ],
    });
  } else {
    sections.push({
      id: 'training', label: 'Rest Day', color: 'text-dim',
      items: [
        { key: 'mobility', label: 'Extended mobility (30 min)' },
        { key: 'rest_walk', label: 'Light walk (30+ min)' },
      ],
    });
  }

  sections.push({
    id: 'nutrition', label: 'Nutrition', color: 'text-green',
    items: [
      { key: 'post_workout', label: 'Post-workout meal' },
      { key: 'lunch', label: 'Lunch' },
      { key: 'snack', label: 'Work snack' },
      { key: 'dinner', label: 'Dinner' },
      { key: 'protein_target', label: 'Hit 180g+ protein' },
      { key: 'water_target', label: '3.5L+ water throughout day' },
    ],
  });

  sections.push({
    id: 'supplements', label: 'Supplements', color: 'text-yellow',
    items: [
      { key: 'creatine', label: 'Creatine 5g' },
      { key: 'vitamin_d', label: 'Vitamin D3' },
      { key: 'omega3', label: 'Omega-3 Fish Oil' },
      { key: 'magnesium', label: 'Magnesium before bed' },
    ],
  });

  sections.push({
    id: 'evening', label: 'Evening', color: 'text-blue',
    items: [
      { key: 'screens_off', label: 'Screens off by 10 PM' },
      { key: 'bed', label: 'In bed by 10:30 PM' },
    ],
  });

  return sections;
}

function calculateStreak(checks, todayKey, allItems) {
  let streak = 0;
  const d = new Date(todayKey);
  const todayChecks = checks[todayKey];
  if (todayChecks && allItems.every(i => todayChecks[i.key])) {
    streak = 1;
    d.setDate(d.getDate() - 1);
  } else {
    d.setDate(d.getDate() - 1);
  }
  for (let safety = 0; safety < 365; safety++) {
    const key = d.toISOString().slice(0, 10);
    const dayChecks = checks[key];
    if (dayChecks && Object.values(dayChecks).filter(v => v).length >= 7) {
      streak++;
      d.setDate(d.getDate() - 1);
    } else break;
  }
  return streak;
}

function SectionBlock({ section, todayChecks, toggle, collapsed, onToggleCollapse }) {
  const completed = section.items.filter(i => todayChecks[i.key]).length;
  const total = section.items.length;
  const allDone = completed === total;

  return (
    <div className="bg-surface border border-border rounded-xl overflow-hidden">
      <button onClick={onToggleCollapse}
        className="flex items-center justify-between w-full px-4 py-3 text-left active:bg-surface2 transition-colors">
        <div className="flex items-center gap-2">
          <span className={`font-mono text-xs font-bold uppercase tracking-wider ${section.color}`}>
            {section.label}
          </span>
          {allDone && <span className="text-green text-xs">Done</span>}
        </div>
        <div className="flex items-center gap-2">
          <span className={`font-mono text-xs ${allDone ? 'text-green font-bold' : 'text-dim'}`}>
            {completed}/{total}
          </span>
          <span className="text-xs text-dim">{collapsed ? '>' : 'v'}</span>
        </div>
      </button>

      {!collapsed && (
        <>
          <div className="mx-4 h-1 bg-border rounded-full overflow-hidden mb-1">
            <div className={`h-full rounded-full transition-all ${allDone ? 'bg-green' : 'bg-accent'}`}
              style={{ width: `${(completed / total) * 100}%` }} />
          </div>
          <div className="px-4 pb-3">
            {section.items.map(item => (
              <button key={item.key} onClick={() => toggle(item.key)}
                className="flex items-center gap-3 w-full py-2.5 border-b border-border last:border-b-0 text-left active:bg-surface2 transition-colors">
                <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all ${
                  todayChecks[item.key] ? 'bg-green border-green' : 'border-border'
                }`}>
                  {todayChecks[item.key] && <span className="text-white text-xs font-bold">✓</span>}
                </div>
                <span className={`text-sm transition-all ${todayChecks[item.key] ? 'text-dim line-through' : ''}`}>
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

const AUTOREG_RULES = [
  { trigger: 'Main lift RPE 9.5+ (should be 8)', action: 'Skip the aesthetic finisher. Go home.' },
  { trigger: 'Slept < 6 hours', action: 'Swap hard run for easy run.' },
  { trigger: '2+ sessions feel unusually hard', action: 'Take an unscheduled rest day.' },
];

export default function DailyChecklist() {
  const todayKey = getTodayKey();
  const [allChecks, setAllChecks] = useLocalStorage('training_checks', {});
  const todayChecks = allChecks[todayKey] || {};
  const [frozen, setFrozen] = useState(isFrozen());
  const [frozenDays, setFrozenDays] = useState(getFrozenDays());
  const week = getCurrentWeek();
  const session = getTodaySession(week);
  const sections = buildSections(session);
  const allItems = sections.flatMap(s => s.items);
  const streak = calculateStreak(allChecks, todayKey, allItems);
  const [bestStreak, setBestStreak] = useLocalStorage('best_streak', 0);
  const [collapsed, setCollapsed] = useState({});

  if (streak > bestStreak) setBestStreak(streak);

  function handleFreeze() {
    hapticTap();
    const newState = toggleFreeze();
    setFrozen(newState.frozen);
    setFrozenDays(getFrozenDays());
  }

  function toggle(key) {
    const wasChecked = todayChecks[key];
    if (!wasChecked) hapticSuccess();
    else hapticTap();
    setAllChecks(prev => ({
      ...prev,
      [todayKey]: { ...prev[todayKey], [key]: !prev[todayKey]?.[key] },
    }));
  }

  function reset() {
    hapticTap();
    setAllChecks(prev => ({ ...prev, [todayKey]: {} }));
  }

  const totalCompleted = allItems.filter(i => todayChecks[i.key]).length;
  const totalItems = allItems.length;
  const allDone = totalCompleted === totalItems;

  return (
    <div className="space-y-4">
      {/* Streak + Overall Progress */}
      <div className={`bg-surface border rounded-xl p-4 ${allDone ? 'border-green/50' : 'border-border'}`}>
        <div className="flex items-center justify-between mb-3">
          <div>
            <div className="font-mono text-xs text-dim uppercase tracking-wider">Streak</div>
            <div className="text-3xl font-bold font-mono text-accent">{streak}<span className="text-base text-dim ml-1">days</span></div>
          </div>
          <div className="text-right">
            <div className="font-mono text-xs text-dim">Best</div>
            <div className="text-lg font-mono text-yellow">{bestStreak}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex-1 h-2 bg-border rounded-full overflow-hidden">
            <div className={`h-full rounded-full transition-all ${allDone ? 'bg-green' : 'bg-accent'}`}
              style={{ width: `${(totalCompleted / totalItems) * 100}%` }} />
          </div>
          <span className={`font-mono text-xs ${allDone ? 'text-green font-bold' : 'text-dim'}`}>
            {totalCompleted}/{totalItems}
          </span>
        </div>
      </div>

      {/* Freeze Banner */}
      <div className={`bg-surface border rounded-xl p-4 ${frozen ? 'border-blue/50' : 'border-border'}`}>
        <div className="flex items-center justify-between">
          <div>
            {frozen ? (
              <>
                <div className="font-mono text-xs font-bold text-blue uppercase">Program Frozen</div>
                <div className="text-xs text-dim mt-0.5">Week counter paused. Streak safe. Unfreeze when ready.</div>
              </>
            ) : (
              <>
                <div className="font-mono text-xs text-dim">
                  {frozenDays > 0 ? `${frozenDays} day${frozenDays !== 1 ? 's' : ''} frozen total` : 'No freeze days used'}
                </div>
              </>
            )}
          </div>
          <button onClick={handleFreeze}
            className={`px-3 py-1.5 text-xs font-mono font-bold rounded-lg ${
              frozen
                ? 'text-green bg-green/10 border border-green/30'
                : 'text-blue bg-blue/10 border border-blue/30'
            }`}>
            {frozen ? 'Unfreeze' : 'Freeze'}
          </button>
        </div>
      </div>

      {/* Today's Session Card */}
      <div className="bg-surface border border-border rounded-xl p-4">
        <div className="font-mono text-xs font-bold text-teal uppercase tracking-wider mb-2">Today</div>
        <div className="flex items-center gap-2">
          <span className={`text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider ${
            session.type === 'strength' ? 'bg-accent/15 text-accent' :
            session.type === 'run' ? 'bg-teal/15 text-teal' :
            'bg-dim/15 text-dim'
          }`}>{session.type}</span>
          <span className="text-sm font-medium">{session.title}</span>
        </div>
        {session.rpe && <div className="text-xs text-yellow mt-1 font-mono">{session.rpe}</div>}
        {session.detail && session.type === 'run' && <div className="text-xs text-dim mt-1">{session.detail}</div>}
      </div>

      {/* Daily Schedule */}
      <DailySchedule />

      {/* Sectioned Checklist */}
      {sections.map(section => (
        <SectionBlock
          key={section.id}
          section={section}
          todayChecks={todayChecks}
          toggle={toggle}
          collapsed={!!collapsed[section.id]}
          onToggleCollapse={() => setCollapsed(p => ({ ...p, [section.id]: !p[section.id] }))}
        />
      ))}

      {/* Autoregulation Rules */}
      <div className="bg-surface border border-yellow/30 rounded-xl p-4">
        <div className="font-mono text-xs font-bold text-yellow uppercase tracking-wider mb-2">Autoregulation</div>
        {AUTOREG_RULES.map((rule, i) => (
          <div key={i} className="py-2 border-b border-border last:border-b-0">
            <div className="text-xs text-yellow font-medium">If: {rule.trigger}</div>
            <div className="text-xs text-dim mt-0.5">Then: {rule.action}</div>
          </div>
        ))}
      </div>

      {/* Reset */}
      <button onClick={reset}
        className="w-full py-2 text-xs font-mono font-semibold text-dim bg-surface2 border border-border rounded-lg active:bg-border transition-colors">
        Reset Today's Checklist
      </button>
    </div>
  );
}
