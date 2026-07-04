import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getDashboard, createEvent, assignMenu } from "../lib/api.js";
import { fmtTime, fmtDateLong, todayISO } from "../lib/format.js";
import { Stat, ProgressBar, StatusBadge, Spinner } from "../components/ui.jsx";

const MENU_NAMES = ["Menu A", "Menu B", "Menu C"];

function NewEventModal({ date, onClose, onCreated }) {
  const [form, setForm] = useState({
    name: "",
    event_date: date,
    event_time: "12:00",
    room: "",
    guest_count: 50,
    menu_type: "Menu A",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const event = await createEvent({
        ...form,
        guest_count: Number(form.guest_count),
        event_time: form.event_time.length === 5 ? form.event_time + ":00" : form.event_time,
      });
      // Populate dishes from the chosen standard menu.
      await assignMenu(event.id, form.menu_type);
      onCreated(event);
    } catch (err) {
      setError("Could not create the event. Is the backend running?");
      setSaving(false);
    }
  };

  return (
    <div className="no-print fixed inset-0 z-20 flex items-center justify-center bg-black/30 p-4">
      <form onSubmit={submit} className="card w-full max-w-lg p-6">
        <h2 className="text-lg font-semibold text-ink">New event</h2>
        <div className="mt-4 grid grid-cols-2 gap-4">
          <label className="col-span-2 text-sm">
            <span className="text-black/55">Event name</span>
            <input required value={form.name} onChange={set("name")} className="mt-1 w-full rounded-lg border border-black/15 px-3 py-2" placeholder="Nottingham Tech Summit" />
          </label>
          <label className="text-sm">
            <span className="text-black/55">Date</span>
            <input type="date" required value={form.event_date} onChange={set("event_date")} className="mt-1 w-full rounded-lg border border-black/15 px-3 py-2" />
          </label>
          <label className="text-sm">
            <span className="text-black/55">Time</span>
            <input type="time" required value={form.event_time} onChange={set("event_time")} className="mt-1 w-full rounded-lg border border-black/15 px-3 py-2" />
          </label>
          <label className="text-sm">
            <span className="text-black/55">Room</span>
            <input required value={form.room} onChange={set("room")} className="mt-1 w-full rounded-lg border border-black/15 px-3 py-2" placeholder="Room 4" />
          </label>
          <label className="text-sm">
            <span className="text-black/55">Guests</span>
            <input type="number" min="1" required value={form.guest_count} onChange={set("guest_count")} className="mt-1 w-full rounded-lg border border-black/15 px-3 py-2" />
          </label>
          <label className="col-span-2 text-sm">
            <span className="text-black/55">Menu</span>
            <select value={form.menu_type} onChange={set("menu_type")} className="mt-1 w-full rounded-lg border border-black/15 px-3 py-2">
              {MENU_NAMES.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </label>
        </div>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
          <button type="submit" disabled={saving} className="btn-primary">{saving ? "Creating…" : "Create event"}</button>
        </div>
      </form>
    </div>
  );
}

export default function Dashboard() {
  const nav = useNavigate();
  const [date, setDate] = useState(todayISO());
  const [showAll, setShowAll] = useState(false);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const load = () => {
    setLoading(true);
    getDashboard(date, showAll)
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [date, showAll]);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">{showAll ? "All events" : "Today's events"}</h1>
          <p className="meta mt-1">
            {showAll ? "Across all dates" : fmtDateLong(date)} · {data ? data.total_events : 0} events
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowAll((v) => !v)}
            className={showAll ? "btn-primary" : "btn-ghost"}
          >
            {showAll ? "✓ All events" : "All events"}
          </button>
          <input
            type="date"
            value={date}
            disabled={showAll}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-lg border border-black/15 px-3 py-2 text-sm disabled:opacity-40"
          />
          <button onClick={() => setShowModal(true)} className="btn-primary">+ New event</button>
        </div>
      </div>

      {loading ? (
        <Spinner />
      ) : !data ? (
        <div className="card mt-6 p-8 text-center text-red-600">
          Could not reach the backend at the configured URL. Start uvicorn and reload.
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Stat value={data.total_events} label="Events" />
            <Stat value={data.total_dishes} label="Dishes" />
            <Stat value={data.total_allergens} label="Allergens" />
            <Stat value={`${data.printed_count}/${data.total_events}`} label="Printed" />
          </div>

          <h2 className="mt-8 text-xs font-semibold uppercase tracking-wide text-black/45">
            {showAll ? "Every event" : "All events"}
          </h2>
          <div className="mt-3 space-y-3">
            {data.events.length === 0 && (
              <div className="card p-8 text-center text-black/45">
                {showAll ? "No events yet. Create one to get started." : "No events on this date. Try “All events”."}
              </div>
            )}
            {data.events.map((ev) => (
              <button
                key={ev.event_id}
                onClick={() => nav(`/events/${ev.event_id}`)}
                className="card flex w-full items-center gap-5 p-4 text-left hover:border-forest/30 hover:shadow-sm"
              >
                <div className="meta w-24 shrink-0">
                  {showAll && <div className="text-black/45">{fmtDateLong(ev.event_date)?.replace(/^\w+ /, "")}</div>}
                  {fmtTime(ev.event_time)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-ink">{ev.event_name}</div>
                  <div className="meta truncate">
                    {ev.room} · {ev.menu_type} · {ev.guest_count} guests
                  </div>
                </div>
                <div className="hidden w-40 shrink-0 sm:block">
                  <div className="mb-1 text-right text-xs text-black/50">
                    {ev.completed_dishes}/{ev.total_dishes}
                  </div>
                  <ProgressBar value={ev.completion_percentage} />
                </div>
                <StatusBadge status={ev.display_status} />
              </button>
            ))}
          </div>
        </>
      )}

      {showModal && (
        <NewEventModal
          date={date}
          onClose={() => setShowModal(false)}
          onCreated={(ev) => nav(`/events/${ev.id}`)}
        />
      )}
    </div>
  );
}
