// The look of every dashboard page, in one place: a green frame around a
// light page with solid white cards.

// "1 course", "2 courses", "3 classes", "2 faculties".
export const plural = (count, word) => {
  if (count === 1) return `${count} ${word}`;
  const many = /[^aeiou]y$/.test(word)
    ? `${word.slice(0, -1)}ies`
    : /(s|x|ch|sh)$/.test(word)
      ? `${word}es`
      : `${word}s`;
  return `${count} ${many}`;
};
// See CARD and ACCENT in ./students.js for the overview cards.

// A work card: opaque white with a soft shadow on the light page.
export const PANEL =
  "rounded-[24px] bg-white ring-1 ring-slate-100 shadow-[0_1px_2px_rgba(16,40,28,0.05),0_14px_32px_-20px_rgba(16,40,28,0.28)]";

// The cards of the overview: the same solid white card.
export const SHEET = PANEL;

// A smaller white tile inside a panel.
export const TILE =
  "rounded-2xl bg-white ring-1 ring-slate-200/70 shadow-[0_6px_18px_-14px_rgba(16,40,28,0.35)]";

const BTN =
  "inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#00bf63]/30 disabled:cursor-not-allowed disabled:opacity-50";
// The main button of a page: black pill.
export const BTN_DARK = `${BTN} bg-[#17603D] text-white shadow-[0_10px_22px_-12px_rgba(23,96,61,0.9)] hover:bg-[#124D31]`;
// A second button: white pill.
export const BTN_LIGHT = `${BTN} bg-white text-[#0B1F14] ring-1 ring-slate-200/80 hover:bg-slate-50 hover:ring-[#0B1F14]/20`;
// A quiet button, for "Clear" and "Cancel".
export const BTN_GHOST = `${BTN} text-slate-600 hover:bg-slate-100 hover:text-[#0B1F14]`;
// A green button, for saving in a form.
export const BTN_GREEN = `${BTN} bg-[#0F7A47] text-white shadow-[0_10px_22px_-12px_rgba(15,122,71,0.9)] hover:bg-[#0B6A3D]`;

// Text boxes and lists.
export const INPUT =
  "h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-[#00bf63] focus:ring-4 focus:ring-[#00bf63]/15 disabled:bg-slate-50 disabled:text-slate-400";
export const TEXTAREA =
  "min-h-[110px] w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-[#00bf63] focus:ring-4 focus:ring-[#00bf63]/15";
// A compact list box for the filter row of a table.
export const SELECT_SM =
  "h-10 rounded-full border border-slate-200 bg-white px-4 text-sm text-slate-800 outline-none transition focus:border-[#00bf63] focus:ring-4 focus:ring-[#00bf63]/15 disabled:bg-slate-50 disabled:text-slate-400";
export const LABEL = "mb-1.5 block text-xs font-semibold text-slate-600";

// A small round label: "12 students", "Theory".
export const CHIP =
  "inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200/70";
export const CHIP_GREEN =
  "inline-flex items-center gap-1.5 rounded-full bg-[#E3F6EB] px-2.5 py-0.5 text-xs font-semibold text-[#0F6B40]";

// The round tab buttons above a list (departments, days).
export const TAB =
  "inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#00bf63]/30";
export const TAB_ON = `${TAB} bg-[#17603D] text-white shadow-[0_8px_18px_-10px_rgba(23,96,61,0.8)]`;
export const TAB_OFF = `${TAB} bg-white text-slate-700 ring-1 ring-slate-200/70 hover:text-[#17603D] hover:ring-[#2E9E5B]/40`;

// How the MUI tables look on glass.
export const GRID_SX = {
  border: 0,
  fontFamily: "inherit",
  color: "#0F172A",
  "--DataGrid-containerBackground": "#EFF4F1",
  "--DataGrid-rowBorderColor": "rgba(15,23,42,0.06)",
  "& .MuiDataGrid-columnHeaders": { borderRadius: "14px", overflow: "hidden" },
  "& .MuiDataGrid-topContainer::after": { display: "none" },
  "& .MuiDataGrid-columnHeader": { color: "#475569" },
  "& .MuiDataGrid-columnHeaderTitle": {
    fontSize: 12,
    fontWeight: 700,
    letterSpacing: "0.02em",
  },
  "& .MuiDataGrid-columnSeparator": { display: "none" },
  "& .MuiDataGrid-row:hover": { backgroundColor: "rgba(227,246,235,0.55)" },
  "& .MuiDataGrid-cell": { fontSize: 14 },
  "& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within, & .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-columnHeader:focus-within":
    { outline: "none" },
  "& .MuiDataGrid-footerContainer": {
    borderTop: "1px solid rgba(15,23,42,0.06)",
  },
  "& .MuiTablePagination-root": { color: "#475569" },
  "& .MuiDataGrid-overlay": { backgroundColor: "transparent" },
};
