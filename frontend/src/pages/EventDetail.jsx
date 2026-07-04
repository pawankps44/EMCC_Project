import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getEvent, getEventSummary, getMenus, assignMenu, updateEvent, deleteEvent, getChangelog } from "../lib/api.js";
import { fmtTime, fmtClock } from "../lib/format.js";
import { ProgressBar, StatusBadge, Spinner } from "../components/ui.jsx";
import EventFormModal from "../components/EventFormModal.jsx";

export default function EventDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const [event, setEvent] = useState(null);
  const [summary, setSummary] = useState(null);
  const [menus, setMenus] = useState([]);
  const [log, setLog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([getEvent(id), getEventSummary(id), getMenus(), getChangelog(id)])
      .then(([e, s, m, l]) => {
        setEvent(e);
        setSummary(s);
        setMenus(m);
        setLog(l);
      })
      .catch(() => setEvent(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [id]);

  const chooseMenu = async (name) => {
    if (name === event.menu_type) return;
    if (!window.confirm(`Switch to ${name}? This replaces the dish list and resets allergen entry.`)) return;
    setBusy(true);
    try {
      await assignMenu(id, name);
      load();
    } finally {
      setBusy(false);
    }
  };

  const removeEvent = async () => {
    if (!window.confirm("Delete this event and all its dishes? This cannot be undone.")) return;
    await deleteEvent(id);
    nav("/");
  };

  if (loading) return <Spinner />;
  if (!event) return <div className="card p-8 text-center text-red-600">Event not found.</div>;

  const ready = summary?.ready_to_print;

  return (
    <div>
      <div className="flex items-center justify-between">
        <Link to="/" className="meta hover:text-ink">‹ Back to dashboard</Link>
        <div className="flex gap-2">
          <button onClick={() => setEditing(true)} className="btn-ghost">✎ Edit</button>
          <button onClick={removeEvent} className="btn-ghost text-red-600">🗑 Delete</button>
        </div>
      </div>

      <div className="card mt-4 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-ink">{event.name}</h1>
            <p className="meta mt-1">
              {event.room} · {fmtTime(event.event_time)} · {event.guest_count} guests
            </p>
          </div>
          <StatusBadge status={summary?.display_status} />
        </div>

        <div className="mt-5">
          <div className="mb-1 flex justify-between text-sm">
            <span className="text-black/60">
              {summary?.completed_dishes} of {summary?.total_dishes} dishes completed
            </span>
            <span className="meta">v{event.version}</span>
          </div>
          <ProgressBar value={summary?.completion_percentage || 0} />
        </div>

        <h2 className="mt-7 text-xs font-semibold uppercase tracking-wide text-black/45">Assigned menu</h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-3">
          {menus.map((m) => {
            const active = m.name === event.menu_type;
            return (
              <button
                key={m.name}
                disabled={busy}
                onClick={() => chooseMenu(m.name)}
                className={`rounded-xl border p-4 text-left transition ${
                  active ? "border-forest bg-forest/[0.03] ring-1 ring-forest" : "border-black/12 hover:border-forest/40"
                }`}
              >
                <div className="font-semibold text-ink">{m.name}</div>
                <div className="meta mt-0.5">{m.dish_count} dishes</div>
                {active && <div className="mt-2 text-xs font-medium text-forest">✓ Currently assigned</div>}
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-black/45">
          Changing menu replaces this event's dish list with the standard menu and resets allergen entry.
        </p>

        <div className="mt-6 flex flex-wrap gap-3 border-t border-black/10 pt-5">
          <button onClick={() => nav(`/events/${id}/allergens`)} className="btn-primary">✎ Fill allergens</button>
          <button
            onClick={() => nav(`/events/${id}/preview`)}
            disabled={!ready}
            className="btn-gold"
            title={ready ? "" : "All dishes must be complete first"}
          >
            ⎙ Preview &amp; print
          </button>
        </div>
      </div>

      <h2 className="mt-8 text-xs font-semibold uppercase tracking-wide text-black/45">
        Change log
      </h2>
      <div className="card mt-3 divide-y divide-black/5">
        {log.length === 0 && (
          <div className="p-4 text-sm text-black/45">No changes recorded yet.</div>
        )}
        {log.map((entry) => (
          <div key={entry.id} className="flex items-center justify-between px-4 py-3 text-sm">
            <span className="flex items-center gap-2 text-ink">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              {entry.message}
              {entry.username && <span className="text-black/40">— {entry.username}</span>}
            </span>
            <span className="meta">{fmtClock(entry.created_at)}</span>
          </div>
        ))}
      </div>

      {editing && (
        <EventFormModal
          title="Edit event"
          submitLabel="Save changes"
          initial={{
            name: event.name,
            event_date: event.event_date,
            event_time: fmtTime(event.event_time),
            room: event.room,
            guest_count: event.guest_count,
            menu_type: event.menu_type,
          }}
          onClose={() => setEditing(false)}
          onSubmit={async (v) => {
            await updateEvent(id, v);
            setEditing(false);
            load();
          }}
        />
      )}
    </div>
  );
}
