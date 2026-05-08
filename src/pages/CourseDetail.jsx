import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import DataTable from '../components/DataTable.jsx';
import { getCourse, getLearners, getSessions, updateCourse } from '../lib/api.js';

export default function CourseDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const [course, setCourse] = useState(null);
  const [learners, setLearners] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    title: '',
    description: '',
    persona: '',
    pass_threshold: 0,
    curriculum_json: '',
  });

  useEffect(() => {
    (async () => {
      try {
        const [c, ls, ss] = await Promise.all([getCourse(id), getLearners(), getSessions()]);
        setCourse(c);
        setLearners(Array.isArray(ls) ? ls : []);
        setSessions(Array.isArray(ss) ? ss : []);
        setForm({
          title: c.title || c.name || '',
          description: c.description || '',
          persona: c.persona || '',
          pass_threshold: c.pass_threshold ?? 0,
          curriculum_json:
            typeof c.curriculum_json === 'string'
              ? c.curriculum_json
              : JSON.stringify(c.curriculum_json ?? {}, null, 2),
        });
      } catch (e) {
        console.error(e);
        setError('Failed to load course');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const courseLearners = useMemo(() => {
    return learners.filter((l) => {
      if (l.course_id === Number(id) || l.course_id === id) return true;
      if (Array.isArray(l.course_ids)) return l.course_ids.map(String).includes(String(id));
      if (Array.isArray(l.courses)) return l.courses.some((c) => String(c?.id) === String(id));
      return false;
    });
  }, [learners, id]);

  const progressRows = courseLearners.map((l) => {
    const lSessions = sessions.filter(
      (s) => s.learner_id === l.id && (s.course_id === Number(id) || s.course_id === id)
    );
    const completed = lSessions.filter((s) => s.status === 'completed').length;
    const scores = lSessions.map((s) => Number(s.score)).filter((n) => !Number.isNaN(n) && n > 0);
    const score = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
    const status = lSessions.some((s) => s.status === 'active' || s.status === 'in_progress')
      ? 'In progress'
      : completed > 0
      ? 'Completed'
      : 'Not started';
    return {
      id: l.id,
      name: l.name || '—',
      score: `${score}%`,
      status,
      modules: completed,
    };
  });

  const handleSave = async () => {
    setError('');
    let curriculum;
    try {
      curriculum = form.curriculum_json.trim() ? JSON.parse(form.curriculum_json) : {};
    } catch {
      setError('Curriculum JSON is invalid');
      return;
    }
    setSaving(true);
    try {
      const updated = await updateCourse(id, {
        title: form.title,
        description: form.description,
        persona: form.persona,
        pass_threshold: Number(form.pass_threshold),
        curriculum_json: curriculum,
      });
      setCourse(updated);
      setSavedAt(new Date());
    } catch (e) {
      setError(e.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!course) return <div className="text-white/60">Course not found.</div>;

  return (
    <div className="space-y-6">
      <div>
        <button onClick={() => nav('/courses')} className="text-sm text-cyan hover:underline mb-2">
          ← Back to courses
        </button>
        <h1 className="text-2xl font-bold">{form.title || 'Untitled course'}</h1>
      </div>

      <div className="card p-6 space-y-4">
        <h2 className="text-lg font-semibold">Course settings</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-white/60 mb-1.5">Title</label>
            <input
              className="input"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-white/60 mb-1.5">Persona</label>
            <input
              className="input"
              value={form.persona}
              onChange={(e) => setForm({ ...form, persona: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs uppercase tracking-wider text-white/60 mb-1.5">Description</label>
            <textarea
              rows={3}
              className="input resize-y"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-white/60 mb-1.5">Pass threshold (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              className="input"
              value={form.pass_threshold}
              onChange={(e) => setForm({ ...form, pass_threshold: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-white/60 mb-1.5">Curriculum JSON</label>
          <textarea
            rows={14}
            spellCheck={false}
            className="input font-mono text-xs leading-relaxed resize-y"
            value={form.curriculum_json}
            onChange={(e) => setForm({ ...form, curriculum_json: e.target.value })}
          />
        </div>

        {error && (
          <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg p-3">
            {error}
          </div>
        )}

        <div className="flex items-center gap-3">
          <button onClick={handleSave} disabled={saving} className="btn-primary">
            {saving ? 'Saving…' : 'Save changes'}
          </button>
          {savedAt && (
            <span className="text-xs text-cyan">Saved at {savedAt.toLocaleTimeString()}</span>
          )}
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-3">Learner progress</h2>
        <DataTable
          columns={[
            { key: 'name', label: 'Name' },
            { key: 'score', label: 'Score' },
            { key: 'status', label: 'Status' },
            { key: 'modules', label: 'Modules Completed' },
          ]}
          rows={progressRows}
          emptyMessage="No learners enrolled"
        />
      </div>
    </div>
  );
}
