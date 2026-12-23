/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import {
  LuCamera,
  LuImage,
  LuImagePlus,
  LuRotateCcw,
  LuSend,
  LuX,
} from "react-icons/lu";
import { toast } from "react-toastify";
import EmptyState from "../../../../Components/Common/EmptyState";
import PageHead from "../../../../Components/Common/PageHead";
import PhotoViewer from "../../../../Components/Common/PhotoViewer";
import RowActions from "../../../../Components/Common/RowActions";
import { vercel } from "../../../../helpers/api";
import { dateTime, fromNow } from "../../../../helpers/format";
import { remove, send } from "../../../../helpers/send";
import { uploadImage } from "../../../../helpers/uploadImage";
import {
  BTN_DARK,
  BTN_GHOST,
  LABEL,
  PANEL,
  TEXTAREA,
  TAB_OFF,
  TAB_ON,
  plural,
} from "../../../../helpers/ui";
import { useData } from "../../../../hooks/useData";
import { useSession } from "../../../../hooks/useSession";
import { can } from "../../../../helpers/access";

// The saved names of the categories (the backend knows these), with the
// words and emoji people see.
const CATEGORIES = [
  ["Tours", "Tours", "🚌"],
  ["Partys", "Parties", "🎉"],
  ["Contest", "Contests", "🏆"],
  ["BU day", "BU day", "🎓"],
  ["Seminer", "Seminars", "🎤"],
  ["Exhibition", "Exhibitions", "🖼️"],
  ["Others", "Others", "✨"],
];
const SHOW = Object.fromEntries(
  CATEGORIES.map(([value, label, emoji]) => [value, { label, emoji }])
);
const showOf = (value) => SHOW[value] || { label: value, emoji: "📷" };
const srcOf = (item) => `${vercel}/images/${item.photoURL?.filename}`;
const sizeOf = (bytes) =>
  bytes > 1e6
    ? `${(bytes / 1e6).toFixed(1)} MB`
    : `${Math.ceil(bytes / 1e3)} KB`;

// The form for a new photo: a big drop box with the preview, a category and
// a few words about it.
const AddPhoto = ({ onAdded }) => {
  const [file, setFile] = useState(null);
  const [url, setUrl] = useState(null);
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [isOver, setIsOver] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const isSending = useRef(false); // blocks a second tap while saving
  const input = useRef(null);

  useEffect(() => {
    if (!file) {
      setUrl(null);
      return undefined;
    }
    const made = URL.createObjectURL(file);
    setUrl(made);
    return () => URL.revokeObjectURL(made);
  }, [file]);
  // No preview for a moment after the photo is removed.
  const preview = file ? url : null;

  const pick = (picked) => {
    if (!picked) return;
    if (!picked.type.startsWith("image/")) {
      toast.error("Please choose a photo");
      return;
    }
    setFile(picked);
  };
  const clear = () => {
    setFile(null);
    if (input.current) input.current.value = "";
  };
  const isReady = file && category && description.trim();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSending.current) return;
    if (!isReady) {
      toast.error("Please add a photo, a category and a description");
      return;
    }
    isSending.current = true;
    setIsSaving(true);
    const photoURL = await uploadImage(file);
    const isSaved =
      photoURL &&
      (await send("post", "/gallery", { category, description, photoURL }));
    isSending.current = false;
    setIsSaving(false);
    if (!isSaved) return;
    clear();
    setCategory("");
    setDescription("");
    onAdded();
  };

  return (
    <form
      onSubmit={handleSubmit}
      aria-labelledby="h-add-photo"
      className={`${PANEL} grid gap-5 p-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]`}
    >
      <div>
        <h3 id="h-add-photo" className="mb-3 text-sm font-bold text-[#0B1F14]">
          Add a photo
        </h3>
        <label
          htmlFor="cameraInput"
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
          className={`group relative flex h-[220px] cursor-pointer sm:h-[260px] items-center justify-center overflow-hidden rounded-[22px] border-2 border-dashed transition has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-[#00bf63]/25 ${
            preview
              ? "border-transparent bg-slate-900"
              : isOver
                ? "border-[#00bf63] bg-[#E3F6EB]"
                : "border-slate-300 bg-slate-50 hover:border-[#2E9E5B] hover:bg-[#F3FAF5]"
          }`}
        >
          {preview ? (
            <>
              <img
                src={preview}
                alt="The new photo"
                className="h-full w-full object-contain"
              />
              <span className="absolute left-3 top-3 rounded-full bg-[#00bf63] px-2.5 py-1 text-[11px] font-bold text-white shadow">
                NEW
              </span>
              <span className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-2xl bg-black/55 px-3 py-2 text-xs text-white backdrop-blur">
                <span className="min-w-0 truncate">
                  {file.name} · {sizeOf(file.size)}
                </span>
                <span className="flex shrink-0 items-center gap-1 font-semibold">
                  <LuRotateCcw size={13} aria-hidden="true" />
                  Change
                </span>
              </span>
            </>
          ) : (
            <span className="flex flex-col items-center gap-2 px-6 text-center">
              <span className="grid h-16 w-16 place-items-center rounded-2xl bg-[#E3F6EB] text-[#0F7A47] ring-8 ring-[#E3F6EB]/40 transition group-hover:scale-105">
                <LuImagePlus size={28} aria-hidden="true" />
              </span>
              <span className="mt-2 text-sm font-bold text-[#0B1F14]">
                {isOver ? "Drop it here" : "Drop a photo here"}
              </span>
              <span className="text-xs text-slate-500">
                or click to choose one · JPG, PNG or WEBP
              </span>
            </span>
          )}
          <input
            ref={input}
            id="cameraInput"
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => pick(e.target.files[0])}
          />
        </label>
        {preview && (
          <button
            type="button"
            onClick={clear}
            className={`${BTN_GHOST} mt-2 h-9`}
          >
            <LuX size={15} aria-hidden="true" />
            Remove photo
          </button>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <fieldset>
          <legend className={LABEL}>Category</legend>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(([value, label, emoji]) => (
              <label
                key={value}
                className="cursor-pointer select-none rounded-full bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 transition hover:ring-[#0B1F14]/30 has-[:checked]:bg-[#17603D] has-[:checked]:text-white has-[:checked]:ring-[#17603D] has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-[#00bf63]/30"
              >
                <input
                  type="radio"
                  name="category"
                  value={value}
                  checked={category === value}
                  onChange={() => setCategory(value)}
                  className="sr-only"
                />
                <span aria-hidden="true" className="me-1.5">
                  {emoji}
                </span>
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        <label>
          <span className={LABEL}>What is happening in the photo?</span>
          <textarea
            name="description"
            maxLength={300}
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="CSE study tour to Nilgiri, 2026"
            className={`${TEXTAREA} min-h-[96px]`}
          />
          <span className="mt-1 block text-right text-[11px] text-slate-400">
            {description.length} / 300
          </span>
        </label>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            {isReady
              ? "Ready. Students get a notification when you post it."
              : "Add a photo, a category and a few words."}
          </p>
          <button
            type="submit"
            disabled={isSaving}
            className={`${BTN_DARK} ${isReady ? "" : "opacity-60"}`}
          >
            <LuSend size={15} aria-hidden="true" />
            {isSaving ? "Posting..." : "Post photo"}
          </button>
        </div>
      </div>
    </form>
  );
};

const Gallery = () => {
  const session = useSession();
  const { _id, role } = session;
  const canAdd = can(session, "gallery", "edit");
  const { data, error, load } = useData("/gallery");
  const [category, setCategory] = useState("");
  const [viewing, setViewing] = useState(null); // place in the shown list

  const all = data || [];
  const shown = all.filter((item) => !category || item.category === category);
  const counts = all.reduce(
    (map, item) => ({ ...map, [item.category]: (map[item.category] || 0) + 1 }),
    {}
  );
  const used = CATEGORIES.filter(([value]) => counts[value]);
  const canDelete = (item) =>
    role === "admin" || (canAdd && item.createdBy === _id);

  const handleDelete = async (item) => {
    if (await remove("this photo", `/gallery/${item._id}`)) load();
  };

  return (
    <div className="space-y-5">
      <PageHead
        title="Gallery"
        note="Photos of tours, contests and campus days. They show in the student app's gallery."
        chips={[
          { label: plural(all.length, "photo"), Icon: LuImage },
          { label: plural(used.length, "category"), Icon: LuCamera },
        ]}
      />

      {canAdd && <AddPhoto onAdded={load} />}

      {all.length > 0 && (
        <div
          role="group"
          aria-label="Filter photos"
          className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
        >
          <button
            type="button"
            aria-pressed={!category}
            onClick={() => setCategory("")}
            className={!category ? TAB_ON : TAB_OFF}
          >
            All
            <span className="text-xs opacity-70">{all.length}</span>
          </button>
          {used.map(([value, label, emoji]) => (
            <button
              key={value}
              type="button"
              aria-pressed={category === value}
              onClick={() => setCategory(category === value ? "" : value)}
              className={category === value ? TAB_ON : TAB_OFF}
            >
              <span aria-hidden="true">{emoji}</span>
              {label}
              <span className="text-xs opacity-70">{counts[value]}</span>
            </button>
          ))}
        </div>
      )}

      {!shown.length ? (
        <div className={PANEL}>
          <EmptyState
            Icon={LuImage}
            title={error || (data ? "No photos added yet" : "Loading...")}
            note={
              data && canAdd
                ? "Add the first photo above. Drop it on the box or click it."
                : ""
            }
          />
        </div>
      ) : (
        <ul className="columns-1 gap-4 sm:columns-2 2xl:columns-3">
          {shown.map((item, index) => {
            const show = showOf(item.category);
            return (
              <li
                key={item._id}
                data-card
                className={`${PANEL} group mb-4 break-inside-avoid overflow-hidden p-0`}
              >
                <button
                  type="button"
                  onClick={() => setViewing(index)}
                  aria-label={`Open the photo: ${item.description || show.label}`}
                  className="relative block w-full overflow-hidden bg-slate-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#00bf63]/40"
                >
                  <img
                    src={srcOf(item)}
                    alt=""
                    loading="lazy"
                    className="block w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-[#0B1F14] shadow backdrop-blur">
                    <span aria-hidden="true" className="me-1">
                      {show.emoji}
                    </span>
                    {show.label}
                  </span>
                </button>
                <div className="flex items-start gap-3 p-4">
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-sm font-semibold text-slate-800">
                      {item.description}
                    </p>
                    <p
                      className="mt-1 text-xs text-slate-500"
                      title={dateTime(item.createdAt)}
                    >
                      Added {fromNow(item.createdAt)}
                    </p>
                  </div>
                  {canDelete(item) && (
                    <RowActions
                      className=""
                      onDelete={() => handleDelete(item)}
                    />
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {viewing !== null && shown[viewing] && (
        <PhotoViewer
          photos={shown.map((item) => ({
            src: srcOf(item),
            title: showOf(item.category).label,
            note: item.description,
          }))}
          index={viewing}
          onMove={setViewing}
          onClose={() => setViewing(null)}
        />
      )}
    </div>
  );
};

export default Gallery;
