/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import { LuImagePlus, LuRotateCcw, LuUpload } from "react-icons/lu";
import { vercel } from "../../helpers/api";

const sizeOf = (bytes) =>
  bytes > 1e6
    ? `${(bytes / 1e6).toFixed(1)} MB`
    : `${Math.ceil(bytes / 1e3)} KB`;

// A photo box with a preview. It shows the saved photo, or the new one
// before it is saved. Click it, or drop a picture on it. "Undo" brings the
// saved photo back. value: a File, a saved photo { filename } or nothing.
const PhotoPicker = ({ name, id, value, onChange, round = false }) => {
  const saved = useRef(value instanceof File ? null : value);
  const [preview, setPreview] = useState(null);
  const [isOver, setIsOver] = useState(false);

  useEffect(() => {
    if (!(value instanceof File)) {
      setPreview(null);
      return undefined;
    }
    const url = URL.createObjectURL(value);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [value]);

  const savedSrc = saved.current?.filename
    ? `${vercel}/images/${saved.current.filename}`
    : null;
  const src = preview || savedSrc;
  const pick = (file) => {
    if (file && file.type.startsWith("image/")) onChange(file);
  };

  return (
    <div className="flex items-center gap-3">
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setIsOver(true);
        }}
        onDragLeave={() => setIsOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsOver(false);
          pick(e.dataTransfer.files[0]);
        }}
        className={`group flex min-w-0 flex-1 cursor-pointer items-center gap-4 rounded-2xl border border-dashed p-3 transition has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-[#00bf63]/25 ${
          isOver
            ? "border-[#00bf63] bg-[#E3F6EB]"
            : "border-slate-300 bg-slate-50 hover:border-[#2E9E5B] hover:bg-[#F3FAF5]"
        }`}
      >
        <span
          className={`relative grid h-20 w-20 shrink-0 place-items-center overflow-hidden bg-[#E3F6EB] text-[#0F7A47] ring-4 ring-white shadow-[0_10px_22px_-14px_rgba(16,40,28,0.6)] ${
            round ? "rounded-full" : "rounded-2xl"
          }`}
        >
          {src ? (
            <img src={src} alt="" className="h-full w-full object-cover" />
          ) : (
            <LuImagePlus size={26} aria-hidden="true" />
          )}
          {src && (
            <span className="absolute inset-0 grid place-items-center bg-[#0B1F14]/50 text-white opacity-0 transition group-hover:opacity-100">
              <LuUpload size={20} aria-hidden="true" />
            </span>
          )}
          {preview && (
            <span className="absolute bottom-1 left-1/2 -translate-x-1/2 rounded-full bg-[#9BE15D] px-2 text-[10px] font-bold text-[#0B1F14]">
              NEW
            </span>
          )}
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-[#0B1F14]">
            {preview
              ? "New photo, saved when you press Save"
              : src
                ? "Change the photo"
                : "Add a photo"}
          </span>
          <span className="block truncate text-xs text-slate-500">
            {value instanceof File
              ? `${value.name} · ${sizeOf(value.size)}`
              : "Click, or drop a picture here"}
          </span>
        </span>
        <input
          id={id}
          type="file"
          accept="image/*"
          name={name}
          className="sr-only"
          onChange={(e) => pick(e.target.files[0])}
        />
      </label>
      {preview && (
        <button
          type="button"
          onClick={() => onChange(saved.current)}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-slate-600 ring-1 ring-slate-200 transition hover:bg-slate-50 hover:text-[#0B1F14]"
        >
          <LuRotateCcw size={14} aria-hidden="true" />
          Undo
        </button>
      )}
    </div>
  );
};

export default PhotoPicker;
