export default function StatTile({ icon, label, value, hint }) {
  return (
    <div className="card p-5 border-l-2 border-l-cyan/60 hover:border-l-cyan transition">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs uppercase tracking-wider text-white/50">{label}</span>
        {icon && <span className="text-cyan text-lg">{icon}</span>}
      </div>
      <div className="text-3xl font-bold tracking-tight">{value ?? '—'}</div>
      {hint && <div className="text-xs text-white/40 mt-2">{hint}</div>}
    </div>
  );
}
