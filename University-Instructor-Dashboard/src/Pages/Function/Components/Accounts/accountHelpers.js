// Shared by the account pieces: role names, level names and defaults.
export const ROLE_NAMES = {
  admin: "Admin",
  staff: "Staff",
  teacher: "Teacher",
};

const LEVEL_NAMES = { none: "No access", view: "Can see", edit: "Can change" };
export const levelName = (area, level) =>
  area.names?.[level] || LEVEL_NAMES[level];

// Every area with the level the role starts with.
export const defaultsOf = (catalog, role) =>
  Object.fromEntries(
    (catalog?.areas || []).map((area) => [
      area.key,
      role === "admin"
        ? area.levels[area.levels.length - 1]
        : catalog.defaults?.[role]?.[area.key] || "none",
    ])
  );

// "15 minutes", "1 hour", "6 hours".
export const lockText = (minutes) =>
  minutes < 60
    ? `${minutes} minutes`
    : `${minutes / 60} ${minutes === 60 ? "hour" : "hours"}`;
