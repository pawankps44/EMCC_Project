import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAllLogs } from "../lib/api.js";
import { Spinner } from "../components/ui.jsx";

// Formats an ISO timestamp as "20 May · 11:42".
function fmtStamp(iso) {
  const d = new Date(iso);
  return (
    d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) +
    " · " +
    d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
  );
}

export default function Logs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    getAllLogs()
      .then(setLogs)
      .catch(() => setLogs([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  const q = query.trim().toLowerCase();
  const filtered = q
    ? logs.filter(
        (l) =>
          l.message.toLowerCase().includes(q) ||
          (l.username || "").toLowerCase().includes(q) ||
          (l.event_name || "").toLowerCase().includes(q)
      )
    : logs;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Activity log</h1>
          <p className="meta mt-1">Every change across all events, newest first</p>
        </div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by dish, person, or event…"
          className="w-72 rounded-lg border border-black/15 px-3 py-2 text-sm"
        />
      </div>

      <div className="card mt-6 divide-y divide-black/5">
        {filtered.length === 0 && (
          <div className="p-6 text-center text-sm text-black/45">No activity yet.</div>
        )}
        {filtered.map((entry) => (
          <div key={entry.id} className="flex items-start justify-between gap-4 px-4 py-3">
            <div className="flex items-start gap-3">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
              <div>
                <div className="text-sm text-ink">
                  {entry.message}
                  {entry.username && <span className="text-black/45"> — {entry.username}</span>}
                </div>
                <div className="meta mt-0.5">
                  {entry.event_name ? (
                    <Link to={`/events/${entry.event_id}`} className="hover:text-ink">
                      {entry.event_name}
                    </Link>
                  ) : (
                    <span className="italic text-black/35">Deleted event #{entry.event_id}</span>
                  )}
                </div>
              </div>
            </div>
            <div className="meta whitespace-nowrap">{fmtStamp(entry.created_at)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
