// Dashboard passwords: at least 8 characters with letters and numbers.
// The server checks the same rule.
export const MIN_PASSWORD = 8;
export const isStrongEnough = (text = "") =>
  text.length >= MIN_PASSWORD && /[a-z]/i.test(text) && /\d/.test(text);

// How strong a password is: a word and a bar, never the color alone.
export const STRENGTH = [
  { word: "Too short", bar: "bg-red-500", text: "text-red-700" },
  { word: "Weak", bar: "bg-red-500", text: "text-red-700" },
  { word: "Okay", bar: "bg-amber-500", text: "text-amber-700" },
  { word: "Good", bar: "bg-[#2E9E5B]", text: "text-[#17603D]" },
  { word: "Strong", bar: "bg-[#17603D]", text: "text-[#17603D]" },
];

export const strengthOf = (text = "") => {
  if (text.length < MIN_PASSWORD) return 0;
  let score = 1;
  if (text.length >= 10) score += 1;
  if (/\d/.test(text) && /[a-zA-Z]/.test(text)) score += 1;
  if (/[a-z]/.test(text) && /[A-Z]/.test(text)) score += 0.5;
  if (/[^a-zA-Z0-9]/.test(text)) score += 0.5;
  return Math.min(4, Math.floor(score));
};

// Letters and numbers that are easy to read aloud: no 0/O, 1/l/I.
const LOWER = "abcdefghijkmnpqrstuvwxyz";
const UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const DIGITS = "23456789";
const ALL = LOWER + UPPER + DIGITS;

const pick = (chars) => {
  const [n] = crypto.getRandomValues(new Uint32Array(1));
  return chars[n % chars.length];
};

// A strong password in three easy groups, like "Kp7m-Qx4t-Wz9r".
export const makePassword = () => {
  const groups = [UPPER, DIGITS, LOWER].map(
    (first) => pick(first) + pick(ALL) + pick(DIGITS) + pick(ALL)
  );
  return groups.join("-");
};
