import { useState, useRef } from "react";
import { ALLERGENS, SECTIONS, ALL_TAGS } from "../lib/constants.js";
import { parseTags } from "../lib/format.js";
import { StatusBadge } from "./ui.jsx";

function buildState(dish) {
  const s = {};
  ALLERGENS.forEach((a) => (s[a] = "absent"));
  (dish.allergens || []).forEach((x) => (s[x.allergen_name] = x.state));
  return s;
}

// Editable map keyed by dish id.
export function buildEdits(dishes) {
  const m = {};
  dishes.forEach((d) => {
    m[d.id] = {
      state: buildState(d),
      notes: d.may_contain_notes || "",
      tags: parseTags(d.dietary_tags),
      complete: d.is_complete,
    };
  });
  return m;
}

const TAG_COLOR = {
  V: "bg-green-50 text-green-700 border-green-300",
  VG: "bg-green-50 text-green-700 border-green-300",
  NCGI: "bg-blue-50 text-blue-700 border-blue-300",
  DF: "bg-purple-50 text-purple-700 border-purple-300",
};

// Single click = present (red); double click = may contain (blue).
function AllergenCell({ name, state, locked, onSingle, onDouble }) {
  const timer = useRef(null);
  const styles = {
    absent: "border-black/15 bg-white text-black/70",
    present: "border-red-300 bg-red-50 text-red-600 font-semibold",
    may_contain: "border-blue-300 bg-blue-50 text-blue-600 font-semibold",
  };
  const handleClick = () => {
    if (locked || timer.current) return;
    timer.current = setTimeout(() => {
      timer.current = null;
      onSingle();
    }, 220);
  };
  const handleDouble = () => {
    if (locked) return;
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    onDouble();
  };
  return (
    <button
      onClick={handleClick}
      onDoubleClick={handleDouble}
      disabled={locked}
      title={locked ? "Locked" : "Single click = contains, double click = may contain"}
      className={`rounded-lg border px-2 py-2 text-sm transition select-none ${styles[state]} ${
        locked ? "cursor-not-allowed opacity-60" : "hover:border-black/30"
      }`}
    >
      {name}
      {state === "present" && " x"}
      {state === "may_contain" && " ~"}
    </button>
  );
}

export function DishCard({ dish, index, edit, saving, onSingle, onDouble, onNotes, onToggleTag, onSave, onRemove, onEditDish }) {
  const complete = edit.complete;
  const locked = complete;
  const contains = ALLERGENS.filter((a) => edit.state[a] === "present");
  const [editingMeta, setEditingMeta] = useState(false);
  const [meta, setMeta] = useState({ name: dish.name, section: dish.section });

  const openMeta = () => {
    setMeta({ name: dish.name, section: dish.section });
    setEditingMeta(true);
  };
  const saveMeta = async () => {
    await onEditDish(dish.id, meta);
    setEditingMeta(false);
  };

  return (
    <div className={`card p-5 ${complete ? "border-green-200" : ""}`}>
      {editingMeta ? (
        <div className="space-y-2">
          <input value={meta.name} onChange={(e) => setMeta({ ...meta, name: e.target.value })} className="w-full rounded-lg border border-black/15 px-3 py-2 font-semibold" />
          <div className="flex flex-wrap gap-2">
            <select value={meta.section} onChange={(e) => setMeta({ ...meta, section: e.target.value })} className="rounded-lg border border-black/15 px-3 py-2 text-sm">
              {SECTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <button onClick={saveMeta} className="btn-primary">Save</button>
            <button onClick={() => setEditingMeta(false)} className="btn-ghost">Cancel</button>
          </div>
        </div>
      ) : (
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className={`flex h-7 w-7 items-center justify-center rounded-full text-sm ${complete ? "bg-green-100 text-green-700" : "bg-black/5 text-black/50"}`}>
              {complete ? "ok" : index}
            </span>
            <div>
              <div className="font-semibold text-ink">{dish.name}</div>
              <div className="meta">{dish.section}</div>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {ALL_TAGS.map((t) => {
              const on = edit.tags.includes(t);
              return (
                <button
                  key={t}
                  onClick={() => onToggleTag(dish.id, t)}
                  disabled={locked}
                  className={`rounded-full border px-2 py-0.5 text-xs font-semibold transition ${
                    on ? TAG_COLOR[t] : "border-black/15 text-black/35 hover:border-black/30"
                  } ${locked ? "opacity-60 cursor-not-allowed" : ""}`}
                >
                  {t}
                </button>
              );
            })}
            <StatusBadge status={complete ? "complete" : "empty"} />
            <button onClick={openMeta} title="Edit dish" className="text-black/30 hover:text-forest">edit</button>
            <button onClick={() => onRemove(dish.id)} title="Remove dish" className="text-black/30 hover:text-red-600">del</button>
          </div>
        </div>
      )}

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-7">
        {ALLERGENS.map((a) => (
          <AllergenCell key={a} name={a} state={edit.state[a]} locked={locked} onSingle={() => onSingle(dish.id, a)} onDouble={() => onDouble(dish.id, a)} />
        ))}
      </div>
      <p className="mt-2 text-xs text-black/40">
        {locked
          ? "Locked. Click 'Mark in progress' to edit allergens again."
          : "Single click = contains (red) - double click = may contain (blue) - click again to clear"}
      </p>

      <div className="mt-4 grid gap-4 border-t border-black/10 pt-4 sm:grid-cols-2">
        <div>
          <div className="text-sm font-semibold text-ink">Contains <span className="ml-1 rounded bg-black/5 px-1.5 py-0.5 text-xs font-normal text-black/45">auto</span></div>
          <div className="mt-1 rounded-lg bg-black/[0.03] px-3 py-2 text-sm text-black/70">{contains.length ? contains.join(", ") : "-"}</div>
          <p className="mt-1 text-xs text-black/40">Auto-generated from ticked allergens</p>
        </div>
        <div>
          <div className="text-sm font-semibold text-ink">May contain <span className="ml-1 rounded bg-black/5 px-1.5 py-0.5 text-xs font-normal text-black/45">manual</span></div>
          <input value={edit.notes} disabled={locked} onChange={(e) => onNotes(dish.id, e.target.value)} placeholder="e.g. Sesame, Mustard" className="mt-1 w-full rounded-lg border border-black/15 px-3 py-2 text-sm disabled:bg-black/[0.03] disabled:text-black/40" />
          <p className="mt-1 text-xs text-black/40">Cross-contamination warning - type any extras</p>
        </div>
      </div>

      <div className="mt-4 flex justify-end">
        {complete ? (
          <button onClick={() => onSave(dish.id, false)} disabled={saving} className="btn-ghost">{saving ? "Saving..." : "Mark in progress"}</button>
        ) : (
          <button onClick={() => onSave(dish.id, true)} disabled={saving} className="btn-primary">{saving ? "Saving..." : "Mark dish complete"}</button>
        )}
      </div>
    </div>
  );
}

export function AddDishForm({ onAdd }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", section: "Main", dietary_tags: "" });
  const [saving, setSaving] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onAdd(form);
      setForm({ name: "", section: "Main", dietary_tags: "" });
      setOpen(false);
    } finally {
      setSaving(false);
    }
  };
  if (!open) return <button onClick={() => setOpen(true)} className="btn-ghost w-full border-dashed">+ Add a dish</button>;
  return (
    <form onSubmit={submit} className="card grid gap-3 p-4 sm:grid-cols-[2fr_1fr_1fr_auto]">
      <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Dish name" className="rounded-lg border border-black/15 px-3 py-2 text-sm" />
      <select value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })} className="rounded-lg border border-black/15 px-3 py-2 text-sm">
        {SECTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
      <input value={form.dietary_tags} onChange={(e) => setForm({ ...form, dietary_tags: e.target.value })} placeholder="Tags e.g. VG,NCGI" className="rounded-lg border border-black/15 px-3 py-2 text-sm" />
      <div className="flex gap-2">
        <button type="submit" disabled={saving} className="btn-primary">{saving ? "Adding..." : "Add"}</button>
        <button type="button" onClick={() => setOpen(false)} className="btn-ghost">Cancel</button>
      </div>
    </form>
  );
}
