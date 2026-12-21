/* eslint-disable react/prop-types */
import { useRef, useState } from "react";
import Checks from "../../Common/Checks";
import { uploadImage } from "../../../helpers/uploadImage";

const INPUT =
  "focus:outline-none border-b-[1px] mb-2 w-full border-gray-400 focus-visible:no-underline bg-transparent";

const read = (value, values) =>
  typeof value === "function" ? value(values) : value;

const Books = ({ value = [], onChange }) => {
  const set = (index, name, text) =>
    onChange(
      value.map((book, i) => (i === index ? { ...book, [name]: text } : book))
    );
  return (
    <div>
      {value.map((book, index) => (
        <div key={index} className="flex items-center gap-3">
          <input
            className={INPUT}
            placeholder="Book Name"
            required
            value={book.title || ""}
            onChange={(e) => set(index, "title", e.target.value)}
          />
          <input
            className={INPUT}
            placeholder="Author Name"
            value={book.author || ""}
            onChange={(e) => set(index, "author", e.target.value)}
          />
          <button
            type="button"
            title="Remove book"
            className="text-[#d33]"
            onClick={() => onChange(value.filter((_, i) => i !== index))}
          >
            ✕
          </button>
        </div>
      ))}
      <button
        type="button"
        className="text-[#00bf63] text-sm font-semibold"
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
      <input
        className="block my-2 text-sm"
        type="file"
        accept="image/*"
        name={name}
        onChange={(e) => set(name, e.target.files[0])}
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
      <select {...common}>
        <option value="" disabled={common.required}>
          {placeholder || "Select"}
        </option>
        {value && !names.includes(value) && <option>{value}</option>}
        {options.map((option) => (
          <option key={option.value ?? option} value={option.value ?? option}>
            {option.label ?? option}
          </option>
        ))}
      </select>
    );
  }
  if (type === "textarea") {
    return (
      <textarea {...common} {...limits} rows={4} placeholder={placeholder} />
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
const EditModal = ({ title, fields, values: start, onSave, onClose }) => {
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
    <div className="modal modal-open" role="dialog" aria-label={title}>
      <div className="modal-box max-w-2xl text-left whitespace-normal">
        <button
          type="button"
          title="Close"
          onClick={onClose}
          className="bg-[#00bf63] hover:text-black text-white rounded-full text-sm w-5 absolute right-2 top-2"
        >
          ✕
        </button>
        <h3 className="font-bold text-lg mb-4">{title}</h3>
        <form onSubmit={handleSubmit}>
          {shown.map((field) => (
            <div key={field.name} className="mb-2">
              <p className="text-[#00bf63] text-sm">{field.label}</p>
              <Field field={field} values={values} set={set} />
            </div>
          ))}
          <button
            type="submit"
            disabled={isSaving}
            className="bg-[#00bf63] disabled:bg-gray-400 mt-2 text-white font-semibold px-5 py-1 rounded shadow-lg"
          >
            {isSaving ? "Saving..." : "SAVE"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditModal;
