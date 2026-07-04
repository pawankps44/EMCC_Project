// Turns "12:30:00" into "12:30".
export const fmtTime = (t) => (t ? String(t).slice(0, 5) : "");

// Turns a "YYYY-MM-DD" string into e.g. "Wednesday 20 May".
export const fmtDateLong = (d) => {
  if (!d) return "";
  const date = new Date(d + "T00:00:00");
  return date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
};

// Turns an ISO timestamp into "11:42".
export const fmtClock = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
};

// Turns "VG,NCGI" into ["VG", "NCGI"].
export const parseTags = (tags) =>
  !tags ? [] : tags.split(",").map((t) => t.trim()).filter(Boolean);

// Today's date as "YYYY-MM-DD".
export const todayISO = () => new Date().toISOString().slice(0, 10);
