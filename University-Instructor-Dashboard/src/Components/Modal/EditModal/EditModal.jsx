/* eslint-disable react/prop-types */
import { useRef, useState } from "react";
import { LuX } from "react-icons/lu";
import Checks from "../../Common/Checks";
import PhotoPicker from "../../Common/PhotoPicker";
import { uploadImage } from "../../../helpers/uploadImage";
import {
  BTN_DARK,
  BTN_GHOST,
  INPUT,
  LABEL,
  TEXTAREA,
} from "../../../helpers/ui";
import Dropdown from "../../Common/Dropdown";

const read = (value, values) =>
  typeof value === "function" ? value(values) : value;

const Books = ({ value = [], onChange }) => {
  const set = (index, name, text) =>
    onChange(
      value.map((book, i) => (i === index ? { ...book, [name]: text } : book))
    );
  return (
    <div className="space-y-2">
      {value.map((book, index) => (
        <div key={index} className="flex items-center gap-2">
          <input
            className={INPUT}
            placeholder="Book Name"
            aria-label={`Book ${index + 1} name`}
            required
            value={book.title || ""}
            onChange={(e) => set(index, "title", e.target.value)}
          />
          <input
            className={INPUT}
            placeholder="Author Name"
            aria-label={`Book ${index + 1} author`}
            value={book.author || ""}
            onChange={(e) => set(index, "author", e.target.value)}
          />
          <button
            type="button"
            title="Remove book"
            aria-label="Remove book"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-slate-500 ring-1 ring-slate-200 hover:bg-red-50 hover:text-red-700 hover:ring-red-200"
            onClick={() => onChange(value.filter((_, i) => i !== index))}
          >
            <LuX size={16} aria-hidden="true" />
          </button>
        </div>
      ))}
      <button
        type="button"
        className="inline-flex items-center rounded-full px-1 text-sm font-semibold text-[#0F7A47] hover:underline"
        onClick={() => onChange([...value, { title: "", author: "" }])}
      >
        + Add a book
      </button>
    </div>
  );
};

const Field = ({ field, values, set }) => {
  const { name, type = "text", placeholder } = field;
  const value = values[name];
  const options = read(field.options, values) || [];
  const limits = {
    min: field.min,
    max: field.max,
    step: type === "number" ? field.step || "any" : undefined,
    maxLength: field.maxLength,
    minLength: field.minLength,
  };
  // A field of one page only, such as the classes of a routine.
  if (field.render) {
    return field.render({ value, values, onChange: (v) => set(name, v) });
  }
  if (type === "checks") {
    return (
      <Checks options={options} value={value} onChange={(v) => set(name, v)} />
    );
  }
  if (type === "books") {
    return <Books value={value} onChange={(v) => set(name, v)} />;
  }
  if (type === "photo") {
    return (
      <PhotoPicker
        name={name}
        value={value}
        round={field.round}
        onChange={(file) => set(name, file)}
      />
    );
  }
  const common = {
    className: INPUT,
    name,
    required: field.required !== false,
    value: value ?? "",
    onChange: (e) => set(name, e.target.value),
  };
  if (type === "select") {
    const names = options.map((option) => option.value ?? option);
    return (
      <Dropdown {...common}>
        <option value="" disabled={common.required}>
          {placeholder || "Select"}
        </option>
        {value && !names.includes(value) && <option>{value}</option>}
        {options.map((option) => (
          <option key={option.value ?? option} value={option.value ?? option}>
            {option.label ?? option}
          </option>
        ))}
      </Dropdown>
    );
  }
  if (type === "textarea") {
    return (
      <textarea
        {...common}
        {...limits}
        className={TEXTAREA}
        rows={4}
        placeholder={placeholder}
      />
    );
  }
  return (
    <input
      {...common}
      {...limits}
      type={type}
      placeholder={placeholder}
      autoComplete={type === "password" ? "new-password" : "off"}
    />
  );
};

// One form for adding and editing. The parent shows it only while it is open.
// fields: [{ name, label, type, options, required, showIf, resets, render }]
// onSave gets the values and returns true when they were saved.
const EditModal = ({
  title,
  fields,
  values: start,
  onSave,
  onClose,
  wide = false,
}) => {
  const [values, setValues] = useState(start || {});
  const [isSaving, setIsSaving] = useState(false);
  const isSending = useRef(false); // blocks a second tap while saving
  const shown = fields.filter((field) => !field.showIf || field.showIf(values));

  const set = (name, value) => {
    const field = fields.find((item) => item.name === name);
    const empty = field.resets?.reduce(
      (all, other) => ({ ...all, [other]: undefined }),
      {}
    );
    setValues((old) => ({ ...old, ...empty, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSending.current) return;
    isSending.current = true;
    setIsSaving(true);
    const data = {};
    let isReady = true;
    for (const { name, type } of shown) {
      if (type !== "photo") data[name] = values[name];
      else if (values[name] instanceof File) {
        data[name] = await uploadImage(values[name]);
        if (!data[name]) isReady = false; // the reason is already shown
      }
    }
    const isSaved = isReady && (await onSave(data));
    isSending.current = false;
    if (isSaved) onClose();
    else setIsSaving(false);
  };

  return (
    <div
      className="modal modal-open bg-[#0B1F14]/40"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`modal-box max-h-[90vh] ${wide ? "max-w-3xl" : "max-w-2xl"} whitespace-normal rounded-[28px] bg-white p-0 text-left shadow-[0_30px_80px_-30px_rgba(5,20,12,0.6)] ring-1 ring-slate-100`}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-100 bg-white px-6 py-4">
          <h3 className="text-lg font-bold tracking-tight text-[#0B1F14]">
            {title}
          </h3>
          <button
            type="button"
            title="Close"
            aria-label="Close"
            onClick={onClose}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-[#17603D] hover:text-white"
          >
            <LuX size={18} aria-hidden="true" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 pb-6 pt-5">
          <div className="grid gap-4 sm:grid-cols-2">
            {shown.map((field) => {
              const isWide =
                ["checks", "books", "textarea", "photo"].includes(field.type) ||
                field.render ||
                field.wide;
              const isGroup =
                ["checks", "books", "photo"].includes(field.type) ||
                field.render;
              const Wrap = isGroup ? "div" : "label";
              return (
                <Wrap
                  key={field.name}
                  className={`block ${isWide ? "sm:col-span-2" : ""}`}
                >
                  <span className={LABEL}>{field.label}</span>
                  <Field field={field} values={values} set={set} />
                </Wrap>
              );
            })}
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
            <button type="button" onClick={onClose} className={BTN_GHOST}>
              Cancel
            </button>
            <button type="submit" disabled={isSaving} className={BTN_DARK}>
              {isSaving ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditModal;
