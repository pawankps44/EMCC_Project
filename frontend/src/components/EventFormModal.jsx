import { useState } from "react";

// Reusable modal for creating or editing an event.
// `onSubmit(values)` should perform the API call; it may throw to show an error.
export default function EventFormModal({ title, initial, submitLabel = "Save", showMenu = false, onClose, onSubmit }) {
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onSubmit({
        ...form,
        guest_count: Number(form.guest_count),
        event_time: form.event_time.length === 5 ? form.event_time + ":00" : form.event_time,
      });
    } catch {
      setError("Something went wrong. Is the backend running?");
      setSaving(false);
    }
  };

  return (
    <div className="no-print fixed inset-0 z-20 flex items-center justify-center bg-black/30 p-4">
      <form onSubmit={submit} className="card w-full max-w-lg p-6">
        <h2 className="text-lg font-semibold text-ink">{title}</h2>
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
          {showMenu && (
            <label className="col-span-2 text-sm">
              <span className="text-black/55">Menu</span>
              <select value={form.menu_type} onChange={set("menu_type")} className="mt-1 w-full rounded-lg border border-black/15 px-3 py-2">
                {["Menu A", "Menu B", "Menu C"].map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </label>
          )}
        </div>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
          <button type="submit" disabled={saving} className="btn-primary">{saving ? "Saving…" : submitLabel}</button>
        </div>
      </form>
    </div>
  );
}
