import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getEvent, getDishesForEvent, getEventSummary, getChangelog, printEvent } from "../lib/api.js";
import { fmtTime, fmtClock } from "../lib/format.js";
import { Spinner } from "../components/ui.jsx";
import { AllergenSheet, MenuDoc, Placecards } from "./documents.jsx";

const PAGE = {
  allergen: "@page { size: A4 landscape; margin: 10mm; }",
  menu: "@page { size: A4 portrait; margin: 14mm; }",
  placecards: "@page { size: A4 portrait; margin: 15.15mm 4.65mm; }",
};
const sanitize = (s) => (s || "event").trim().replace(/[^\w-]+/g, "_");

export default function PreviewPrint() {
  const { id } = useParams();
  const nav = useNavigate();
  const [event, setEvent] = useState(null);
  const [dishes, setDishes] = useState([]);
  const [summary, setSummary] = useState(null);
  const [log, setLog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("allergen");
  const printedRef = useRef(false);

  const load = () => {
    Promise.all([getEvent(id), getDishesForEvent(id), getEventSummary(id), getChangelog(id)])
      .then(([e, d, s, l]) => {
        setEvent(e);
        setDishes(d);
        setSummary(s);
        setLog(l);
      })
      .catch(() => setEvent(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [id]);

  const printDoc = (kind) => {
    const base = sanitize(event.name);
    const names = { allergen: `${base}_allergen`, menu: `${base}_menu`, placecards: `${base}_placecards` };
    const prevTitle = document.title;
    document.title = names[kind];

    let st = document.getElementById("print-page-style");
    if (!st) {
      st = document.createElement("style");
      st.id = "print-page-style";
      document.head.appendChild(st);
    }
    st.textContent = PAGE[kind];

    document.body.classList.add(`print-${kind}`);
    window.print();
    document.body.classList.remove(`print-${kind}`);

    st.textContent = "";
    document.title = prevTitle;

    if (!printedRef.current) {
      printedRef.current = true;
      printEvent(id).catch(() => {});
    }
  };

  const printAll = () => {
    printDoc("allergen");
    printDoc("menu");
    printDoc("placecards");
  };

  if (loading) return <Spinner />;
  if (!event) return <div className="card p-8 text-center text-red-600">Event not found.</div>;

  const reprint = summary?.reprint_required;
  const printed = event.last_printed_version != null;

  const cards = [
    { kind: "allergen", title: "Allergen sheet", sub: `${dishes.length} dishes - 14 allergens - A4` },
    { kind: "menu", title: "Menu", sub: "Dish names + dietary tags - A4" },
    { kind: "placecards", title: "Placecards", sub: `${dishes.length} labels - 99.1 x 38.1 mm (14 per sheet)` },
  ];

  return (
    <div>
      <div className="no-print">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link to={`/events/${id}`} className="meta hover:text-ink">Back to event</Link>
          <div className="flex items-center gap-2">
            <span className="meta rounded-lg border border-black/10 px-3 py-1.5">v{event.version}</span>
            <button onClick={() => nav(`/events/${id}/allergens`)} className="btn-ghost">Edit allergens</button>
            <button onClick={printAll} className="btn-gold">Print all 3 documents</button>
          </div>
        </div>

        <h1 className="mt-4 text-2xl font-bold text-ink">Preview &amp; print</h1>
        <p className="meta mt-1">{event.name} - {event.room} - {fmtTime(event.event_time)}</p>

        {reprint ? (
          <div className="mt-4 rounded-xl border-l-4 border-gold bg-amber-50 px-4 py-3">
            <div className="font-semibold text-gold-dark">Reprint required</div>
            <div className="text-sm text-black/60">
              Data changed since the last print (v{summary.last_printed_version}). Reprint each document below.
            </div>
          </div>
        ) : printed ? (
          <div className="mt-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            All 3 documents are current. Last printed v{event.last_printed_version} at {fmtClock(event.last_printed_at)}.
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-black/10 bg-black/[0.02] px-4 py-3 text-sm text-black/55">
            Not printed yet. Use "Print all 3 documents" to print each one.
          </div>
        )}

        <h2 className="mt-6 text-xs font-semibold uppercase tracking-wide text-black/45">Documents</h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-3">
          {cards.map((c) => (
            <div key={c.kind} className="card p-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-forest/5 text-forest">D</div>
              <div className="mt-3 font-semibold text-ink">{c.title}</div>
              <div className="meta mt-0.5">{c.sub}</div>
              <div className="mt-3 flex items-center justify-between border-t border-dashed border-black/10 pt-2">
                <span className="meta">v{event.version}</span>
                {reprint ? (
                  <button onClick={() => printDoc(c.kind)} className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-gold-dark">
                    Reprint
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-600" /> Ready
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        <h2 className="mt-8 text-xs font-semibold uppercase tracking-wide text-black/45">Preview</h2>
        <div className="mt-2 border-b border-black/10">
          {cards.map((c) => (
            <button
              key={c.kind}
              onClick={() => setTab(c.kind)}
              className={`px-4 py-2 text-sm font-medium ${tab === c.kind ? "border-b-2 border-forest text-ink" : "text-black/50 hover:text-ink"}`}
            >
              {c.title}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 rounded-xl bg-slate-100 p-4 sm:p-8 print:mt-0 print:bg-transparent print:p-0">
        <div className={`mx-auto ${tab === "allergen" ? "max-w-[1120px]" : tab === "placecards" ? "max-w-[900px]" : "max-w-[800px]"} print:max-w-none`}>
          <AllergenSheet event={event} dishes={dishes} hidden={tab !== "allergen"} />
          <MenuDoc event={event} dishes={dishes} hidden={tab !== "menu"} />
          <Placecards event={event} dishes={dishes} hidden={tab !== "placecards"} />
        </div>
      </div>

      <div className="no-print mt-8">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-black/45">Change log - {event.name}</h2>
        <div className="card mt-3 divide-y divide-black/5">
          {log.length === 0 && <div className="p-4 text-sm text-black/45">No changes recorded yet.</div>}
          {log.map((entry) => (
            <div key={entry.id} className="flex items-center justify-between px-4 py-3 text-sm">
              <span className="flex items-center gap-2 text-ink">
                <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                {entry.message}
                {entry.username && <span className="text-black/40">- {entry.username}</span>}
              </span>
              <span className="meta">{fmtClock(entry.created_at)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
