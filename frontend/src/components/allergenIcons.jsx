// Simple consistent line icons for the 14 UK allergens (paired with the name text).
const P = {
  viewBox: "0 0 24 24",
  width: 16,
  height: 16,
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.4,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

const ICONS = {
  Celery: (
    <svg {...P}>
      <path d="M8 21c1-7 2-11 4-14 2 3 3 7 4 14" />
      <circle cx="12" cy="6" r="2.4" />
    </svg>
  ),
  Gluten: (
    <svg {...P}>
      <path d="M12 21V7" />
      <path d="M12 8l3-2M12 8l-3-2M12 12l3-2M12 12l-3-2M12 16l3-2M12 16l-3-2M12 7l2-2M12 7l-2-2" />
    </svg>
  ),
  Crustaceans: (
    <svg {...P}>
      <path d="M18 6c-7 0-11 4-11 9 0 2 1 3 3 3" />
      <path d="M7 15l-2 2M9 16l-1 3M12 16v3" />
      <circle cx="18" cy="6" r="0.9" fill="currentColor" />
    </svg>
  ),
  Eggs: (
    <svg {...P}>
      <ellipse cx="12" cy="13" rx="5.5" ry="7.5" />
    </svg>
  ),
  Fish: (
    <svg {...P}>
      <path d="M3 12c3-5 10-5 14 0-4 5-11 5-14 0z" />
      <path d="M17 12l4-3v6z" />
      <circle cx="7" cy="11" r="0.8" fill="currentColor" />
    </svg>
  ),
  Lupin: (
    <svg {...P}>
      <circle cx="12" cy="7" r="3" />
      <path d="M12 10v10" />
      <path d="M12 14c-3 0-5-1-5-3M12 16c3 0 5-1 5-3" />
    </svg>
  ),
  Milk: (
    <svg {...P}>
      <path d="M9 3h6v3l1.5 3.5V20a1 1 0 0 1-1 1H8.5a1 1 0 0 1-1-1V9.5L9 6z" />
      <path d="M8 11h8" />
    </svg>
  ),
  Molluscs: (
    <svg {...P}>
      <path d="M12 21c-5-3-8-8-8-11a8 8 0 0 1 16 0c0 3-3 8-8 11z" />
      <path d="M12 21V5M12 21c-2-5-4-8-6-11M12 21c2-5 4-8 6-11" />
    </svg>
  ),
  Mustard: (
    <svg {...P}>
      <path d="M10 3h4v2h1v14a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2V5h1z" />
      <path d="M9.5 9h5" />
    </svg>
  ),
  Nuts: (
    <svg {...P}>
      <path d="M12 3c4 5 5 10 0 18-5-8-4-13 0-18z" />
      <path d="M12 8v10" />
    </svg>
  ),
  Peanuts: (
    <svg {...P}>
      <circle cx="10.5" cy="8.5" r="4" />
      <circle cx="13.5" cy="15" r="4" />
    </svg>
  ),
  Sesame: (
    <svg {...P}>
      <ellipse cx="9" cy="10" rx="1.6" ry="2.6" />
      <ellipse cx="14.5" cy="9" rx="1.6" ry="2.6" />
      <ellipse cx="12" cy="15" rx="1.6" ry="2.6" />
    </svg>
  ),
  Soya: (
    <svg {...P}>
      <path d="M5 16C9 6 14 5 19 6c-1 9-7 12-14 10z" />
      <circle cx="10" cy="12.5" r="1.1" fill="currentColor" />
      <circle cx="13.5" cy="10" r="1.1" fill="currentColor" />
    </svg>
  ),
  Sulphites: (
    <svg {...P}>
      <path d="M10 3v6l-4 8a2 2 0 0 0 2 3h8a2 2 0 0 0 2-3l-4-8V3" />
      <path d="M9 3h6" />
      <path d="M8 15h8" />
    </svg>
  ),
};

export function AllergenIcon({ name }) {
  return <span className="inline-flex text-forest/70">{ICONS[name] || null}</span>;
}
