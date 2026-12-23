/* eslint-disable react/prop-types */
import { useState } from "react";
import {
  LuAlertCircle,
  LuArrowRight,
  LuCheck,
  LuCloud,
  LuDatabase,
  LuHardDrive,
  LuRefreshCw,
} from "react-icons/lu";
import Dropdown from "../../../../Components/Common/Dropdown";
import { dateTime, fromNow } from "../../../../helpers/format";
import { send } from "../../../../helpers/send";
import {
  BTN_DARK,
  BTN_LIGHT,
  PANEL,
  SELECT_SM,
  plural,
} from "../../../../helpers/ui";
import { sizeOf } from "./mediaHelpers";

const ICONS = { cloudinary: LuCloud, imgbb: LuHardDrive, mongodb: LuDatabase };
const LEVELS = [50, 60, 70, 75, 80, 85, 90, 95, 100];
// When the second and third places take a photo.
const WHEN = {
  imgbb: (switchAt) =>
    `Takes photos when Cloudinary is ${switchAt}% full, or when it can't take one.`,
  mongodb: () =>
    "Takes photos only when Cloudinary and ImgBB can't. The database is shared, so it comes last.",
};

// The state of one place, always with words, never color alone.
const statusOf = (place, report) => {
  const usage = place.usage;
  if (!place.isReady) return { text: "Not connected", tone: "off" };
  if (
    place.key === "cloudinary" &&
    usage &&
    usage.usedPercent >= report.switchAt
  ) {
    return { text: "Full, skipped", tone: "warn" };
  }
  if (report.next === place.key) {
    return {
      text:
        place.key === "cloudinary" ? "New files go here" : "New photos go here",
      tone: "on",
    };
  }
  return {
    text: place.key === "mongodb" ? "Last place" : "Waiting",
    tone: "wait",
  };
};
const TONES = {
  on: "bg-[#E3F6EB] text-[#0F6B40] ring-[#2E9E5B]/25",
  warn: "bg-amber-50 text-amber-800 ring-amber-200",
  wait: "bg-slate-50 text-slate-600 ring-slate-200",
  off: "bg-slate-100 text-slate-500 ring-slate-200",
};

// A thin bar with a mark where the switch happens.
const Meter = ({ percent, switchAt }) => {
  const isOver = percent >= switchAt;
  return (
    <div className="relative mt-3 pb-5">
      <div
        role="meter"
        aria-label="Cloudinary plan used"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={`${percent}% used, switches at ${switchAt}%`}
        className="h-2.5 overflow-hidden rounded-full bg-slate-100"
      >
        <div
          className={`h-full rounded-full transition-[width] duration-700 ${
            isOver ? "bg-amber-500" : "bg-[#2E9E5B]"
          }`}
          style={{ width: `${Math.min(100, Math.max(percent, 1.5))}%` }}
        />
      </div>
      {switchAt < 100 && (
        <span
          aria-hidden="true"
          className="absolute top-[-3px] flex -translate-x-1/2 flex-col items-center"
          style={{ left: `${switchAt}%` }}
        >
          <span className="h-4 w-0.5 rounded-full bg-[#0B1F14]" />
          <span className="mt-0.5 whitespace-nowrap text-[10px] font-semibold text-slate-500">
            {`Switch ${switchAt}%`}
          </span>
        </span>
      )}
    </div>
  );
};

const Fact = ({ label, value, title }) => (
  <div className="flex items-baseline justify-between gap-3 text-xs">
    <dt className="text-slate-500">{label}</dt>
    <dd className="text-right font-semibold text-slate-800" title={title}>
      {value}
    </dd>
  </div>
);

const PlaceCard = ({ place, report, step }) => {
  const Icon = ICONS[place.key] || LuHardDrive;
  const status = statusOf(place, report);
  const usage = place.usage;
  return (
    <li
      data-place={place.key}
      className={`relative flex flex-col rounded-[20px] bg-white p-4 ring-1 ${
        status.tone === "on" ? "ring-2 ring-[#2E9E5B]/60" : "ring-slate-200/80"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[#F3F6F4] text-[#17603D]">
          <Icon size={19} aria-hidden="true" />
          <span className="absolute -left-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-[#0B1F14] text-[10px] font-bold text-white">
            {step}
          </span>
        </span>
        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ${TONES[status.tone]}`}
        >
          {status.tone === "on" && <LuCheck size={12} aria-hidden="true" />}
          {status.tone === "warn" && (
            <LuAlertCircle size={12} aria-hidden="true" />
          )}
          {status.text}
        </span>
      </div>
      <h4 className="mt-3 text-[15px] font-bold text-[#0B1F14]">
        {place.name}
      </h4>
      <p className="text-xs text-slate-500">{place.takes}</p>
      {WHEN[place.key] && place.isReady && (
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          {WHEN[place.key](report.switchAt)}
        </p>
      )}

      {place.key === "cloudinary" && place.isReady && usage && (
        <div className="mt-4">
          <p className="flex items-baseline gap-1.5">
            <span className="text-[28px] font-bold leading-none tracking-tight text-[#0B1F14]">
              {`${usage.usedPercent}%`}
            </span>
            <span className="text-xs text-slate-500">
              {`of the ${usage.plan ? `${usage.plan} ` : ""}plan used`}
            </span>
          </p>
          <Meter percent={usage.usedPercent} switchAt={report.switchAt} />
        </div>
      )}
      {place.key === "cloudinary" && place.isReady && !usage && (
        <p className="mt-4 rounded-2xl bg-amber-50 px-3 py-2 text-xs text-amber-800 ring-1 ring-amber-100">
          {`Could not read the usage now${place.error ? `: ${place.error}` : ""}. Uploads still try Cloudinary first.`}
        </p>
      )}
      {!place.isReady && (
        <p className="mt-4 rounded-2xl bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-600 ring-1 ring-slate-100">
          {place.key === "imgbb"
            ? "Add IMGBB_API_KEY to the backend .env file to turn it on. The key is free at api.imgbb.com."
            : "Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET to the backend .env file."}
        </p>
      )}

      <div className="flex-1" aria-hidden="true" />
      <dl className="mt-4 space-y-1.5 border-t border-slate-100 pt-3">
        <Fact
          label={place.key === "mongodb" ? "Our photos" : "Our files"}
          value={`${place.count} · ${sizeOf(place.size)}`}
        />
        {place.key === "cloudinary" && usage && (
          <>
            <Fact
              label="Whole account"
              value={`${plural(usage.files, "file")} · ${sizeOf(usage.storage)}`}
            />
            <Fact
              label="Usage counted"
              value={usage.updatedAt ? fromNow(usage.updatedAt) : "—"}
              title={usage.updatedAt ? dateTime(usage.updatedAt) : ""}
            />
          </>
        )}
        {place.key === "imgbb" && place.isReady && (
          <Fact label="Delete" value="Only our record goes" />
        )}
        {place.key === "mongodb" && place.databaseSize != null && (
          <Fact label="Whole database" value={sizeOf(place.databaseSize)} />
        )}
      </dl>
    </li>
  );
};

// The storage places in their order, and when Cloudinary counts as full.
const StoragePlaces = ({ report, error, onRefresh, onSaved }) => {
  const [level, setLevel] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const switchAt = level ?? report?.switchAt ?? 90;
  const isChanged = !!report && switchAt !== report.switchAt;
  const levels = LEVELS.includes(switchAt)
    ? LEVELS
    : [...LEVELS, switchAt].sort((a, b) => a - b);

  const save = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    const isSaved = await send("put", "/media/settings", { switchAt });
    setIsSaving(false);
    if (isSaved) {
      setLevel(null);
      onSaved();
    }
  };
  const refresh = async () => {
    setIsRefreshing(true);
    await onRefresh();
    setIsRefreshing(false);
  };

  return (
    <section aria-labelledby="h-storage" className={`${PANEL} p-5 sm:p-6`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[#E3F6EB] text-[#0F7A47]">
            <LuHardDrive size={19} aria-hidden="true" />
          </span>
          <div>
            <h3
              id="h-storage"
              className="text-[17px] font-bold tracking-tight text-[#0B1F14]"
            >
              Storage places
            </h3>
            <p className="text-sm text-slate-600">
              A new file goes to the first place with room, from 1 to 3.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={refresh}
          disabled={!report || isRefreshing}
          className={`${BTN_LIGHT} h-9`}
        >
          <LuRefreshCw
            size={15}
            aria-hidden="true"
            className={isRefreshing ? "animate-spin" : ""}
          />
          {isRefreshing ? "Checking..." : "Check usage now"}
        </button>
      </div>

      {error && !report && <p className="mt-4 text-sm text-red-700">{error}</p>}
      {!report && !error && (
        <ul className="mt-5 grid gap-4 lg:grid-cols-3" aria-hidden="true">
          {[1, 2, 3].map((key) => (
            <li
              key={key}
              className="h-[190px] animate-pulse rounded-[20px] bg-slate-100"
            />
          ))}
        </ul>
      )}

      {report && (
        <>
          <ul className="mt-5 grid gap-4 lg:grid-cols-[1fr_auto_1fr_auto_1fr]">
            {report.places.map((place, index) => (
              <PlaceRow
                key={place.key}
                isLast={index === report.places.length - 1}
              >
                <PlaceCard place={place} report={report} step={index + 1} />
              </PlaceRow>
            ))}
          </ul>

          <form
            onSubmit={save}
            className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-[#F3F6F4] px-4 py-3"
          >
            <label className="flex flex-wrap items-center gap-2 text-sm text-slate-700">
              <span>Go to the next place when Cloudinary is</span>
              <Dropdown
                name="switchAt"
                value={String(switchAt)}
                onChange={(e) => setLevel(Number(e.target.value))}
                className={`${SELECT_SM} h-9 w-[104px]`}
              >
                {levels.map((value) => (
                  <option key={value} value={value}>
                    {`${value}%`}
                  </option>
                ))}
              </Dropdown>
              <span>full.</span>
            </label>
            <div className="flex items-center gap-3">
              <p className="hidden text-xs text-slate-500 sm:block">
                {report.updatedBy
                  ? `Changed by ${report.updatedBy}, ${fromNow(report.updatedAt)}`
                  : "Keep a little room for the files already there."}
              </p>
              <button
                type="submit"
                disabled={!isChanged || isSaving}
                className={`${BTN_DARK} h-9`}
              >
                {isSaving ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        </>
      )}
    </section>
  );
};

// A card, with an arrow to the next one on wide screens.
const PlaceRow = ({ children, isLast }) => (
  <>
    {children}
    {!isLast && (
      <li
        aria-hidden="true"
        className="hidden items-center text-slate-300 lg:flex"
      >
        <LuArrowRight size={20} />
      </li>
    )}
  </>
);

export default StoragePlaces;
