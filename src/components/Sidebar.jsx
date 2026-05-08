import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const links = [
  { to: '/', label: 'Dashboard', icon: '▦', end: true },
  { to: '/courses', label: 'Courses', icon: '▤' },
  { to: '/learners', label: 'Learners', icon: '◉' },
];

export default function Sidebar() {
  const { signOut } = useAuth();
  return (
    <aside className="w-60 shrink-0 bg-navy-2 border-r border-navy-3 flex flex-col">
      <div className="px-6 py-6 border-b border-navy-3">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-cyan flex items-center justify-center text-navy font-bold">W</div>
          <div>
            <div className="font-bold tracking-tight">WhatsED</div>
            <div className="text-[10px] text-white/50 uppercase">Facilitator Portal</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${
                isActive
                  ? 'bg-cyan/10 text-cyan border border-cyan/30'
                  : 'text-white/70 hover:text-white hover:bg-navy-3'
              }`
            }
          >
            <span className="w-4 text-center">{l.icon}</span>
            {l.label}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-navy-3">
        <div className="flex items-center gap-3 mb-3">
          <div className="h-9 w-9 rounded-full bg-navy-3 flex items-center justify-center text-cyan font-semibold">F</div>
          <div className="min-w-0">
            <div className="text-sm font-medium truncate">Facilitator</div>
            <div className="text-xs text-white/50 truncate">Admin</div>
          </div>
        </div>
        <button onClick={signOut} className="w-full text-xs text-white/60 hover:text-cyan transition">
          Sign out
        </button>
      </div>
    </aside>
  );
}
