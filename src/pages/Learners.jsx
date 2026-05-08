import { useEffect, useMemo, useState } from 'react';
import DataTable from '../components/DataTable.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { getLearners, getSessions } from '../lib/api.js';

const fmtTime = (v) => {
  if (!v) return '—';
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString();
};

export default function Learners() {
  const [learners, setLearners] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const [l, s] = await Promise.all([getLearners(), getSessions()]);
        setLearners(Array.isArray(l) ? l : []);
        setSessions(Array.isArray(s) ? s : []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const enrichedRows = useMemo(() => {
    return learners.map((l) => {
      const lSessions = sessions.filter((s) => s.learner_id === l.id);
      const scores = lSessions.map((s) => Number(s.score)).filter((n) => !Number.isNaN(n) && n > 0);
      const overall = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
      const lastTs = lSessions.reduce((acc, s) => {
        const t = new Date(s.updated_at || s.created_at || 0).getTime();
        return t > acc ? t : acc;
      }, 0);
      const enrolled = Array.isArray(l.course_ids)
        ? l.course_ids.length
        : Array.isArray(l.courses)
        ? l.courses.length
        : l.course_id
        ? 1
        : 0;
      return {
        id: l.id,
        name: l.name || '—',
        phone: l.phone || '—',
        division: l.division || l.team || '—',
        enrolled,
        overall: `${overall}%`,
        last: lastTs ? fmtTime(lastTs) : '—',
        raw: l,
        sessions: lSessions,
      };
    });
  }, [learners, sessions]);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Learners</h1>
        <p className="text-sm text-white/50">{learners.length} total</p>
      </div>

      <DataTable
        columns={[
          { key: 'name', label: 'Name' },
          { key: 'phone', label: 'Phone' },
          { key: 'division', label: 'Division' },
          { key: 'enrolled', label: 'Enrolled Courses' },
          { key: 'overall', label: 'Overall Score' },
          { key: 'last', label: 'Last Active' },
        ]}
        rows={enrichedRows}
        onRowClick={(r) => setSelected(r)}
        emptyMessage="No learners yet"
      />

      {selected && <LearnerDrawer row={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

function LearnerDrawer({ row, onClose }) {
  const moduleScores = {};
  row.sessions.forEach((s) => {
    const key = s.module_name || s.module || s.current_module || 'Module';
    const v = Number(s.score);
    if (!Number.isNaN(v) && v > 0) {
      moduleScores[key] = moduleScores[key] || [];
      moduleScores[key].push(v);
    }
  });
  const moduleAvg = Object.entries(moduleScores).map(([m, arr]) => ({
    module: m,
    score: Math.round(arr.reduce((a, b) => a + b, 0) / arr.length),
  }));

  return (
    <div className="fixed inset-0 z-40">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <aside className="absolute right-0 top-0 h-full w-full max-w-xl bg-navy-2 border-l border-navy-3 shadow-2xl overflow-y-auto">
        <div className="p-6 border-b border-navy-3 flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold">{row.name}</h2>
            <p className="text-sm text-white/50 mt-1">
              {row.phone} · {row.division}
            </p>
          </div>
          <button onClick={onClose} className="text-white/60 hover:text-cyan text-xl leading-none">
            ×
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-3 gap-3">
            <div className="card p-4">
              <div className="text-xs uppercase text-white/50">Enrolled</div>
              <div className="text-2xl font-bold mt-1">{row.enrolled}</div>
            </div>
            <div className="card p-4">
              <div className="text-xs uppercase text-white/50">Overall</div>
              <div className="text-2xl font-bold mt-1 text-cyan">{row.overall}</div>
            </div>
            <div className="card p-4">
              <div className="text-xs uppercase text-white/50">Sessions</div>
              <div className="text-2xl font-bold mt-1">{row.sessions.length}</div>
            </div>
          </div>

          <div>
            <h3 className="text-sm uppercase tracking-wider text-white/60 mb-2">Per-module scores</h3>
            <div className="card divide-y divide-navy-3">
              {moduleAvg.length === 0 && (
                <div className="px-4 py-3 text-sm text-white/40">No scored modules</div>
              )}
              {moduleAvg.map((m) => (
                <div key={m.module} className="flex items-center justify-between px-4 py-3">
                  <span className="text-sm">{m.module}</span>
                  <span className="text-sm font-semibold text-cyan">{m.score}%</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm uppercase tracking-wider text-white/60 mb-2">Session history</h3>
            <div className="card divide-y divide-navy-3">
              {row.sessions.length === 0 && (
                <div className="px-4 py-3 text-sm text-white/40">No sessions yet</div>
              )}
              {[...row.sessions]
                .sort(
                  (a, b) =>
                    new Date(b.updated_at || b.created_at || 0) -
                    new Date(a.updated_at || a.created_at || 0)
                )
                .map((s) => (
                  <div key={s.id} className="px-4 py-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">
                        {s.module_name || s.module || s.current_module || 'Session'}
                      </span>
                      <span className="text-cyan text-xs">
                        {s.score != null ? `${s.score}%` : '—'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mt-1 text-xs text-white/50">
                      <span>{s.status || 'unknown'}</span>
                      <span>{fmtTime(s.updated_at || s.created_at)}</span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
