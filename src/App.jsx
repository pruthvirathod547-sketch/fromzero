import { useState, useEffect } from 'react';
import DailyChecklist from './components/DailyChecklist';
import WeeklyView from './components/WeeklyView';
import Calendar from './components/Calendar';
import FlexTimer from './components/FlexTimer';
import RunLogger from './components/RunLogger';
import Nutrition from './components/Nutrition';
import Progress from './components/Progress';
import { useNotification } from './hooks/useNotification';
import { getCurrentWeek, getPhase, isFrozen } from './utils/dates';
import { getTodaySession } from './data/program';

const TABS = [
  { id: 'today', label: 'Today', icon: '✓' },
  { id: 'week', label: 'Week', icon: '▦' },
  { id: 'cal', label: 'Cal', icon: '▣' },
  { id: 'splits', label: 'Splits', icon: '◎' },
  { id: 'run', label: 'Run', icon: '→' },
  { id: 'food', label: 'Food', icon: '◉' },
  { id: 'stats', label: 'Stats', icon: '△' },
];

export default function App() {
  const [tab, setTab] = useState('today');
  const { permission, requestPermission } = useNotification();
  const week = getCurrentWeek();

  useEffect(() => {
    if (permission === 'default') {
      const timer = setTimeout(() => requestPermission(), 3000);
      return () => clearTimeout(timer);
    }
  }, [permission, requestPermission]);

  useEffect(() => {
    if (permission !== 'granted') return;
    const now = new Date();
    const target = new Date(now);
    target.setHours(6, 30, 0, 0);
    if (now > target) target.setDate(target.getDate() + 1);
    const delay = target - now;

    const timer = setTimeout(() => {
      const session = getTodaySession(getCurrentWeek());
      new Notification('fromzero', {
        body: `Today: ${session.title}. Flexibility first, then breakfast.`,
        icon: '/icon-192.svg',
      });
    }, delay);

    return () => clearTimeout(timer);
  }, [permission]);

  return (
    <div className="min-h-screen bg-bg pb-20">
      <header className="sticky top-0 z-50 bg-bg border-b border-border px-4 py-3">
        <h1 className="font-mono text-base font-bold tracking-tight">FROMZERO</h1>
        <p className="font-mono text-[11px] text-dim">
          wk {week} / phase {getPhase(week)} / 24wk program
          {isFrozen() && <span className="text-blue ml-2 font-bold">FROZEN</span>}
        </p>
      </header>

      <main className="px-4 py-4">
        {tab === 'today' && <DailyChecklist />}
        {tab === 'week' && <WeeklyView />}
        {tab === 'cal' && <Calendar />}
        {tab === 'splits' && <FlexTimer />}
        {tab === 'run' && <RunLogger />}
        {tab === 'food' && <Nutrition />}
        {tab === 'stats' && <Progress />}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-bg border-t border-border z-50" style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>
        <div className="flex">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex-1 py-2 flex flex-col items-center gap-0.5 transition-colors ${
                tab === t.id ? 'text-accent' : 'text-dim'
              }`}>
              <span className="text-sm">{t.icon}</span>
              <span className="text-[9px] font-mono font-semibold">{t.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
