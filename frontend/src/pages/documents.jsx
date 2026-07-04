import { ALLERGENS, SECTIONS } from "../lib/constants.js";
import { parseTags } from "../lib/format.js";
import { AllergenIcon } from "../components/allergenIcons.jsx";

const stateOf = (dish, name) => {
  const hit = (dish.allergens || []).find((a) => a.allergen_name === name);
  return hit ? hit.state : "absent";
};

// Matrix cell mark: present (grid) -> X; may contain (grid OR typed in the
// "May contain" box matching this allergen) -> M; otherwise blank.
const cellMark = (dish, name) => {
  const st = stateOf(dish, name);
  if (st === "present") return "present";
  const notes = parseTags(dish.may_contain_notes).map((s) => s.toLowerCase());
  if (st === "may_contain" || notes.includes(name.toLowerCase())) return "may_contain";
  return "absent";
};

const presentList = (dish) => ALLERGENS.filter((a) => stateOf(dish, a) === "present");
const mayList = (dish) => {
  const grid = ALLERGENS.filter((a) => stateOf(dish, a) === "may_contain");
  return [...grid, ...parseTags(dish.may_contain_notes)];
};

const TAG_COLOR = { V: "text-green-700", VG: "text-green-700", NCGI: "text-blue-700", DF: "text-purple-700" };

function TagSpan({ tags }) {
  const list = parseTags(tags);
  if (!list.length) return null;
  return (
    <span className="font-semibold">
      {list.map((t, i) => (
        <span key={t} className={TAG_COLOR[t] || "text-forest"}>
          ({t}){i < list.length - 1 ? " " : ""}
        </span>
      ))}
    </span>
  );
}

function VenueHeader() {
  return (
    <div className="mb-5 text-center">
      <h2 className="text-2xl font-bold text-forest">Nottingham Venues</h2>
      <p className="text-sm font-semibold tracking-wide text-gold-dark">EMCC</p>
      <div className="mt-3 border-t-2 border-forest" />
    </div>
  );
}

// A4 LANDSCAPE - allergen matrix.
export function AllergenSheet({ event, dishes, hidden }) {
  return (
    <div style={hidden ? { display: "none" } : undefined} className="print-doc doc-allergen doc-card rounded-2xl border border-black/10 bg-white p-8 shadow-xl">
      <VenueHeader />
      <table className="w-full border-collapse text-xs">
        <thead>
          <tr>
            <th className="border border-black/10 p-1.5 text-left align-bottom">Dish</th>
            {ALLERGENS.map((a) => (
              <th key={a} className="border border-black/10 px-0.5 py-1 align-bottom font-medium">
                <div className="flex flex-col items-center gap-0.5">
                  <AllergenIcon name={a} />
                  <span className="text-[8px] leading-tight">{a}</span>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {dishes.map((d) => (
            <tr key={d.id}>
              <td className="border border-black/10 p-1.5">
                {d.name} <TagSpan tags={d.dietary_tags} />
              </td>
              {ALLERGENS.map((a) => {
                const mk = cellMark(d, a);
                return (
                  <td
                    key={a}
                    className={`border border-black/10 p-1 text-center ${
                      mk === "present" ? "bg-red-50 font-bold text-red-600" : mk === "may_contain" ? "bg-amber-50 font-bold text-gold-dark" : ""
                    }`}
                  >
                    {mk === "present" ? "X" : mk === "may_contain" ? "M" : ""}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-4 text-xs text-black/60">
        <span className="font-bold text-red-600">X</span> Allergen present{"   "}
        <span className="font-bold text-gold-dark">M</span> Cross-contamination possible{"   "}
        Empty cell &mdash; Absent
      </div>
      <p className="mt-2 text-xs text-black/55">
        <span className="font-semibold text-green-700">(V)</span> Vegetarian{"   "}
        <span className="font-semibold text-green-700">(VG)</span> Vegan{"   "}
        <span className="font-semibold text-blue-700">(NCGI)</span> Not Containing Gluten Ingredients{"   "}
        <span className="font-semibold text-purple-700">(DF)</span> Dairy Free
      </p>
    </div>
  );
}

// A4 PORTRAIT - menu grouped by course.
export function MenuDoc({ event, dishes, hidden }) {
  return (
    <div style={hidden ? { display: "none" } : undefined} className="print-doc doc-menu doc-card rounded-2xl border border-black/10 bg-white p-8 shadow-xl">
      <VenueHeader />
      {SECTIONS.map((section) => {
        const items = dishes.filter((d) => d.section === section);
        if (!items.length) return null;
        return (
          <div key={section} className="mb-4">
            <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-gold-dark">{section}</h3>
            {items.map((d) => (
              <div key={d.id} className="flex items-center justify-between border-b border-black/5 py-1.5">
                <span className="text-ink">{d.name}</span>
                <span className="text-sm"><TagSpan tags={d.dietary_tags} /></span>
              </div>
            ))}
          </div>
        );
      })}
      <div className="mt-5 flex items-center justify-between border-t border-black/10 pt-3 text-xs text-black/50">
        <span>
          <span className="font-semibold text-green-700">V</span> Vegetarian{"   "}
          <span className="font-semibold text-green-700">VG</span> Vegan{"   "}
          <span className="font-semibold text-blue-700">NCGI</span> Not Containing Gluten Ingredients{"   "}
          <span className="font-semibold text-purple-700">DF</span> Dairy Free
        </span>
      </div>
    </div>
  );
}

// A4 PORTRAIT - label sheet (99.1 x 38.1 mm, 14 per sheet, 2 x 7).
export function Placecards({ event, dishes, hidden }) {
  // Empty label slots to complete the sheet of 14 (shown in preview only).
  const blanks = (14 - (dishes.length % 14)) % 14;
  return (
    <div style={hidden ? { display: "none" } : undefined} className="print-doc doc-placecards doc-card rounded-2xl border border-black/10 bg-white p-8 shadow-xl">
      <div className="no-print mb-4 text-center">
        <h2 className="text-2xl font-bold text-forest">Nottingham Venues</h2>
        <p className="text-sm font-semibold tracking-wide text-gold-dark">EMCC</p>
        <div className="mt-3 border-t-2 border-forest" />
      </div>
      <div className="placecard-sheet">
        {dishes.map((d) => {
          const present = presentList(d);
          const may = mayList(d);
          const tag = parseTags(d.dietary_tags)[0];
          return (
            <div key={d.id} className="placecard">
              <div className="flex h-full flex-col items-center justify-center text-center">
                <div className="line-clamp-2 leading-tight">
                  <span className="text-[11px] font-bold text-ink">{d.name}</span>
                  {tag && <span className={`ml-1 text-[9px] font-semibold ${TAG_COLOR[tag] || "text-forest"}`}>({tag})</span>}
                </div>
                <div className="mt-1 text-[10px] leading-snug text-ink">
                  <span className="font-semibold">Contains:</span> {present.length ? present.join(", ") : "None"}
                </div>
                {may.length > 0 && (
                  <div className="text-[10px] leading-snug text-gold-dark">
                    <span className="font-semibold">May contain:</span> {may.join(", ")}
                  </div>
                )}
              </div>
            </div>
          );
        })}
        {Array.from({ length: blanks }).map((_, i) => (
          <div key={`blank-${i}`} className="placecard no-print bg-black/[0.015]" />
        ))}
      </div>
    </div>
  );
}
