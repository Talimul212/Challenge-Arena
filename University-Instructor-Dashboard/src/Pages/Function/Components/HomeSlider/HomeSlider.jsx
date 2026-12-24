/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  LuEye,
  LuEyeOff,
  LuPlay,
  LuGalleryHorizontal,
  LuLink,
  LuPlus,
  LuSiren,
  LuUser,
} from "react-icons/lu";
import EmptyState from "../../../../Components/Common/EmptyState";
import PageHead from "../../../../Components/Common/PageHead";
import RowActions from "../../../../Components/Common/RowActions";
import Segments from "../../../../Components/Common/Segments";
import EditModal from "../../../../Components/Modal/EditModal/EditModal";
import { getFaculty } from "../../../../features/Faculty/serviceApi";
import { dateTime, fromNow, toInputTime } from "../../../../helpers/format";
import { remove, send } from "../../../../helpers/send";
import { facultyShort } from "../../../../helpers/students";
import { BTN_DARK, BTN_LIGHT, PANEL } from "../../../../helpers/ui";
import { can } from "../../../../helpers/access";
import { useData } from "../../../../hooks/useData";
import { useSession } from "../../../../hooks/useSession";
import { publicRequest } from "../../../../requestMethod";
import { getErrorMessage } from "../../../../helpers/errorMessage";
import { vercel } from "../../../../helpers/api";

// The picture of a slide, or the first frame of its video.
const pictureOf = (slide) =>
  slide.photoURL?.filename
    ? `${vercel}/images/${slide.photoURL.filename}`
    : slide.video?.thumb || null;

// The slides at the top of the student app's home page, the same look as
// in the app: [emoji, label, card, label color].
const KINDS = {
  emergency: [
    "🚨",
    "Emergency notice",
    "bg-[#FDECEC] ring-2 ring-[#F4B4AE]",
    "text-[#B42318]",
  ],
  event: [
    "🎉",
    "Event",
    "bg-gradient-to-br from-[#E7F8EF] to-[#F6FBF8]",
    "text-[#00703B]",
  ],
  program: [
    "🗓️",
    "Upcoming program",
    "bg-gradient-to-br from-[#F1ECFF] to-[#FBF9FF]",
    "text-[#5B3FB0]",
  ],
  ad: [
    "📣",
    "From the university",
    "bg-gradient-to-br from-[#E8F5FF] to-[#F7FBFF]",
    "text-[#0A6AA8]",
  ],
  quote: [
    "💡",
    "Thought of the day",
    "bg-white ring-1 ring-slate-100",
    "text-[#93530A]",
  ],
};
const KIND_NAMES = {
  emergency: "Emergency notice",
  event: "Event",
  program: "Upcoming program",
  ad: "Ad / announcement",
  quote: "Quote",
};

// "Shown now", "Starts later", "Ended" or "Hidden".
const stateOf = (slide) => {
  const now = Date.now();
  if (!slide.isOn) return ["Hidden", "bg-slate-100 text-slate-500"];
  if (new Date(slide.startsAt) > now)
    return ["Starts later", "bg-amber-50 text-amber-700"];
  if (slide.endsAt && new Date(slide.endsAt) <= now)
    return ["Ended", "bg-slate-100 text-slate-400"];
  return ["Shown now", "bg-emerald-50 text-emerald-700"];
};
const isShown = (slide) => stateOf(slide)[0] === "Shown now";

// One slide, as the students see it on the phone.
const PhoneSlide = ({ slide }) => {
  const [emoji, label, card, ink] = KINDS[slide.kind] || KINDS.quote;
  const isQuote = slide.kind === "quote";
  const picture = pictureOf(slide);
  return (
    <div className={`rounded-[22px] p-4 ${card}`}>
      {picture && (
        <div className="relative mb-3 overflow-hidden rounded-[16px] bg-white/60">
          <img
            src={picture}
            alt=""
            className="aspect-[16/9] w-full object-cover"
          />
          {slide.video && (
            <span className="absolute inset-0 grid place-items-center">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-black/55 text-white">
                <LuPlay size={18} aria-hidden="true" />
              </span>
            </span>
          )}
        </div>
      )}
      <div className="flex gap-3">
        <span
          aria-hidden="true"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-xl shadow-sm"
        >
          {emoji}
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-1.5">
            <span className={`text-[11px] font-bold ${ink}`}>{label}</span>
            {slide.date && (
              <span className="rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                {new Date(slide.date).toLocaleDateString("en-GB", {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                })}
              </span>
            )}
          </p>
          {slide.title && (
            <p className="mt-0.5 break-words text-[15px] font-bold leading-5 text-[#13201A]">
              {slide.title}
            </p>
          )}
          <p
            className={`mt-0.5 break-words leading-5 text-[#2B3A33] ${
              isQuote ? "text-sm" : "line-clamp-3 text-[13px]"
            }`}
          >
            {isQuote ? `“${slide.text}”` : slide.text}
          </p>
          {(slide.author || slide.link) && (
            <p
              className={`mt-1 text-xs font-semibold ${isQuote ? "text-[#00703B]" : ink}`}
            >
              {slide.author || "Open"}
              {slide.link && " ›"}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

// A phone that shows the slides that are on now, one after the other.
const Preview = ({ slides }) => {
  const [index, setIndex] = useState(0);
  const count = slides.length;
  useEffect(() => {
    if (count < 2) return undefined;
    const timer = setInterval(() => setIndex((now) => (now + 1) % count), 4000);
    return () => clearInterval(timer);
  }, [count]);
  const slide = slides[index % (count || 1)];
  return (
    <section
      aria-label="Preview in the app"
      className={`${PANEL} flex flex-col items-center gap-3 p-5`}
    >
      <p className="self-start text-sm font-bold text-[#0B1F14]">
        Preview in the app
      </p>
      <div className="w-full max-w-[330px] rounded-[34px] bg-[#0B1F14] p-2.5 shadow-[0_24px_50px_-24px_rgba(5,20,12,0.7)]">
        <div className="rounded-[26px] bg-[#F3F6F4] p-3">
          <p className="mb-2 px-1 text-[11px] font-semibold text-slate-500">
            Home
          </p>
          {slide ? (
            <div key={slide._id}>
              <PhoneSlide slide={slide} />
            </div>
          ) : (
            <PhoneSlide
              slide={{
                kind: "quote",
                text: "The beautiful thing about learning is that no one can take it away from you.",
                author: "B.B. King",
              }}
            />
          )}
          {count > 1 && (
            <p className="mt-2 flex justify-center gap-1" aria-hidden="true">
              {slides.map((item, i) => (
                <span
                  key={item._id}
                  className={`h-1.5 rounded-full transition-all ${
                    i === index % count
                      ? "w-4 bg-[#0F7A47]"
                      : "w-1.5 bg-slate-300"
                  }`}
                />
              ))}
            </p>
          )}
        </div>
      </div>
      <p className="text-center text-xs text-slate-500">
        {count
          ? `${count} slide${count > 1 ? "s" : ""} on the phones now. Emergency notices come first.`
          : "No slides on now: the app shows its own quotes."}
      </p>
    </section>
  );
};

const Item = ({ slide, canChange, onEdit, onDelete, onSwitch }) => {
  const [stateName, stateColor] = stateOf(slide);
  const [emoji] = KINDS[slide.kind] || KINDS.quote;
  const picture = pictureOf(slide);
  return (
    <li data-card className={`${PANEL} flex gap-4 p-5`}>
      {picture ? (
        <span className="relative h-12 w-16 shrink-0 overflow-hidden rounded-2xl bg-slate-50">
          <img src={picture} alt="" className="h-full w-full object-cover" />
          {slide.video && (
            <span className="absolute inset-0 grid place-items-center bg-black/25 text-white">
              <LuPlay size={14} aria-hidden="true" />
            </span>
          )}
        </span>
      ) : (
        <span
          aria-hidden="true"
          className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-slate-50 text-2xl"
        >
          {emoji}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-full bg-[#E3F6EB] px-2 py-0.5 text-[11px] font-bold text-[#0F6B40]">
                {KIND_NAMES[slide.kind]}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${stateColor}`}
              >
                {stateName}
              </span>
              <span
                title={slide.department || "All departments"}
                className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600"
              >
                {slide.department
                  ? facultyShort(slide.department)
                  : "All departments"}
              </span>
              {(slide.photoURL?.filename || slide.video) && (
                <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-bold text-sky-700">
                  {slide.video ? "🎬 Video" : "📷 Picture"}
                </span>
              )}
            </p>
            {slide.title && (
              <h3 className="mt-1.5 break-words text-base font-bold text-[#0B1F14]">
                {slide.title}
              </h3>
            )}
            <p className="mt-1 max-w-3xl whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">
              {slide.text}
            </p>
          </div>
          {canChange && (
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={onSwitch}
                title={slide.isOn ? "Hide from the app" : "Show in the app"}
                aria-label={
                  slide.isOn ? "Hide from the app" : "Show in the app"
                }
                className="grid h-9 w-9 place-items-center rounded-full text-slate-600 transition hover:bg-slate-100"
              >
                {slide.isOn ? (
                  <LuEye size={17} aria-hidden="true" />
                ) : (
                  <LuEyeOff size={17} aria-hidden="true" />
                )}
              </button>
              <RowActions className="" onEdit={onEdit} onDelete={onDelete} />
            </div>
          )}
        </div>
        <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
          {slide.date && <span>📅 {dateTime(slide.date)}</span>}
          <span>
            Shows {dateTime(slide.startsAt)}
            {slide.endsAt ? ` → ${dateTime(slide.endsAt)}` : " · no end"}
          </span>
          {slide.link && (
            <span className="inline-flex items-center gap-1">
              <LuLink size={12} aria-hidden="true" />
              {slide.link}
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <LuUser size={12} aria-hidden="true" />
            {slide.createdByName || "Dashboard"} · {fromNow(slide.createdAt)}
          </span>
        </p>
      </div>
    </li>
  );
};

const HomeSlider = () => {
  const session = useSession();
  const { role, department } = session;
  const isAdmin = role === "admin";
  const canWrite = can(session, "notices", "edit");
  const dispatch = useDispatch();
  const { data, error, load } = useData("/slides/all");
  const { totalFaculty } = useSelector((state) => state?.facultyList);
  const [form, setForm] = useState(null);
  const [show, setShow] = useState("all");
  // Videos come from the Media page (admin only), loaded when the form opens.
  const library = useData(isAdmin && form ? "/media" : "");
  const videos = (library.data || []).filter(
    (item) => item.kind === "video" && item.url,
  );
  const canChange = (slide) =>
    isAdmin || (canWrite && slide.department === department);

  useEffect(() => {
    if (isAdmin) getFaculty(dispatch);
  }, [dispatch, isAdmin]);

  const fields = [
    {
      name: "kind",
      label: "Type",
      type: "select",
      options: Object.entries(KIND_NAMES).map(([value, label]) => ({
        value,
        label,
      })),
    },
    {
      name: "title",
      label: "Title",
      required: false,
      maxLength: 120,
      placeholder: "Short and clear, like: Campus closed today",
    },
    {
      name: "text",
      label: "Text",
      type: "textarea",
      maxLength: 400,
      wide: true,
    },
    {
      name: "date",
      label: "Date",
      type: "datetime-local",
      showIf: ({ kind }) => kind === "event" || kind === "program",
    },
    {
      name: "author",
      label: "Small line under the text",
      required: false,
      maxLength: 80,
      placeholder: "Who said it, or who runs it",
    },
    {
      name: "link",
      label: "Link (a page of the app like /buI/news, or https://...)",
      required: false,
      maxLength: 300,
    },
    {
      name: "mediaType",
      label: "Picture or video",
      type: "select",
      options: [
        { value: "none", label: "None" },
        { value: "photo", label: "A picture" },
        ...(isAdmin
          ? [{ value: "video", label: "A video from the Media page" }]
          : []),
      ],
    },
    {
      name: "photoURL",
      label: "Picture (wide pictures look best)",
      type: "photo",
      wide: true,
      showIf: ({ mediaType }) => mediaType === "photo",
    },
    {
      name: "video",
      label: "Video",
      type: "select",
      wide: true,
      placeholder: library.data
        ? videos.length
          ? "Choose a video"
          : "No videos yet: upload one on the Media page"
        : "Loading the videos...",
      options: videos.map((item) => ({
        value: item.url,
        label: item.originalname || "A video",
      })),
      showIf: ({ mediaType }) => mediaType === "video",
    },
    {
      name: "startsAt",
      label: "Show from",
      type: "datetime-local",
      required: false,
    },
    {
      name: "endsAt",
      label: "Show until (empty: no end)",
      type: "datetime-local",
      required: false,
    },
    {
      name: "department",
      label: "For",
      type: "select",
      required: false,
      placeholder: "All departments",
      options: totalFaculty?.map((item) => item.facultyName),
      showIf: () => isAdmin,
    },
    {
      name: "isOn",
      label: "In the app",
      type: "select",
      options: [
        { value: "on", label: "Show it" },
        { value: "off", label: "Hide it for now" },
      ],
    },
    {
      name: "order",
      label: "Position (smaller comes first)",
      type: "number",
      required: false,
      min: -99,
      max: 99,
      step: 1,
    },
  ];

  const iso = (value) => (value ? new Date(value).toISOString() : null);
  const handleSave = async (values) => {
    const payload = {
      ...values,
      date: iso(values.date),
      startsAt: iso(values.startsAt),
      endsAt: iso(values.endsAt),
      isOn: values.isOn !== "off",
      order:
        values.order === "" || values.order == null ? 0 : Number(values.order),
    };
    const isSaved = form._id
      ? await send("put", `/slides/${form._id}`, payload)
      : await send("post", "/slides", payload);
    if (isSaved) load();
    return isSaved;
  };
  const handleDelete = async (slide) => {
    if (await remove("this slide", `/slides/${slide._id}`)) load();
  };
  const handleSwitch = async (slide) => {
    try {
      const res = await publicRequest.put(`/slides/${slide._id}/switch`, {
        isOn: !slide.isOn,
      });
      toast.success(res.data.message);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };
  const edit = (slide) =>
    setForm({
      ...slide,
      title: slide.title || "",
      author: slide.author || "",
      link: slide.link || "",
      date: toInputTime(slide.date),
      startsAt: toInputTime(slide.startsAt),
      endsAt: toInputTime(slide.endsAt),
      isOn: slide.isOn ? "on" : "off",
      mediaType: slide.photoURL?.filename
        ? "photo"
        : slide.video?.url
          ? "video"
          : "none",
      video: slide.video?.url || "",
    });

  const all = data || [];
  const live = all.filter(isShown);
  const emergencies = live.filter((slide) => slide.kind === "emergency");
  const shown = all.filter(
    (slide) =>
      show === "all" ||
      (show === "live"
        ? isShown(slide)
        : show === "off"
          ? !isShown(slide)
          : slide.kind === show),
  );
  const tabs = [
    { key: "all", label: "All", count: all.length },
    { key: "live", label: "Shown now", count: live.length },
    { key: "off", label: "Not shown", count: all.length - live.length },
    {
      key: "emergency",
      label: "Emergency",
      count: all.filter((s) => s.kind === "emergency").length,
    },
  ];

  return (
    <div className="space-y-5">
      <PageHead
        title="Home slider"
        note="The slides at the top of the student app's home page: quotes, ads, events, upcoming programs and emergency notices. Changes reach the phones at once."
        chips={[
          { label: `${live.length} shown now`, Icon: LuGalleryHorizontal },
          {
            label: `${emergencies.length} emergency`,
            Icon: LuSiren,
          },
        ]}
      >
        {canWrite && (
          <button
            type="button"
            title="Add"
            onClick={() =>
              setForm({ kind: "quote", isOn: "on", mediaType: "none" })
            }
            className={BTN_DARK}
          >
            <LuPlus size={16} aria-hidden="true" />
            Add slide
          </button>
        )}
      </PageHead>

      {emergencies.length > 0 && (
        <p
          role="status"
          className="flex items-center gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 ring-1 ring-red-100"
        >
          <LuSiren size={18} aria-hidden="true" />
          {emergencies.length === 1
            ? "An emergency notice is on the phones now, before all other slides."
            : `${emergencies.length} emergency notices are on the phones now, before all other slides.`}
        </p>
      )}

      <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
        <div className="min-w-0 space-y-4">
          <Segments label="Show" items={tabs} value={show} onChange={setShow} />
          {!shown.length ? (
            <div className={PANEL}>
              <EmptyState
                Icon={LuGalleryHorizontal}
                title={
                  error ||
                  (!data
                    ? "Loading..."
                    : all.length
                      ? "Nothing here"
                      : "No slides yet")
                }
                note={
                  data && !all.length && canWrite
                    ? "Add a quote, an event or a notice. Until then the app shows its own quotes."
                    : ""
                }
              />
              {data && !all.length && canWrite && (
                <div className="pb-8 text-center">
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        kind: "emergency",
                        isOn: "on",
                        mediaType: "none",
                      })
                    }
                    className={BTN_LIGHT}
                  >
                    🚨 Add an emergency notice
                  </button>
                </div>
              )}
            </div>
          ) : (
            <ul className="grid gap-3">
              {shown.map((slide) => (
                <Item
                  key={slide._id}
                  slide={slide}
                  canChange={canChange(slide)}
                  onEdit={() => edit(slide)}
                  onDelete={() => handleDelete(slide)}
                  onSwitch={() => handleSwitch(slide)}
                />
              ))}
            </ul>
          )}
        </div>
        <div className="xl:sticky xl:top-4 xl:self-start">
          <Preview slides={live} />
        </div>
      </div>

      {form && (
        <EditModal
          title={form._id ? "Edit slide" : "Add slide"}
          fields={fields}
          values={form}
          onSave={handleSave}
          onClose={() => setForm(null)}
        />
      )}
    </div>
  );
};

export default HomeSlider;
