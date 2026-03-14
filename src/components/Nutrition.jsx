import { useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { DAILY_TARGETS, MEALS, SUPPLEMENTS, MEAL_PREP } from '../data/meals';
import { getTodayKey } from '../utils/dates';

function MacroBar({ p, c, f }) {
  const total = p + c + f;
  return (
    <div className="flex h-1.5 rounded-full overflow-hidden bg-border">
      <div className="bg-accent" style={{ width: `${(p / total) * 100}%` }} />
      <div className="bg-teal" style={{ width: `${(c / total) * 100}%` }} />
      <div className="bg-yellow" style={{ width: `${(f / total) * 100}%` }} />
    </div>
  );
}

export default function Nutrition() {
  const [expanded, setExpanded] = useState(null);
  const isSunday = new Date().getDay() === 0;
  const [prepChecks, setPrepChecks] = useLocalStorage(`prep_${getTodayKey()}`, {});

  return (
    <div className="space-y-4">
      {/* Daily targets */}
      <div className="bg-surface border border-border rounded-xl p-4">
        <div className="font-mono text-xs font-bold text-accent uppercase tracking-wider mb-3">Daily Targets</div>
        <MacroBar p={DAILY_TARGETS.protein} c={DAILY_TARGETS.carbs} f={DAILY_TARGETS.fat} />
        <div className="flex justify-between mt-2 font-mono text-xs">
          <span className="text-accent">P {DAILY_TARGETS.protein}g</span>
          <span className="text-teal">C {DAILY_TARGETS.carbs}g</span>
          <span className="text-yellow">F {DAILY_TARGETS.fat}g</span>
          <span className="text-text">{DAILY_TARGETS.calories} kcal</span>
        </div>
      </div>

      {/* Meals */}
      <div className="bg-surface border border-border rounded-xl p-4">
        <div className="font-mono text-xs font-bold text-yellow uppercase tracking-wider mb-3">Meals</div>
        {MEALS.map(meal => (
          <div key={meal.id} className="border-b border-border last:border-b-0">
            <button onClick={() => setExpanded(expanded === meal.id ? null : meal.id)}
              className="flex justify-between items-center w-full py-3 text-left">
              <div>
                <span className="font-mono text-xs font-bold text-yellow">{meal.name}</span>
                <span className="text-xs text-dim ml-2">{meal.time}</span>
              </div>
              <span className="text-xs text-dim">{expanded === meal.id ? 'v' : '>'}</span>
            </button>
            {expanded === meal.id && (
              <div className="pb-3 space-y-3">
                {meal.options.map((opt, i) => (
                  <div key={i} className="pl-2 border-l-2 border-accent/30">
                    <div className="text-sm font-medium">{opt.label}</div>
                    <div className="text-xs text-dim mt-0.5">{opt.items}</div>
                    <div className="flex gap-3 mt-1 font-mono text-[11px]">
                      <span className="text-accent">P {opt.macros.p}g</span>
                      <span className="text-teal">C {opt.macros.c}g</span>
                      <span className="text-yellow">F {opt.macros.f}g</span>
                      <span className="text-dim">{opt.macros.cal} kcal</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Rest day note */}
      <div className="bg-surface border border-border rounded-xl p-4">
        <div className="font-mono text-xs font-bold text-dim uppercase tracking-wider mb-2">Rest Day Adjustment</div>
        <p className="text-xs text-dim leading-relaxed">
          Skip Meal 2 shake (no workout). Reduce rice/roti by ~20% at lunch and dinner.
          Add extra nuts or avocado. Target: 2,800-2,900 kcal.
        </p>
      </div>

      {/* Supplements */}
      <div className="bg-surface border border-border rounded-xl p-4">
        <div className="font-mono text-xs font-bold text-green uppercase tracking-wider mb-3">Supplements</div>
        {SUPPLEMENTS.map(s => (
          <div key={s.name} className="flex justify-between items-baseline py-1.5 border-b border-border last:border-b-0">
            <span className="text-sm">{s.name}</span>
            <div className="text-right">
              <span className="font-mono text-[11px] text-teal">{s.dose}</span>
              <span className="font-mono text-[10px] text-dim ml-2">{s.timing}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Sunday meal prep */}
      {isSunday && (
        <div className="bg-surface border border-yellow/30 rounded-xl p-4">
          <div className="font-mono text-xs font-bold text-yellow uppercase tracking-wider mb-3">Sunday Meal Prep</div>
          {MEAL_PREP.map((item, i) => (
            <button key={i} onClick={() => setPrepChecks(p => ({ ...p, [i]: !p[i] }))}
              className="flex items-center gap-3 w-full py-2 border-b border-border last:border-b-0 text-left">
              <div className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 ${
                prepChecks[i] ? 'bg-yellow border-yellow' : 'border-border'
              }`}>
                {prepChecks[i] && <span className="text-bg text-[10px] font-bold">✓</span>}
              </div>
              <span className={`text-sm ${prepChecks[i] ? 'text-dim line-through' : ''}`}>{item}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
