import { parseTags } from "../lib/format.js";

// Maps a backend display_status to a coloured pill.
export function StatusBadge({ status }) {
  const map = {
    incomplete: { dot: "bg-red-500", cls: "bg-red-50 text-red-600 border-red-200", label: "Incomplete" },
    ready: { dot: "bg-green-600", cls: "bg-green-50 text-green-700 border-green-200", label: "Ready" },
    printed: { dot: "bg-forest", cls: "bg-forest/5 text-forest border-forest/20", label: "Printed" },
    reprint: { dot: "bg-gold", cls: "bg-amber-50 text-gold-dark border-amber-200", label: "Reprint" },
    empty: { dot: "bg-black/30", cls: "bg-black/5 text-black/50 border-black/10", label: "Empty" },
    complete: { dot: "bg-green-600", cls: "bg-green-50 text-green-700 border-green-200", label: "Complete" },
  };
  const s = map[status] || map.empty;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${s.cls}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}

export function ProgressBar({ value }) {
  return (
    <div className="h-1.5 w-full rounded-full bg-black/10 overflow-hidden">
      <div className="h-full rounded-full bg-forest transition-all" style={{ width: `${value}%` }} />
    </div>
  );
}

export function Spinner({ label = "Loading…" }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-black/50">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-black/20 border-t-forest" />
      {label}
    </div>
  );
}

export function Stat({ value, label }) {
  return (
    <div className="card flex flex-col items-center justify-center py-6">
      <div className="text-3xl font-bold text-ink">{value}</div>
      <div className="mt-1 text-xs font-medium uppercase tracking-wide text-black/45">{label}</div>
    </div>
  );
}

export function Tags({ tags }) {
  const list = Array.isArray(tags) ? tags : parseTags(tags);
  const color = {
    V: "bg-green-50 text-green-700 border-green-200",
    VG: "bg-green-50 text-green-700 border-green-200",
    NCGI: "bg-blue-50 text-blue-700 border-blue-200",
    DF: "bg-purple-50 text-purple-700 border-purple-200",
  };
  return (
    <span className="inline-flex gap-1.5">
      {list.map((t) => (
        <span key={t} className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${color[t] || "bg-black/5 text-black/60 border-black/10"}`}>
          {t}
        </span>
      ))}
    </span>
  );
}
