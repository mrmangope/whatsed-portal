import { useEffect, useState } from 'react';
import StatTile from '../components/StatTile.jsx';
import DataTable from '../components/DataTable.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { getLearners, getSessions } from '../lib/api.js';

const fmtTime = (v) => {
  if (!v) return '—';
  const d = typeof v === 'number' ? new Date(v) : new Date(v);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString();
};

export default function Dashboard() {
  const [learners, setLearners] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const [l, s] = await Promise.all([getLearners(), getSessions()]);
      setLearners(Array.isArray(l) ? l : []);
      setSessions(Array.isArray(s) ? s : []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const id = setInterval(load, 30000);
    return () => clearInterval(id);
  }, []);

  const totalLearners = learners.length;
  const activeSessions = sessions.filter((s) => s.status === 'active' || s.status === 'in_progress').length;

  const startOfDay = new Date(); startOfDay.setHours(0, 0, 0, 0);
  const completionsToday = sessions.filter((s) => {
    if (s.status !== 'completed') return false;
    const t = s.completed_at || s.updated_at || s.created_at;
    if (!t) return false;
    const d = new Date(t);
    return d >= startOfDay;
  }).length;

  const scores = sessions.map((s) => Number(s.score)).filter((n) => !Number.isNaN(n) && n > 0);
  const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

  const live = [...sessions]
    .sort((a, b) => new Date(b.updated_at || b.created_at || 0) - new Date(a.updated_at || a.created_at || 0))
    .slice(0, 15)
    .map((s) => {
      const learner = learners.find((l) => l.id === s.learner_id) || {};
      return {
        id: s.id,
        name: learner.name || s.learner_name || '—',
        phone: learner.phone || s.phone || '—',
        module: s.current_module || s.module_name || s.module || '—',
        score: s.score != null ? `${s.score}%` : '—',
        last: fmtTime(s.updated_at || s.created_at),
      };
    });

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-white/50">Live overview · auto-refreshes every 30s</p>
        </div>
        <button onClick={load} className="btn-ghost text-sm">Refresh</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatTile icon="◉" label="Total Learners" value={totalLearners} />
        <StatTile icon="●" label="Active Sessions" value={activeSessions} />
        <StatTile icon="✓" label="Completions Today" value={completionsToday} />
        <StatTile icon="★" label="Average Score" value={`${avgScore}%`} />
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-3">Live Learner Activity</h2>
        <DataTable
          columns={[
            { key: 'name', label: 'Name' },
            { key: 'phone', label: 'Phone' },
            { key: 'module', label: 'Current Module' },
            { key: 'score', label: 'Score' },
            { key: 'last', label: 'Last Active' },
          ]}
          rows={live}
          emptyMessage="No recent activity"
        />
      </div>
    </div>
  );
}
