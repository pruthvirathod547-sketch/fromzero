import { useState } from 'react';

const STORAGE_KEYS = [
  'training_checks', 'best_streak', 'run_log', 'split_log',
  'bodyweight_log', 'flex_done_',
];

export default function DataBackup() {
  const [status, setStatus] = useState('');

  function exportData() {
    const data = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (STORAGE_KEYS.some(sk => key.startsWith(sk))) {
        try { data[key] = JSON.parse(localStorage.getItem(key)); }
        catch { data[key] = localStorage.getItem(key); }
      }
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `training-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus('Exported!');
    setTimeout(() => setStatus(''), 2000);
  }

  function importData(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        let count = 0;
        for (const [key, value] of Object.entries(data)) {
          localStorage.setItem(key, JSON.stringify(value));
          count++;
        }
        setStatus(`Imported ${count} items. Reload the app.`);
      } catch {
        setStatus('Invalid backup file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  return (
    <div className="bg-surface border border-border rounded-xl p-4">
      <div className="font-mono text-xs font-bold text-blue uppercase tracking-wider mb-3">Data Backup</div>
      <p className="text-xs text-dim mb-3">
        Export all your data (streaks, run logs, split measurements, bodyweight) as a JSON file.
        Import it on another device or after clearing browser data.
      </p>
      <div className="flex gap-2">
        <button onClick={exportData}
          className="flex-1 py-2.5 text-xs font-mono font-bold text-teal bg-teal/10 border border-teal/30 rounded-lg">
          Export
        </button>
        <label className="flex-1 py-2.5 text-xs font-mono font-bold text-yellow bg-yellow/10 border border-yellow/30 rounded-lg text-center cursor-pointer">
          Import
          <input type="file" accept=".json" onChange={importData} className="hidden" />
        </label>
      </div>
      {status && <div className="mt-2 text-xs font-mono text-green text-center">{status}</div>}
    </div>
  );
}
