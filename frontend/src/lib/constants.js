// The 14 UK allergens, in the order shown on the entry grid (matches backend).
export const ALLERGENS = [
  "Celery",
  "Gluten",
  "Crustaceans",
  "Eggs",
  "Fish",
  "Lupin",
  "Milk",
  "Molluscs",
  "Mustard",
  "Nuts",
  "Peanuts",
  "Sesame",
  "Soya",
  "Sulphites",
];

// Short codes used on the printed allergen-sheet matrix header.
export const ALLERGEN_SHORT = {
  Celery: "Cel",
  Gluten: "Glu",
  Crustaceans: "Cru",
  Eggs: "Egg",
  Fish: "Fis",
  Lupin: "Lup",
  Milk: "Mil",
  Molluscs: "Mol",
  Mustard: "Mus",
  Nuts: "Nut",
  Peanuts: "Pea",
  Sesame: "Ses",
  Soya: "Soy",
  Sulphites: "Sul",
};

// Allergen cell states cycle in this order on click.
export const STATES = ["absent", "present", "may_contain"];

// Course sections (Side folded into Main per the menu data).
export const SECTIONS = ["Starter", "Main", "Dessert"];

// Dietary-tag labels.
export const TAG_LABELS = {
  V: "Vegetarian",
  VG: "Vegan",
  NCGI: "Not Containing Gluten Ingredients",
  DF: "Dairy Free",
};

// All selectable dietary tags, in display order.
export const ALL_TAGS = ["V", "VG", "NCGI", "DF"];
