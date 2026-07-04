import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  getEvent,
  getDishesForEvent,
  updateDish,
  updateDishAllergens,
  createDish,
  deleteDish,
} from "../lib/api.js";
import { ALLERGENS } from "../lib/constants.js";
import { fmtTime } from "../lib/format.js";
import { Spinner } from "../components/ui.jsx";
import { DishCard, AddDishForm, buildEdits } from "../components/DishCards.jsx";

export default function AllergenEntry() {
  const { id } = useParams();
  const nav = useNavigate();
  const [event, setEvent] = useState(null);
  const [dishes, setDishes] = useState([]);
  const [edits, setEdits] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [savingAll, setSavingAll] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);
  const [saveError, setSaveError] = useState("");

  const load = () => {
    Promise.all([getEvent(id), getDishesForEvent(id)])
      .then(([e, d]) => {
        setEvent(e);
        setDishes(d);
        setEdits(buildEdits(d));
      })
      .catch(() => setEvent(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [id]);

  const onSingle = (dishId, a) =>
    setEdits((p) => {
      const cur = p[dishId].state[a];
      const next = cur === "present" ? "absent" : "present";
      return { ...p, [dishId]: { ...p[dishId], state: { ...p[dishId].state, [a]: next } } };
    });

  const onDouble = (dishId, a) =>
    setEdits((p) => {
      const cur = p[dishId].state[a];
      const next = cur === "may_contain" ? "absent" : "may_contain";
      return { ...p, [dishId]: { ...p[dishId], state: { ...p[dishId].state, [a]: next } } };
    });

  const onNotes = (dishId, val) =>
    setEdits((p) => ({ ...p, [dishId]: { ...p[dishId], notes: val } }));

  const onToggleTag = (dishId, tag) =>
    setEdits((p) => {
      const cur = p[dishId].tags;
      const tags = cur.includes(tag) ? cur.filter((t) => t !== tag) : [...cur, tag];
      return { ...p, [dishId]: { ...p[dishId], tags } };
    });

  const allergensPayload = (ed) =>
    ALLERGENS.filter((a) => ed.state[a] !== "absent").map((a) => ({ allergen_name: a, state: ed.state[a] }));

  const persistDish = async (dish, ed, isComplete) => {
    await updateDishAllergens(dish.id, allergensPayload(ed));
    await updateDish(dish.id, {
      name: dish.name,
      section: dish.section,
      dietary_tags: ed.tags.join(","),
      may_contain_notes: ed.notes,
      is_complete: isComplete,
    });
  };

  const onSave = async (dishId, markComplete) => {
    const dish = dishes.find((d) => d.id === dishId);
    setSavingId(dishId);
    try {
      await persistDish(dish, edits[dishId], markComplete);
      setEdits((p) => ({ ...p, [dishId]: { ...p[dishId], complete: markComplete } }));
    } finally {
      setSavingId(null);
    }
  };

  const saveAll = async () => {
    setSavingAll(true);
    setSaveError("");
    try {
      for (const dish of dishes) {
        await persistDish(dish, edits[dish.id], edits[dish.id].complete);
      }
      load();
      setSavedFlash(true);
      setTimeout(() => setSavedFlash(false), 2500);
    } catch (e) {
      setSaveError("Could not save. Your session may have expired - log out and back in, then try again.");
    } finally {
      setSavingAll(false);
    }
  };

  const editDish = async (dishId, fields) => {
    const ed = edits[dishId];
    await updateDish(dishId, {
      name: fields.name,
      section: fields.section,
      dietary_tags: ed.tags.join(","),
      may_contain_notes: ed.notes,
      is_complete: ed.complete,
    });
    load();
  };

  const addDish = async (form) => {
    await createDish(id, form);
    load();
  };

  const removeDish = async (dishId) => {
    if (!window.confirm("Remove this dish from the event?")) return;
    await deleteDish(dishId);
    load();
  };

  if (loading) return <Spinner />;
  if (!event) return <div className="card p-8 text-center text-red-600">Event not found.</div>;

  const total = dishes.length;
  const done = dishes.filter((d) => edits[d.id]?.complete).length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  const allDone = total > 0 && done === total;
  const remaining = total - done;

  return (
    <div>
      <div className="no-print flex items-center justify-between">
        <Link to={`/events/${id}`} className="meta hover:text-ink">Back to event</Link>
        <div className="flex items-center gap-2">
          {savedFlash && <span className="text-sm text-green-600">Saved</span>}
          <button onClick={saveAll} disabled={savingAll} className="btn-ghost">
            {savingAll ? "Saving..." : "Save draft"}
          </button>
          <button onClick={() => nav(`/events/${id}/preview`)} disabled={!allDone} className="btn-gold">
            Preview &amp; print
          </button>
        </div>
      </div>

      {saveError && (
        <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-600">{saveError}</div>
      )}

      <h1 className="mt-4 text-2xl font-bold text-ink">{event.name}</h1>
      <p className="meta mt-1">
        {event.room} - {fmtTime(event.event_time)} - {event.guest_count} guests - {event.menu_type}
      </p>

      <div className="mt-4">
        <div className="mb-1 flex justify-between text-sm">
          <span className="text-black/60">{done} of {total} dishes completed</span>
          <span className="meta">{pct}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/10">
          <div className="h-full rounded-full bg-forest transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {remaining > 0 && (
        <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
          {remaining} dish{remaining > 1 ? "es" : ""} still need allergen entry.{" "}
          <strong>Contains</strong> auto-fills as you tick. <strong>May contain</strong> is manual.
        </div>
      )}

      <div className="mt-5 space-y-4">
        {dishes.map((dish, i) => (
          <DishCard
            key={dish.id}
            dish={dish}
            index={i + 1}
            edit={edits[dish.id]}
            saving={savingId === dish.id}
            onSingle={onSingle}
            onDouble={onDouble}
            onNotes={onNotes}
            onToggleTag={onToggleTag}
            onSave={onSave}
            onRemove={removeDish}
            onEditDish={editDish}
          />
        ))}
        <AddDishForm onAdd={addDish} />
      </div>
    </div>
  );
}
