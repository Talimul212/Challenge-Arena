// "B.Sc. in Computer Science & Engineering (CSE)" -> "CSE"
export const shortDept = (name = "") =>
  name.match(/\(([^)]+)\)\s*$/)?.[1] || name || "Other";

// A short name for a tab: "B.Sc. in ... (CSE)" -> "CSE",
// "Bachelor of English" -> "English".
export const facultyShort = (name = "") =>
  name.match(/\(([^)]+)\)\s*$/)?.[1] ||
  name
    .replace(/^(bachelor|master)s?\s+of\s+(arts\s+in\s+|science\s+in\s+)?/i, "")
    .trim() ||
  name;

// The sample students made for testing have IDs 90001 to 90035.
export const isSample = (student) =>
  student?.studentId >= 90001 && student?.studentId <= 90035;

// "Batch-1(spring-2022)" -> "Spring 2022"
export const sessionOf = (batch = "") => {
  const inside = batch.match(/\(([^)]+)\)/)?.[1];
  if (!inside) return "Other";
  const [season = "", year = ""] = inside.split("-");
  return `${season.charAt(0).toUpperCase()}${season.slice(1).toLowerCase()} ${year}`.trim();
};

// One color per department. This order was checked for color-blind
// readers, also where the last slice of the donut meets the first.
export const CHART_COLORS = [
  "#0F7A47",
  "#2E8BD8",
  "#E0A030",
  "#E0569A",
  "#7C5CE0",
  "#14A3A3",
];
// The small departments past the sixth fold into one gray "Other".
export const OTHER_COLOR = "#8A9A91";

// A student has a full profile when the photo and the gender are added.
export const hasFullProfile = (student) =>
  !!(student?.photoURL?.filename && student?.gender);

// The solid white box every block of the overview sits in.
export const CARD =
  "rounded-[24px] bg-white ring-1 ring-slate-100 shadow-[0_1px_2px_rgba(16,40,28,0.05),0_14px_32px_-20px_rgba(16,40,28,0.28)]";
// The one dark card of a page.
export const DARK_GLASS =
  "rounded-[24px] bg-[#0B1F14] text-white ring-1 ring-white/10 shadow-[0_18px_40px_-20px_rgba(5,20,12,0.7)]";
// The green card that stands out.
export const ACCENT =
  "rounded-[26px] bg-gradient-to-br from-[#0C8253] via-[#0A6E46] to-[#07532F] text-white ring-1 ring-white/20 shadow-[0_18px_36px_-16px_rgba(11,107,66,0.7)]";
