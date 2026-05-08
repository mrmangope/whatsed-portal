import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DataTable from '../components/DataTable.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { getCourses, getLearners } from '../lib/api.js';

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [learners, setLearners] = useState([]);
  const [loading, setLoading] = useState(true);
  const nav = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        const [c, l] = await Promise.all([getCourses(), getLearners()]);
        setCourses(Array.isArray(c) ? c : []);
        setLearners(Array.isArray(l) ? l : []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const learnerCount = (courseId) =>
    learners.filter((l) => {
      if (l.course_id === courseId) return true;
      if (Array.isArray(l.course_ids)) return l.course_ids.includes(courseId);
      if (Array.isArray(l.courses)) return l.courses.some((c) => c?.id === courseId);
      return false;
    }).length;

  if (loading) return <LoadingSpinner />;

  const rows = courses.map((c) => ({
    id: c.id,
    title: c.title || c.name || `Course ${c.id}`,
    status: c.status || 'draft',
    learners: learnerCount(c.id),
    threshold: c.pass_threshold != null ? `${c.pass_threshold}%` : '—',
    raw: c,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Courses</h1>
        <p className="text-sm text-white/50">{courses.length} total</p>
      </div>

      <DataTable
        columns={[
          { key: 'title', label: 'Title' },
          {
            key: 'status',
            label: 'Status',
            render: (r) => (
              <span
                className={`inline-block text-xs px-2 py-0.5 rounded-full border ${
                  r.status === 'active' || r.status === 'published'
                    ? 'bg-cyan/10 text-cyan border-cyan/30'
                    : 'bg-navy-3 text-white/60 border-navy-3'
                }`}
              >
                {r.status}
              </span>
            ),
          },
          { key: 'learners', label: 'Learners' },
          { key: 'threshold', label: 'Pass Threshold' },
        ]}
        rows={rows}
        onRowClick={(r) => nav(`/courses/${r.id}`)}
        emptyMessage="No courses yet"
      />
    </div>
  );
}
