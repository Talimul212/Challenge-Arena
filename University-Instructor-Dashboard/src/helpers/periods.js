// Counting things (students, teachers) by when they were added: this week
// against last week, this month against last month, this year against last.

const DAY = 24 * 60 * 60 * 1000;
const SHORT_DAYS = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];

const startOfDay = (date) => {
  const time = new Date(date);
  time.setHours(0, 0, 0, 0);
  return time;
};
const daysBetween = (from, to) =>
  Math.round((startOfDay(to) - startOfDay(from)) / DAY);

// The week starts on Saturday, like the class routine.
export const weekStart = (date = new Date()) => {
  const time = startOfDay(date);
  time.setDate(time.getDate() - ((time.getDay() + 1) % 7));
  return time;
};

export const RANGES = {
  week: { label: "Week", now: "This week", before: "Last week" },
  month: { label: "Month", now: "This month", before: "Last month" },
  year: { label: "Year", now: "This year", before: "Last year" },
};

// Where this period starts and ends, and where the one before starts.
export const periodOf = (range, now = new Date()) => {
  const y = now.getFullYear();
  const m = now.getMonth();
  if (range === "week") {
    const start = weekStart(now);
    const prev = new Date(start);
    prev.setDate(prev.getDate() - 7);
    const end = new Date(start);
    end.setDate(end.getDate() + 7);
    return { start, prev, end };
  }
  if (range === "month") {
    return {
      start: new Date(y, m, 1),
      prev: new Date(y, m - 1, 1),
      end: new Date(y, m + 1, 1),
    };
  }
  return {
    start: new Date(y, 0, 1),
    prev: new Date(y - 1, 0, 1),
    end: new Date(y + 1, 0, 1),
  };
};

const dateOf = (item) => {
  const time = item?.createdAt ? new Date(item.createdAt) : null;
  return time && !isNaN(time) ? time : null;
};

// How many were added in this period and in the one before.
export const totalsOf = (items = [], range, now = new Date()) => {
  const { start, prev, end } = periodOf(range, now);
  let current = 0;
  let before = 0;
  items.forEach((item) => {
    const time = dateOf(item);
    if (!time) return;
    if (time >= start && time < end) current += 1;
    else if (time >= prev && time < start) before += 1;
  });
  return { now: current, before };
};

// One row for each day (week, month) or month (year), with the count of this
// period ("now") and of the one before ("before"). Days still to come have
// no "now" value, so the line stops at today.
export const compare = (items = [], range, now = new Date()) => {
  const { start, prev } = periodOf(range, now);
  const slotOf = (time, from) =>
    range === "year"
      ? (time.getFullYear() - from.getFullYear()) * 12 +
        time.getMonth() -
        from.getMonth()
      : daysBetween(from, time);

  let size = 12;
  let labelOf = (i) =>
    new Date(2000, i, 1).toLocaleDateString("en-US", { month: "short" });
  let fullOf = (i) =>
    new Date(2000, i, 1).toLocaleDateString("en-US", { month: "long" });
  let beforeSize = 12;
  if (range === "week") {
    size = 7;
    beforeSize = 7;
    labelOf = (i) => SHORT_DAYS[i];
    fullOf = (i) =>
      new Date(start.getTime() + i * DAY).toLocaleDateString("en-US", {
        weekday: "long",
      });
  } else if (range === "month") {
    const thisDays = new Date(
      start.getFullYear(),
      start.getMonth() + 1,
      0
    ).getDate();
    beforeSize = new Date(prev.getFullYear(), prev.getMonth() + 1, 0).getDate();
    size = Math.max(thisDays, beforeSize);
    labelOf = (i) => String(i + 1);
    fullOf = (i) => `Day ${i + 1}`;
  }

  const rows = Array.from({ length: size }, (_, i) => ({
    label: labelOf(i),
    full: fullOf(i),
    now: 0,
    before: i < beforeSize ? 0 : null,
  }));
  const { end } = periodOf(range, now);
  items.forEach((item) => {
    const time = dateOf(item);
    if (!time) return;
    if (time >= start && time < end) {
      const slot = slotOf(time, start);
      if (rows[slot]) rows[slot].now += 1;
    } else if (time >= prev && time < start) {
      const slot = slotOf(time, prev);
      if (rows[slot] && rows[slot].before !== null) rows[slot].before += 1;
    }
  });
  const here = slotOf(now, start);
  rows.forEach((row, i) => {
    if (i > here) row.now = null;
  });
  return rows;
};

// The running total at the end of each of the last months.
export const growthOf = (items = [], months = 12, now = new Date()) =>
  Array.from({ length: months }, (_, n) => {
    const i = months - 1 - n;
    const first = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
    return {
      label: first.toLocaleDateString("en-US", { month: "short" }),
      full: first.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      }),
      count: items.filter((item) => {
        const time = dateOf(item);
        return !time || time < end;
      }).length,
    };
  });
