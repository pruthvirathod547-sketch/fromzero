import { getCurrentWeek } from '../utils/dates';
import { getTodaySession } from '../data/program';

const WEEKDAY_SCHEDULE = [
  { time: '6:30', label: 'Wake up', detail: '500ml water + pinch salt', color: 'text-teal' },
  { time: '6:45', label: 'Flexibility', detail: '15-20 min splits routine', color: 'text-yellow' },
  { time: '7:15', label: 'Meal 1', detail: 'Pre-training breakfast', color: 'text-accent' },
  { time: '7:45', label: 'Training', detail: null, color: 'text-accent' },
  { time: '8:20', label: 'Foam roll', detail: '10 min — quads, glutes, lats, t-spine', color: 'text-green' },
  { time: '8:40', label: 'Meal 2', detail: 'Post-workout shake + rice cakes', color: 'text-accent' },
  { time: '9:00', label: 'Shower & prep', detail: 'Get ready for work', color: 'text-dim' },
  { time: '10:30', label: 'Cycle to work', detail: 'Low-intensity active recovery', color: 'text-teal' },
  { time: '11:00', label: 'Work', detail: '', color: 'text-dim' },
  { time: '13:30', label: 'Meal 3', detail: 'Packed lunch', color: 'text-accent' },
  { time: '17:30', label: 'Meal 4', detail: 'Work snack', color: 'text-accent' },
  { time: '21:00', label: 'Cycle home', detail: 'Work ends', color: 'text-teal' },
  { time: '21:30', label: 'Meal 5', detail: 'Dinner (pre-prepared)', color: 'text-accent' },
  { time: '22:00', label: 'Wind-down', detail: 'Screens off, read or journal', color: 'text-yellow' },
  { time: '22:30', label: 'Sleep', detail: 'Target 8 hours', color: 'text-green' },
];

const WEEKEND_SCHEDULE = [
  { time: '8:00', label: 'Wake up', detail: 'Hydrate', color: 'text-teal' },
  { time: '8:15', label: 'Flexibility', detail: 'Extended 30-40 min routine', color: 'text-yellow' },
  { time: '9:00', label: 'Meal 1', detail: 'Breakfast', color: 'text-accent' },
  { time: '9:45', label: 'Training', detail: null, color: 'text-accent' },
  { time: '11:15', label: 'Meal 2', detail: 'Post-workout nutrition', color: 'text-accent' },
  { time: '12:00', label: 'Free time', detail: 'Meal prep on Sunday', color: 'text-dim' },
  { time: 'Eve', label: 'Recovery', detail: 'Light walk, social time', color: 'text-teal' },
  { time: '22:30', label: 'Sleep', detail: '', color: 'text-green' },
];

export default function DailySchedule() {
  const day = new Date().getDay();
  const isWeekend = day === 0 || day === 6;
  const schedule = isWeekend ? WEEKEND_SCHEDULE : WEEKDAY_SCHEDULE;
  const week = getCurrentWeek();
  const session = getTodaySession(week);

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  function timeToMinutes(t) {
    if (t === 'Eve') return 18 * 60;
    const [h, m] = t.split(':').map(Number);
    return h * 60 + (m || 0);
  }

  let activeIdx = 0;
  for (let i = schedule.length - 1; i >= 0; i--) {
    if (currentMinutes >= timeToMinutes(schedule[i].time)) {
      activeIdx = i;
      break;
    }
  }

  return (
    <div className="bg-surface border border-border rounded-xl p-4">
      <div className="font-mono text-xs font-bold text-accent uppercase tracking-wider mb-3">
        {isWeekend ? 'Weekend' : 'Weekday'} Schedule
      </div>
      <div className="relative">
        <div className="absolute left-[34px] top-0 bottom-0 w-px bg-border" />
        {schedule.map((item, i) => {
          const isActive = i === activeIdx;
          const isPast = i < activeIdx;
          const detail = item.detail === null
            ? `${session.type === 'strength' ? 'Lift' : session.type === 'run' ? 'Run' : 'Rest'}: ${session.title}`
            : item.detail;

          return (
            <div key={i} className={`flex items-start gap-3 py-2 relative ${isPast ? 'opacity-40' : ''}`}>
              <span className={`font-mono text-[11px] w-[30px] text-right shrink-0 ${isActive ? 'text-accent font-bold' : 'text-dim'}`}>
                {item.time}
              </span>
              <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 relative z-10 ${
                isActive ? 'bg-accent ring-2 ring-accent/30' : isPast ? 'bg-dim' : 'bg-border'
              }`} />
              <div className="flex-1 min-w-0">
                <div className={`text-sm font-medium ${isActive ? item.color : isPast ? 'text-dim' : 'text-text'}`}>
                  {item.label}
                </div>
                {detail && <div className="text-xs text-dim truncate">{detail}</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
