/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  LuChevronLeft,
  LuChevronRight,
  LuCopy,
  LuExternalLink,
  LuLink2,
  LuTag,
  LuTrash2,
  LuX,
} from "react-icons/lu";
import { toast } from "react-toastify";
import { dateTime } from "../../../../helpers/format";
import { remove, send } from "../../../../helpers/send";
import { BTN_DARK, BTN_GHOST, BTN_LIGHT, CHIP } from "../../../../helpers/ui";
import {
  durationOf,
  linkOf,
  nameOf,
  placeOf,
  providerOf,
  sizeOf,
  srcOf,
} from "./mediaHelpers";

const ROUND =
  "grid h-10 w-10 place-items-center rounded-full bg-white/15 text-white ring-1 ring-white/25 backdrop-blur transition hover:bg-white/30 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40";
const ROLE_NAMES = {
  admin: "Admin",
  staff: "Staff",
  teacher: "Teacher",
  student: "Student",
};
const cleanTag = (text) =>
  text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{N}_-]/gu, "");

// The tags of a file: type a word and press Enter, or a comma.
const TagEditor = ({ item, onSaved }) => {
  const [tags, setTags] = useState(item.tags);
  const [text, setText] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const isChanged = tags.join() !== item.tags.join() || cleanTag(text);

  const add = (value) => {
    const tag = cleanTag(value);
    if (!tag) return;
    if (tag.length > 30) {
      toast.error("A tag can have up to 30 letters");
      return;
    }
    if (tags.length >= 12 && !tags.includes(tag)) {
      toast.error("Up to 12 tags");
      return;
    }
    setTags((old) => (old.includes(tag) ? old : [...old, tag]));
    setText("");
  };
  const save = async (e) => {
    e.preventDefault();
    const tag = cleanTag(text);
    const list = tag && !tags.includes(tag) ? [...tags, tag] : tags;
    setIsSaving(true);
    const isSaved = await send("put", `/media/${item._id}/tags`, {
      tags: list,
    });
    setIsSaving(false);
    if (isSaved) {
      setText("");
      onSaved();
    }
  };

  return (
    <form onSubmit={save} aria-label="Tags">
      <div className="flex min-h-[44px] flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-2 py-1.5 transition focus-within:border-[#00bf63] focus-within:ring-4 focus-within:ring-[#00bf63]/15">
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-full bg-[#E3F6EB] py-0.5 pe-1 ps-2.5 text-xs font-semibold text-[#0F6B40]"
          >
            {`#${tag}`}
            <button
              type="button"
              aria-label={`Remove the tag ${tag}`}
              onClick={() =>
                setTags((old) => old.filter((item) => item !== tag))
              }
              className="grid h-5 w-5 place-items-center rounded-full hover:bg-[#0F6B40] hover:text-white"
            >
              <LuX size={11} aria-hidden="true" />
            </button>
          </span>
        ))}
        <input
          name="tag"
          value={text}
          maxLength={40}
          onChange={(e) => {
            const value = e.target.value;
            if (value.endsWith(",")) add(value.slice(0, -1));
            else setText(value);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && text.trim()) {
              e.preventDefault();
              add(text);
            }
            if (e.key === "Backspace" && !text && tags.length) {
              setTags((old) => old.slice(0, -1));
            }
          }}
          placeholder={tags.length ? "Add a tag" : "Type a tag, then Enter"}
          aria-label="New tag"
          className="h-7 min-w-[110px] flex-1 bg-transparent px-1.5 text-sm outline-none placeholder:text-slate-400"
        />
      </div>
      <div className="mt-2 flex items-center justify-between gap-2">
        <p className="text-[11px] text-slate-400">{`${tags.length} / 12 tags`}</p>
        <button
          type="submit"
          disabled={!isChanged || isSaving}
          className={`${BTN_DARK} h-8 px-3.5 text-xs`}
        >
          {isSaving ? "Saving..." : "Save tags"}
        </button>
      </div>
    </form>
  );
};

const Row = ({ label, children }) => (
  <div className="flex items-baseline justify-between gap-4 py-1.5 text-sm">
    <dt className="shrink-0 text-slate-500">{label}</dt>
    <dd className="min-w-0 break-words text-right font-medium text-slate-800">
      {children}
    </dd>
  </div>
);

// One file, big, with its facts, where it is used, its tags and Delete.
const MediaViewer = ({ item, position, count, onMove, onClose, onChanged }) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const place = placeOf(item.place);
  const provider = providerOf(item.provider);
  const link = item.url || linkOf(item);
  const title = nameOf(item);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      const isTyping = /INPUT|TEXTAREA|SELECT/.test(
        document.activeElement?.tagName
      );
      if (isTyping || count < 2) return;
      if (e.key === "ArrowRight") onMove(1);
      if (e.key === "ArrowLeft") onMove(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [count, onClose, onMove]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Link copied");
    } catch {
      toast.error("Could not copy. Open the file and copy its address.");
    }
  };
  const handleDelete = async () => {
    setIsDeleting(true);
    const isDeleted = await remove(
      item.kind === "video" ? "this video" : "this photo",
      `/media/${item._id}`
    );
    setIsDeleting(false);
    if (isDeleted) {
      onClose();
      onChanged();
    }
  };

  return (
    <div
      className="modal modal-open bg-[#0B1F14]/50"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="modal-box grid max-h-[94vh] w-[min(100%-1.5rem,1080px)] max-w-none overflow-hidden rounded-[28px] bg-white p-0 text-left shadow-[0_30px_80px_-30px_rgba(5,20,12,0.6)] lg:grid-cols-[minmax(0,1.45fr)_minmax(320px,1fr)]">
        <div className="relative flex min-h-[260px] items-center justify-center bg-[#06130C] lg:min-h-[560px]">
          {item.kind === "video" ? (
            <video
              key={item._id}
              src={item.url}
              poster={item.thumb || undefined}
              controls
              preload="metadata"
              className="max-h-[48vh] w-full lg:max-h-[86vh]"
            />
          ) : (
            <img
              key={item._id}
              src={srcOf(item, true)}
              alt={title}
              className="max-h-[48vh] max-w-full object-contain lg:max-h-[86vh]"
            />
          )}
          {count > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous file"
                onClick={() => onMove(-1)}
                className={`${ROUND} absolute left-3 top-1/2 -translate-y-1/2`}
              >
                <LuChevronLeft size={20} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Next file"
                onClick={() => onMove(1)}
                className={`${ROUND} absolute right-3 top-1/2 -translate-y-1/2`}
              >
                <LuChevronRight size={20} aria-hidden="true" />
              </button>
              <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/50 px-3 py-1 text-xs font-semibold text-white/90 backdrop-blur">
                {`${position + 1} / ${count}`}
              </span>
            </>
          )}
        </div>

        <div className="flex max-h-[46vh] flex-col overflow-y-auto lg:max-h-[94vh]">
          <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-slate-100 bg-white px-5 py-4">
            <div className="min-w-0">
              <h3 className="break-words text-lg font-bold leading-snug tracking-tight text-[#0B1F14]">
                {title}
              </h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <span className={CHIP}>
                  <span
                    className={`h-2 w-2 rounded-full ${provider.dot}`}
                    aria-hidden="true"
                  />
                  {provider.name}
                </span>
                <span className={CHIP}>
                  <span aria-hidden="true">{place.emoji}</span>
                  {place.label}
                </span>
                <span className={CHIP}>
                  {item.kind === "video" ? "Video" : "Photo"}
                </span>
              </div>
            </div>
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

          <div className="space-y-5 px-5 py-4">
            <section aria-label="Where it is used">
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                Where it is used
              </h4>
              {item.usedIn ? (
                <div className="flex items-center gap-3 rounded-2xl bg-[#E3F6EB]/70 px-3 py-2.5 ring-1 ring-[#2E9E5B]/20">
                  <LuLink2
                    size={16}
                    aria-hidden="true"
                    className="shrink-0 text-[#0F7A47]"
                  />
                  <p className="min-w-0 flex-1 text-sm font-semibold text-[#0B1F14]">
                    {item.usedIn.label}
                  </p>
                  {item.usedIn.link && (
                    <Link
                      to={item.usedIn.link}
                      onClick={onClose}
                      className="shrink-0 text-xs font-bold text-[#0F7A47] underline-offset-2 hover:underline"
                    >
                      Open page
                    </Link>
                  )}
                </div>
              ) : null}
              {item.usedIn ? (
                <p className="mt-1.5 text-xs text-slate-500">
                  To delete it, remove or change it there first.
                </p>
              ) : (
                <p className="rounded-2xl bg-slate-50 px-3 py-2.5 text-sm text-slate-600 ring-1 ring-slate-100">
                  Not used anywhere now. You can delete it.
                </p>
              )}
            </section>

            <section aria-label="Tags">
              <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                <LuTag size={12} aria-hidden="true" />
                Tags
              </h4>
              <TagEditor
                key={`${item._id}-${item.tags.join()}`}
                item={item}
                onSaved={onChanged}
              />
            </section>

            <section aria-label="Details">
              <h4 className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                Details
              </h4>
              <dl className="divide-y divide-slate-100">
                <Row label="Size">{sizeOf(item.size)}</Row>
                {item.width && item.height && item.width > 1 && (
                  <Row label="Pixels">{`${item.width} × ${item.height}`}</Row>
                )}
                {item.kind === "video" && item.duration && (
                  <Row label="Length">{durationOf(item.duration)}</Row>
                )}
                <Row label="Added by">
                  {item.owner?.name
                    ? `${item.owner.name}${item.owner.role ? ` · ${ROLE_NAMES[item.owner.role] || item.owner.role}` : ""}`
                    : "—"}
                </Row>
                <Row label="Added">
                  {item.createdAt ? dateTime(item.createdAt) : "—"}
                </Row>
                {item.folder && <Row label="Folder">{item.folder}</Row>}
              </dl>
            </section>
          </div>

          <div className="sticky bottom-0 mt-auto flex flex-wrap items-center gap-2 border-t border-slate-100 bg-white px-5 py-3">
            <button type="button" onClick={copy} className={`${BTN_LIGHT} h-9`}>
              <LuCopy size={15} aria-hidden="true" />
              Copy link
            </button>
            <a
              href={link}
              target="_blank"
              rel="noreferrer"
              className={`${BTN_GHOST} h-9`}
            >
              <LuExternalLink size={15} aria-hidden="true" />
              Open
            </a>
            <button
              type="button"
              onClick={handleDelete}
              disabled={!!item.usedIn || isDeleting}
              title={
                item.usedIn
                  ? "It is used. Remove it there first."
                  : "Delete this file"
              }
              className={`${BTN_GHOST} ms-auto h-9 text-red-600 hover:bg-red-50 hover:text-red-700`}
            >
              <LuTrash2 size={15} aria-hidden="true" />
              Delete
            </button>
          </div>
        </div>
      </div>
      <button
        type="button"
        aria-label="Close"
        tabIndex={-1}
        onClick={onClose}
        className="modal-backdrop cursor-default"
      />
    </div>
  );
};

export default MediaViewer;
