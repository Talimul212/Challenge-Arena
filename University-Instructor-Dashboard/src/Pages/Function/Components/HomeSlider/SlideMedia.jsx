/* eslint-disable react/prop-types */
import { useRef, useState } from "react";
import { toast } from "react-toastify";
import {
  LuCheck,
  LuImage,
  LuLoader2,
  LuPlay,
  LuTrash2,
  LuUpload,
} from "react-icons/lu";
import PhotoPicker from "../../../../Components/Common/PhotoPicker";
import { vercel } from "../../../../helpers/api";
import {
  PHOTO_TYPES,
  VIDEO_TYPES,
  uploadPhoto,
  uploadVideo,
} from "../Media/mediaHelpers";

// The picture or video of a slide, in the slide form.
// value: { type: "none" | "picture" | "video", picked, current, file, video, fit }
//   picked: the filename of a Media page picture, or "current" for the
//           picture this slide already has (uploaded before).
//   current: that uploaded picture { filename }, or null.
//   file: a new picture to upload (staff, who have no Media page).
//   video: the address of a Media page video.
//   fit: "fill" (fills the box, edges may be cut) or "fit" (whole picture).

const srcOf = (item) => item.thumb || `${vercel}/images/${item.filename}`;

// The picture (or video poster) the form has chosen now. Returns a string,
// a File (for the preview to show) or null.
export const chosenPicture = (media, pictures, videos) => {
  if (!media || media.type === "none") return null;
  if (media.type === "video") {
    const item = videos.find((one) => one.url === media.video);
    return item ? item.thumb || null : null;
  }
  if (media.file instanceof File) return media.file;
  if (media.picked === "current" && media.current?.filename)
    return `${vercel}/images/${media.current.filename}`;
  if (media.picked) {
    const item = pictures.find((one) => one.filename === media.picked);
    return item ? srcOf(item) : `${vercel}/images/${media.picked}`;
  }
  if (media.current?.filename && media.picked === undefined)
    return `${vercel}/images/${media.current.filename}`;
  return null;
};

const Choice = ({ items, value, onChange, label }) => (
  <div
    role="radiogroup"
    aria-label={label}
    className="flex flex-wrap gap-1.5 rounded-full bg-slate-100 p-1"
  >
    {items.map(([key, text]) => (
      <button
        key={key}
        type="button"
        role="radio"
        aria-checked={value === key}
        onClick={() => onChange(key)}
        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00bf63] ${
          value === key
            ? "bg-white text-[#0B1F14] shadow-sm"
            : "text-slate-600 hover:text-[#0B1F14]"
        }`}
      >
        {text}
      </button>
    ))}
  </div>
);

// The first tile of the grid: upload a new file into the Media page.
const UploadTile = ({ isVideo, onFile, busy }) => {
  const input = useRef(null);
  return (
    <button
      type="button"
      disabled={!!busy}
      onClick={() => input.current?.click()}
      className="grid aspect-video place-items-center rounded-xl border-2 border-dashed border-[#2E9E5B]/50 bg-white text-center text-[11px] font-semibold text-[#0F7A47] transition hover:bg-[#F3FAF5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00bf63] disabled:cursor-wait"
    >
      <span className="grid place-items-center gap-1 px-1">
        {busy ? (
          <LuLoader2 size={18} className="animate-spin" aria-hidden="true" />
        ) : (
          <LuUpload size={18} aria-hidden="true" />
        )}
        {busy || (isVideo ? "Upload a new video" : "Upload a new picture")}
      </span>
      <input
        ref={input}
        type="file"
        tabIndex={-1}
        aria-hidden="true"
        accept={(isVideo ? VIDEO_TYPES : PHOTO_TYPES).join(",")}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files[0];
          e.target.value = "";
          if (file) onFile(file);
        }}
      />
    </button>
  );
};

const Tile = ({ src, name, isOn, isVideo, onClick, note }) => (
  <button
    type="button"
    role="radio"
    aria-checked={isOn}
    aria-label={name}
    title={name}
    onClick={onClick}
    className={`relative aspect-video overflow-hidden rounded-xl bg-white ring-2 transition focus-visible:outline-none focus-visible:ring-[#00bf63] ${
      isOn ? "ring-[#0F7A47]" : "ring-transparent hover:ring-slate-300"
    }`}
  >
    <img
      src={src}
      alt=""
      loading="lazy"
      className="h-full w-full object-cover"
    />
    {isVideo && (
      <span className="absolute inset-0 grid place-items-center bg-black/20 text-white">
        <LuPlay size={16} aria-hidden="true" />
      </span>
    )}
    {note && (
      <span className="absolute bottom-1 left-1 rounded-full bg-black/60 px-1.5 text-[10px] font-semibold text-white">
        {note}
      </span>
    )}
    {isOn && (
      <span className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-[#0F7A47] text-white">
        <LuCheck size={12} aria-hidden="true" />
      </span>
    )}
  </button>
);

const SlideMedia = ({ value, onChange, isAdmin, library }) => {
  const media = value || { type: "none", fit: "fill" };
  const [busy, setBusy] = useState("");
  const set = (changes) => onChange({ ...media, ...changes });
  const isVideo = media.type === "video";
  const items = (library.data || []).filter((item) =>
    isVideo
      ? item.kind === "video" && item.url
      : item.kind === "image" &&
        item.filename &&
        item.filename !== media.current?.filename,
  );
  const selected = isVideo ? media.video : media.picked;
  const hasChoice =
    media.type === "picture"
      ? !!(media.file || media.picked || media.current)
      : isVideo && !!media.video;

  // A file is uploaded into the Media page, then chosen.
  const upload = async (file) => {
    setBusy("Uploading...");
    try {
      const answer = isVideo
        ? await uploadVideo(file, ["slides"], (progress) =>
            setBusy(`Uploading ${progress}%`),
          )
        : await uploadPhoto(file, ["slides"]);
      await library.load();
      const item = answer.data || {};
      set(isVideo ? { video: item.url } : { picked: item.filename });
      toast.success(
        isVideo
          ? "Video added to the Media page"
          : "Picture added to the Media page",
      );
    } catch (err) {
      toast.error(err.message);
    }
    setBusy("");
  };

  return (
    <div className="space-y-3">
      <Choice
        label="Picture or video"
        value={media.type}
        onChange={(type) => set({ type })}
        items={[
          ["none", "No picture"],
          ["picture", "📷 Picture"],
          ...(isAdmin ? [["video", "🎬 Video"]] : []),
        ]}
      />

      {media.type === "picture" && !isAdmin && (
        <PhotoPicker
          name="slidePhoto"
          value={media.file || media.current}
          onChange={(file) => set({ file: file instanceof File ? file : null })}
        />
      )}

      {media.type !== "none" && isAdmin && (
        <div>
          <p className="mb-1.5 text-xs text-slate-500">
            {isVideo
              ? "Pick a video of the Media page, or upload a new one. New ones are saved on the Media page too."
              : "Pick a picture of the Media page, or upload a new one. New ones are saved on the Media page too."}
          </p>
          <div
            role="radiogroup"
            aria-label={
              isVideo
                ? "Videos of the Media page"
                : "Pictures of the Media page"
            }
            className="grid max-h-64 grid-cols-3 gap-2 overflow-y-auto rounded-2xl bg-slate-50 p-2 sm:grid-cols-4"
          >
            <UploadTile isVideo={isVideo} onFile={upload} busy={busy} />
            {!isVideo && media.current?.filename && (
              <Tile
                src={`${vercel}/images/${media.current.filename}`}
                name="This slide's picture"
                note="Now"
                isOn={media.picked === "current"}
                onClick={() => set({ picked: "current" })}
              />
            )}
            {items.map((item) => {
              const key = isVideo ? item.url : item.filename;
              return (
                <Tile
                  key={item._id}
                  src={srcOf(item)}
                  name={item.originalname || item.filename || "A file"}
                  isVideo={isVideo}
                  isOn={selected === key}
                  onClick={() =>
                    set(isVideo ? { video: key } : { picked: key })
                  }
                />
              );
            })}
          </div>
          {!library.data && (
            <p className="mt-1.5 text-xs text-slate-500">
              Loading the Media page...
            </p>
          )}
        </div>
      )}

      {media.type !== "none" && hasChoice && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
            <LuImage size={14} aria-hidden="true" />
            In the box:
          </span>
          <Choice
            label="How the picture sits in its box"
            value={media.fit || "fill"}
            onChange={(fit) => set({ fit })}
            items={[
              ["fill", "Fill the box"],
              ["fit", "Show the whole picture"],
            ]}
          />
          <button
            type="button"
            onClick={() => set({ type: "none" })}
            className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-red-600 ring-1 ring-red-100 transition hover:bg-red-50"
          >
            <LuTrash2 size={14} aria-hidden="true" />
            {isVideo ? "Remove video" : "Remove picture"}
          </button>
        </div>
      )}
    </div>
  );
};

export default SlideMedia;
