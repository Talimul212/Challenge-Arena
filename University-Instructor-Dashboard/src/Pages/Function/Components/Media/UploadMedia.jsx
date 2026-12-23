/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import {
  LuAlertCircle,
  LuCheck,
  LuFilm,
  LuImage,
  LuLoader2,
  LuUploadCloud,
  LuX,
} from "react-icons/lu";
import { BTN_DARK, BTN_GHOST, INPUT, LABEL } from "../../../../helpers/ui";
import {
  PHOTO_TYPES,
  VIDEO_TYPES,
  providerOf,
  sizeOf,
  uploadPhoto,
  uploadVideo,
} from "./mediaHelpers";

const MAX_FILES = 20;
const MB = 1024 * 1024;
let lastId = 0;

// Why videos can't be sent now, or null when they can.
const videoBlock = (report) => {
  const cloud = report?.places?.find((place) => place.key === "cloudinary");
  if (!cloud?.isReady)
    return "Videos need Cloudinary, and it is not connected.";
  if (cloud.usage && cloud.usage.usedPercent >= report.switchAt) {
    return "Cloudinary is nearly full, so no new videos for now.";
  }
  return null;
};

const FileRow = ({ entry, onRemove, isLocked }) => {
  const [preview, setPreview] = useState(null);
  useEffect(() => {
    if (entry.kind !== "image") return undefined;
    const made = URL.createObjectURL(entry.file);
    setPreview(made);
    return () => URL.revokeObjectURL(made);
  }, [entry.file, entry.kind]);
  const Icon = entry.kind === "video" ? LuFilm : LuImage;

  return (
    <li
      data-file={entry.status}
      className="flex items-center gap-3 rounded-2xl bg-white px-3 py-2.5 ring-1 ring-slate-200/80"
    >
      <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#F3F6F4] text-[#17603D]">
        {preview ? (
          <img src={preview} alt="" className="h-full w-full object-cover" />
        ) : (
          <Icon size={20} aria-hidden="true" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-[#0B1F14]">
          {entry.file.name}
        </p>
        <p
          className={`truncate text-xs ${
            entry.status === "failed"
              ? "text-red-700"
              : entry.status === "done"
                ? "text-[#0F6B40]"
                : "text-slate-500"
          }`}
        >
          {entry.note ||
            `${entry.kind === "video" ? "Video" : "Photo"} · ${sizeOf(entry.file.size)}`}
        </p>
        {entry.status === "sending" && (
          <div
            role="progressbar"
            aria-label={`Sending ${entry.file.name}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={entry.progress}
            className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100"
          >
            <div
              className="h-full rounded-full bg-[#2E9E5B] transition-[width] duration-300"
              style={{ width: `${Math.max(entry.progress, 4)}%` }}
            />
          </div>
        )}
      </div>
      <span className="shrink-0">
        {entry.status === "sending" && (
          <LuLoader2
            size={18}
            aria-label="Sending"
            className="animate-spin text-[#2E9E5B]"
          />
        )}
        {entry.status === "done" && (
          <span className="grid h-7 w-7 place-items-center rounded-full bg-[#E3F6EB] text-[#0F7A47]">
            <LuCheck size={15} aria-label="Saved" />
          </span>
        )}
        {entry.status === "failed" && (
          <LuAlertCircle
            size={18}
            aria-label="Failed"
            className="text-red-600"
          />
        )}
        {entry.status === "waiting" && !isLocked && (
          <button
            type="button"
            aria-label={`Remove ${entry.file.name}`}
            onClick={() => onRemove(entry.id)}
            className="grid h-8 w-8 place-items-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <LuX size={15} aria-hidden="true" />
          </button>
        )}
      </span>
    </li>
  );
};

// Photos and videos for the media library. Photos go to the first storage
// place with room; videos go straight to Cloudinary.
const UploadMedia = ({ report, onClose, onDone }) => {
  const [entries, setEntries] = useState([]);
  const [tagText, setTagText] = useState("");
  const [isOver, setIsOver] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const input = useRef(null);
  const blocked = videoBlock(report);
  const cloud = report?.places?.find((place) => place.key === "cloudinary");
  const videoMax = cloud?.usage?.videoMax || 100 * MB;
  const next = report ? providerOf(report.next).name : "";
  const waiting = entries.filter((entry) => entry.status === "waiting");
  const isFinished = entries.length > 0 && !waiting.length && !isSending;

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && !isSending) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isSending, onClose]);

  const change = (id, values) =>
    setEntries((old) =>
      old.map((entry) => (entry.id === id ? { ...entry, ...values } : entry))
    );

  const pick = (list) => {
    const files = [...(list || [])];
    if (!files.length) return;
    const room = MAX_FILES - entries.length;
    const added = files.map((file, index) => {
      const kind = VIDEO_TYPES.includes(file.type)
        ? "video"
        : PHOTO_TYPES.includes(file.type) || file.type.startsWith("image/")
          ? "image"
          : null;
      const problem =
        index >= room
          ? `Up to ${MAX_FILES} files at once`
          : !kind
            ? "Not a photo or a video we can keep (mp4, webm, mov, jpg, png, webp)"
            : kind === "video" && blocked
              ? blocked
              : kind === "video" && file.size > videoMax
                ? `A video can be up to ${Math.round(videoMax / MB)} MB`
                : null;
      lastId += 1;
      return {
        id: lastId,
        file,
        kind: kind || "image",
        status: problem ? "failed" : "waiting",
        note: problem,
        progress: 0,
      };
    });
    setEntries((old) => [...old, ...added]);
    if (input.current) input.current.value = "";
  };

  const start = async (e) => {
    e.preventDefault();
    if (!waiting.length || isSending) return;
    const tags = tagText
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
    setIsSending(true);
    let saved = 0;
    for (const entry of waiting) {
      change(entry.id, { status: "sending", progress: 0, note: "Sending..." });
      try {
        const answer =
          entry.kind === "video"
            ? await uploadVideo(entry.file, tags, (progress) =>
                change(entry.id, { progress, note: `Sending... ${progress}%` })
              )
            : await uploadPhoto(entry.file, tags);
        saved += 1;
        change(entry.id, {
          status: "done",
          progress: 100,
          note: answer.message,
        });
      } catch (err) {
        change(entry.id, { status: "failed", note: err.message });
      }
    }
    setIsSending(false);
    if (saved) onDone();
  };

  return (
    <div
      className="modal modal-open bg-[#0B1F14]/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="h-upload"
    >
      <form
        onSubmit={start}
        className="modal-box max-h-[92vh] max-w-2xl whitespace-normal rounded-[28px] bg-white p-0 text-left shadow-[0_30px_80px_-30px_rgba(5,20,12,0.6)] ring-1 ring-slate-100"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-100 bg-white px-6 py-4">
          <div className="min-w-0">
            <h3
              id="h-upload"
              className="text-lg font-bold tracking-tight text-[#0B1F14]"
            >
              Upload photos and videos
            </h3>
            <p className="text-xs text-slate-500">
              {!blocked && report?.next === "cloudinary"
                ? "Photos and videos go to Cloudinary now."
                : `${next ? `New photos go to ${next}. ` : ""}${blocked || "Videos go to Cloudinary."}`}
            </p>
          </div>
          <button
            type="button"
            title="Close"
            aria-label="Close"
            onClick={onClose}
            disabled={isSending}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-[#17603D] hover:text-white disabled:opacity-40"
          >
            <LuX size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 px-6 py-5">
          <label
            htmlFor="mediaInput"
            onDragOver={(e) => {
              e.preventDefault();
              setIsOver(true);
            }}
            onDragLeave={() => setIsOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsOver(false);
              if (!isSending) pick(e.dataTransfer.files);
            }}
            className={`group flex cursor-pointer flex-col items-center gap-2 rounded-[22px] border-2 border-dashed px-6 py-8 text-center transition has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-[#00bf63]/25 ${
              isOver
                ? "border-[#00bf63] bg-[#E3F6EB]"
                : "border-slate-300 bg-slate-50 hover:border-[#2E9E5B] hover:bg-[#F3FAF5]"
            }`}
          >
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#E3F6EB] text-[#0F7A47] ring-8 ring-[#E3F6EB]/40 transition group-hover:scale-105">
              <LuUploadCloud size={26} aria-hidden="true" />
            </span>
            <span className="mt-1 text-sm font-bold text-[#0B1F14]">
              {isOver ? "Drop them here" : "Drop photos or videos here"}
            </span>
            <span className="text-xs text-slate-500">
              {`or click to choose · JPG, PNG, WEBP · MP4, WEBM, MOV up to ${Math.round(videoMax / MB)} MB`}
            </span>
            <input
              ref={input}
              id="mediaInput"
              type="file"
              multiple
              disabled={isSending}
              accept={[...PHOTO_TYPES, ...VIDEO_TYPES].join(",")}
              className="sr-only"
              onChange={(e) => pick(e.target.files)}
            />
          </label>

          {entries.length > 0 && (
            <ul className="max-h-[38vh] space-y-2 overflow-y-auto pe-1">
              {entries.map((entry) => (
                <FileRow
                  key={entry.id}
                  entry={entry}
                  isLocked={isSending}
                  onRemove={(id) =>
                    setEntries((old) => old.filter((item) => item.id !== id))
                  }
                />
              ))}
            </ul>
          )}

          <label className="block">
            <span className={LABEL}>Tags for these files</span>
            <input
              name="tags"
              value={tagText}
              onChange={(e) => setTagText(e.target.value)}
              disabled={isSending}
              placeholder="sports day, campus, 2026"
              className={INPUT}
            />
            <span className="mt-1 block text-[11px] text-slate-400">
              Separate tags with commas. You can change them later.
            </span>
          </label>
        </div>

        <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-white px-6 py-4">
          <p className="text-xs text-slate-500">
            {isSending
              ? "Please keep this window open."
              : isFinished
                ? "All done. Saved files are in the list now."
                : waiting.length
                  ? `${waiting.length} ready to send`
                  : "Choose files to begin."}
          </p>
          <div className="flex gap-2">
            {isFinished ? (
              <button type="button" onClick={onClose} className={BTN_DARK}>
                Done
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSending}
                  className={BTN_GHOST}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!waiting.length || isSending}
                  className={BTN_DARK}
                >
                  <LuUploadCloud size={15} aria-hidden="true" />
                  {isSending
                    ? "Sending..."
                    : waiting.length > 1
                      ? `Upload ${waiting.length} files`
                      : "Upload"}
                </button>
              </>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};

export default UploadMedia;
