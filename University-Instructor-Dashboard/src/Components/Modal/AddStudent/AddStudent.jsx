/* eslint-disable react/prop-types */
import { useRef, useState } from "react";
import { toast } from "react-toastify";
import {
  LuCheckCircle2,
  LuCopy,
  LuEye,
  LuEyeOff,
  LuRefreshCw,
  LuX,
} from "react-icons/lu";
import { publicRequest } from "../../../requestMethod";
import { getErrorMessage } from "../../../helpers/errorMessage";
import Dropdown from "../../Common/Dropdown";

const LETTERS = "abcdefghjkmnpqrstuvwxyz";
const DIGITS = "23456789";

// An easy to read password such as "kmrt4829".
const makePassword = () => {
  const random = new Uint32Array(8);
  crypto.getRandomValues(random);
  return [...random]
    .map((n, i) => (i < 4 ? LETTERS[n % LETTERS.length] : DIGITS[n % 8]))
    .join("");
};

const INPUT =
  "h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-[15px] text-slate-900 outline-none transition focus:border-[#00bf63] focus:ring-4 focus:ring-[#00bf63]/15";
const LABEL = "block text-sm font-medium text-slate-700";

const Field = ({ label, hint, children }) => (
  <label className={LABEL}>
    {label}
    <span className="mt-1.5 block">{children}</span>
    {hint && (
      <span className="mt-1 block text-xs font-normal text-slate-500">
        {hint}
      </span>
    )}
  </label>
);

// Makes a student account. The student then logs in to the app with the
// student ID and this password, and fills in the rest of the profile there.
const AddStudent = ({ faculties, takenIds, onAdded, onClose }) => {
  const onlyOne = faculties?.length === 1 ? faculties[0].facultyName : "";
  const blank = (keep = {}) => ({
    studentId: "",
    name: "",
    email: "",
    gender: "",
    department: keep.department ?? onlyOne,
    batch: keep.batch ?? "",
    semseter: keep.semseter ?? "1",
    password: makePassword(),
  });
  const [values, setValues] = useState(blank);
  const [showPassword, setShowPassword] = useState(true);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [added, setAdded] = useState(null);
  const isSending = useRef(false);

  const batches =
    faculties?.find((item) => item.facultyName === values.department)
      ?.batchlist || [];
  const set = (name) => (e) => {
    const value = e.target.value;
    setError("");
    setValues((old) => ({
      ...old,
      [name]: value,
      ...(name === "department" && { batch: "" }),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSending.current) return;
    const studentId = Number(values.studentId);
    if (takenIds?.has(studentId)) {
      setError(`Student ID ${studentId} is already used.`);
      return;
    }
    isSending.current = true;
    setIsSaving(true);
    try {
      await publicRequest.post("/users/register", {
        userData: {
          ...values,
          name: values.name.trim(),
          email: values.email.trim(),
          studentId,
          semseter: Number(values.semseter),
          credits: 0,
          cgpa: 0,
        },
      });
      setAdded({ name: values.name.trim(), studentId, ...values });
      onAdded();
    } catch (err) {
      setError(getErrorMessage(err));
    }
    isSending.current = false;
    setIsSaving(false);
  };

  const copyLogin = async () => {
    const text = `University Instructor app\nStudent ID: ${added.studentId}\nPassword: ${added.password}`;
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Login details copied");
    } catch {
      toast.error("Can't copy here. Please write them down.");
    }
  };

  const addAnother = () => {
    setValues(blank(added));
    setAdded(null);
  };

  return (
    <div className="modal modal-open" role="dialog" aria-labelledby="h-add">
      <div className="modal-box rounded-[28px] bg-white p-0 text-left shadow-[0_30px_80px_-30px_rgba(5,20,12,0.6)] ring-1 ring-slate-100 max-w-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
          <div>
            <h3 id="h-add" className="text-lg font-bold text-slate-900">
              {added ? "Student added" : "Add a student"}
            </h3>
            <p className="mt-0.5 text-sm text-slate-500">
              {added
                ? "Give these login details to the student."
                : "The student logs in to the app with the student ID and password."}
            </p>
          </div>
          <button
            type="button"
            title="Close"
            aria-label="Close"
            onClick={onClose}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-[#17603D] hover:text-white"
          >
            <LuX size={20} aria-hidden="true" />
          </button>
        </div>

        {added ? (
          <div className="space-y-5 px-6 py-6">
            <div className="flex items-center gap-3 rounded-xl bg-[#E7F8EF] px-4 py-3 text-[#0B5E37]">
              <LuCheckCircle2 size={22} aria-hidden="true" />
              <p className="text-sm font-semibold">
                {added.name}&apos;s account is ready.
              </p>
            </div>
            <dl className="grid gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium text-slate-500">
                  Student ID
                </dt>
                <dd className="mt-0.5 font-mono text-xl font-bold text-slate-900">
                  {added.studentId}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Password</dt>
                <dd className="mt-0.5 font-mono text-xl font-bold text-slate-900">
                  {added.password}
                </dd>
              </div>
            </dl>
            <ul className="list-disc space-y-1 ps-5 text-sm text-slate-600">
              <li>The password is shown only now. Copy it or write it down.</li>
              <li>
                In the app, the student adds a photo and the rest of the
                profile. It then shows here in the student&apos;s details.
              </li>
              <li>The student can change the password in the app.</li>
            </ul>
            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={copyLogin}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-[#0B1F14] ring-1 ring-slate-200 hover:ring-[#0B1F14]/20"
              >
                <LuCopy size={16} aria-hidden="true" />
                Copy login details
              </button>
              <button
                type="button"
                onClick={addAnother}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-[#0B1F14] ring-1 ring-slate-200 hover:ring-[#0B1F14]/20"
              >
                Add another
              </button>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#17603D] px-5 text-sm font-semibold text-white shadow-[0_10px_22px_-12px_rgba(23,96,61,0.9)] hover:bg-[#124D31] disabled:opacity-60"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 px-6 py-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Student ID">
                <input
                  className={INPUT}
                  name="studentId"
                  type="number"
                  min={1}
                  step={1}
                  inputMode="numeric"
                  value={values.studentId}
                  onChange={set("studentId")}
                  placeholder="e.g. 20231045"
                  required
                />
              </Field>
              <Field label="Full name">
                <input
                  className={INPUT}
                  name="name"
                  minLength={2}
                  maxLength={80}
                  value={values.name}
                  onChange={set("name")}
                  placeholder="As on the ID card"
                  required
                />
              </Field>
              <Field
                label="Email (optional)"
                hint="Leave it empty if the student has none. It can't be changed later."
              >
                <input
                  className={INPUT}
                  name="email"
                  type="email"
                  value={values.email}
                  onChange={set("email")}
                  placeholder="student@example.com"
                />
              </Field>
              <Field label="Gender">
                <Dropdown
                  className={INPUT}
                  name="gender"
                  value={values.gender}
                  onChange={set("gender")}
                >
                  <option value="">Not set (the student can add it)</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </Dropdown>
              </Field>
              <Field label="Department">
                <Dropdown
                  className={INPUT}
                  name="department"
                  value={values.department}
                  onChange={set("department")}
                  required
                >
                  <option value="" disabled>
                    Choose a department
                  </option>
                  {faculties?.map((item) => (
                    <option key={item._id} value={item.facultyName}>
                      {item.facultyName}
                    </option>
                  ))}
                </Dropdown>
              </Field>
              <Field label="Batch">
                <Dropdown
                  className={INPUT}
                  name="batch"
                  value={values.batch}
                  onChange={set("batch")}
                  disabled={!values.department}
                  required
                >
                  <option value="" disabled>
                    {values.department
                      ? "Choose a batch"
                      : "Choose a department first"}
                  </option>
                  {batches.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </Dropdown>
              </Field>
              <Field label="Semester">
                <Dropdown
                  className={INPUT}
                  name="semseter"
                  value={values.semseter}
                  onChange={set("semseter")}
                  required
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      Semester {n}
                    </option>
                  ))}
                </Dropdown>
              </Field>
              <Field label="Password" hint="At least 6 letters or numbers.">
                <span className="relative block">
                  <input
                    className={`${INPUT} pe-20 font-mono`}
                    name="password"
                    type={showPassword ? "text" : "password"}
                    minLength={6}
                    maxLength={72}
                    autoComplete="new-password"
                    value={values.password}
                    onChange={set("password")}
                    required
                  />
                  <span className="absolute inset-y-0 right-1 flex items-center gap-0.5">
                    <button
                      type="button"
                      title="Make a new password"
                      aria-label="Make a new password"
                      onClick={() =>
                        setValues((old) => ({
                          ...old,
                          password: makePassword(),
                        }))
                      }
                      className="grid h-9 w-9 place-items-center rounded-md text-slate-500 hover:bg-slate-100"
                    >
                      <LuRefreshCw size={16} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      title={showPassword ? "Hide password" : "Show password"}
                      aria-label="Show password"
                      aria-pressed={showPassword}
                      onClick={() => setShowPassword((v) => !v)}
                      className="grid h-9 w-9 place-items-center rounded-md text-slate-500 hover:bg-slate-100"
                    >
                      {showPassword ? (
                        <LuEyeOff size={16} aria-hidden="true" />
                      ) : (
                        <LuEye size={16} aria-hidden="true" />
                      )}
                    </button>
                  </span>
                </span>
              </Field>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-[#0B1F14] ring-1 ring-slate-200 hover:ring-[#0B1F14]/20"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#17603D] px-5 text-sm font-semibold text-white shadow-[0_10px_22px_-12px_rgba(23,96,61,0.9)] hover:bg-[#124D31] disabled:opacity-60"
              >
                {isSaving ? "Adding..." : "Add student"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default AddStudent;
