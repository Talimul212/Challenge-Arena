/* eslint-disable react/prop-types */
import { useCallback, useMemo, useState } from "react";
import {
  LuFilm,
  LuFolderOpen,
  LuHardDrive,
  LuImage,
  LuLayers,
  LuPlay,
  LuUploadCloud,
} from "react-icons/lu";
import Dropdown from "../../../../Components/Common/Dropdown";
import EmptyState from "../../../../Components/Common/EmptyState";
import PageHead from "../../../../Components/Common/PageHead";
import SearchBox from "../../../../Components/Common/SearchBox";
import Segments from "../../../../Components/Common/Segments";
import { fromNow } from "../../../../helpers/format";
import {
  BTN_DARK,
  BTN_GHOST,
  BTN_LIGHT,
  PANEL,
  SELECT_SM,
  TAB_OFF,
  TAB_ON,
  plural,
} from "../../../../helpers/ui";
import { useData } from "../../../../hooks/useData";
import MediaViewer from "./MediaViewer";
import StoragePlaces from "./StoragePlaces";
import UploadMedia from "./UploadMedia";
import {
  PLACES,
  PROVIDERS,
  durationOf,
  nameOf,
  placeOf,
  providerOf,
  sizeOf,
  srcOf,
} from "./mediaHelpers";

const PAGE = 40; // files shown before "Show more"
const TOP_TAGS = 12;

// The small picture of a file; a plain icon when it can't be shown.
const Thumb = ({ item }) => {
  const [isBroken, setIsBroken] = useState(false);
  const Icon = item.kind === "video" ? LuFilm : LuImage;
  if (isBroken) {
    return (
      <span className="grid h-full w-full place-items-center bg-[#F3F6F4] text-slate-400">
        <Icon size={28} aria-hidden="true" />
      </span>
    );
  }
  return (
    <img
      src={srcOf(item)}
      alt=""
      loading="lazy"
      onError={() => setIsBroken(true)}
      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
    />
  );
};

const Card = ({ item, onOpen }) => {
  const provider = providerOf(item.provider);
  const place = placeOf(item.place);
  const name = nameOf(item);
  return (
    <li data-media={item.kind} className={`${PANEL} group overflow-hidden p-0`}>
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Open ${item.kind === "video" ? "the video" : "the photo"}: ${name}`}
        className="relative block aspect-square w-full overflow-hidden bg-slate-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#00bf63]/40"
      >
        <Thumb item={item} />
        <span className="absolute left-2 top-2 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-bold text-[#0B1F14] shadow-sm">
          <span
            className={`h-1.5 w-1.5 rounded-full ${provider.dot}`}
            aria-hidden="true"
          />
          {provider.name}
        </span>
        {item.kind === "video" && (
          <span className="absolute inset-0 grid place-items-center">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-black/55 text-white ring-2 ring-white/70 backdrop-blur transition group-hover:scale-110">
              <LuPlay size={18} aria-hidden="true" className="ms-0.5" />
            </span>
          </span>
        )}
        {item.kind === "video" && item.duration > 0 && (
          <span className="absolute bottom-2 right-2 rounded-md bg-black/65 px-1.5 py-0.5 text-[11px] font-bold text-white">
            {durationOf(item.duration)}
          </span>
        )}
        {item.usedIn && (
          <span className="absolute bottom-2 left-2 rounded-full bg-[#17603D] px-2 py-0.5 text-[11px] font-bold text-white shadow">
            In use
          </span>
        )}
      </button>
      <div className="px-3 pb-3 pt-2.5">
        <p
          className="truncate text-sm font-semibold text-slate-800"
          title={name}
        >
          {name}
        </p>
        <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-slate-500">
          <span aria-hidden="true">{place.emoji}</span>
          <span className="truncate">{`${place.label} · ${sizeOf(item.size)} · ${fromNow(item.createdAt)}`}</span>
        </p>
      </div>
    </li>
  );
};

// Every photo and video of the app: where it is kept, where it is used, its
// tags, and how full each storage place is. Only for admins.
const Media = () => {
  const { data, error, load } = useData("/media");
  const [check, setCheck] = useState(0); // a new number asks Cloudinary again
  const storage = useData(
    `/media/storage${check ? `?fresh=1&n=${check}` : ""}`
  );
  const [kind, setKind] = useState("all");
  const [place, setPlace] = useState("");
  const [provider, setProvider] = useState("");
  const [use, setUse] = useState("");
  const [tag, setTag] = useState("");
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const [openName, setOpenName] = useState(null); // the filename stays the same
  const [isUploading, setIsUploading] = useState(false);

  const all = useMemo(() => data || [], [data]);
  const photos = all.filter((item) => item.kind === "image").length;
  const videos = all.length - photos;
  const total = all.reduce((sum, item) => sum + (item.size || 0), 0);
  const topTags = useMemo(() => {
    const counts = new Map();
    all.forEach((item) =>
      item.tags.forEach((name) => counts.set(name, (counts.get(name) || 0) + 1))
    );
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, TOP_TAGS);
  }, [all]);

  const words = search.trim().toLowerCase();
  const shown = all.filter(
    (item) =>
      (kind === "all" || item.kind === kind) &&
      (!place || item.place === place) &&
      (!provider || item.provider === provider) &&
      (!use || (use === "used") === !!item.usedIn) &&
      (!tag || item.tags.includes(tag)) &&
      (!words ||
        [
          item.originalname,
          item.filename,
          item.usedIn?.label,
          item.owner?.name,
          ...item.tags,
        ].some((text) => text?.toLowerCase().includes(words)))
  );
  const isFiltered = kind !== "all" || place || provider || use || tag || words;
  const clearFilters = () => {
    setKind("all");
    setPlace("");
    setProvider("");
    setUse("");
    setTag("");
    setSearch("");
  };

  const position = shown.findIndex((item) => item.filename === openName);
  const opened = position >= 0 ? shown[position] : null;
  const move = useCallback(
    (step) => {
      if (position < 0 || !shown.length) return;
      const next = shown[(position + step + shown.length) % shown.length];
      setOpenName(next.filename);
      setLimit((old) =>
        Math.max(old, ((position + step + shown.length) % shown.length) + 1)
      );
    },
    [position, shown]
  );
  const closeViewer = useCallback(() => setOpenName(null), []);
  const loadStorage = storage.load;
  const reload = useCallback(() => {
    load();
    loadStorage();
  }, [load, loadStorage]);

  return (
    <div className="space-y-5">
      <PageHead
        title="Media"
        note="Every photo and video of the app and the dashboard: where it is kept, where it is used, and its tags."
        chips={[
          { label: plural(all.length, "file"), Icon: LuLayers },
          { label: plural(photos, "photo"), Icon: LuImage },
          { label: plural(videos, "video"), Icon: LuFilm },
          { label: `${sizeOf(total)} in all`, Icon: LuHardDrive },
        ]}
      >
        <button
          type="button"
          onClick={() => setIsUploading(true)}
          className={BTN_DARK}
        >
          <LuUploadCloud size={16} aria-hidden="true" />
          Upload
        </button>
      </PageHead>

      <StoragePlaces
        report={storage.data}
        error={storage.error}
        onRefresh={async () => setCheck(Date.now())}
        onSaved={storage.load}
      />

      <section aria-labelledby="h-files" className={`${PANEL} p-4 sm:p-5`}>
        <h3 id="h-files" className="sr-only">
          Files
        </h3>
        <div className="flex flex-wrap items-center gap-2">
          <Segments
            label="Type"
            value={kind}
            onChange={(value) => {
              setKind(value);
              setLimit(PAGE);
            }}
            items={[
              { key: "all", label: "All", count: all.length },
              { key: "image", label: "Photos", count: photos, Icon: LuImage },
              { key: "video", label: "Videos", count: videos, Icon: LuFilm },
            ]}
          />
          <Dropdown
            name="place"
            value={place}
            onChange={(e) => setPlace(e.target.value)}
            aria-label="Used in"
            className={`${SELECT_SM} w-[170px]`}
          >
            <option value="">All places</option>
            {PLACES.map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </Dropdown>
          <Dropdown
            name="provider"
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
            aria-label="Kept in"
            className={`${SELECT_SM} w-[160px]`}
          >
            <option value="">All storage</option>
            {Object.entries(PROVIDERS).map(([key, item]) => (
              <option key={key} value={key}>
                {item.name}
              </option>
            ))}
          </Dropdown>
          <Dropdown
            name="use"
            value={use}
            onChange={(e) => setUse(e.target.value)}
            aria-label="In use"
            className={`${SELECT_SM} w-[140px]`}
          >
            <option value="">Used or not</option>
            <option value="used">In use</option>
            <option value="free">Not used</option>
          </Dropdown>
          <SearchBox
            value={search}
            onChange={setSearch}
            placeholder="Search name, tag or person"
            className="min-w-[220px] flex-1"
          />
        </div>

        {topTags.length > 0 && (
          <div
            role="group"
            aria-label="Tags"
            className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1"
          >
            {topTags.map(([name, count]) => (
              <button
                key={name}
                type="button"
                aria-pressed={tag === name}
                onClick={() => setTag(tag === name ? "" : name)}
                className={`${tag === name ? TAB_ON : TAB_OFF} h-8 px-3 text-xs`}
              >
                {`#${name}`}
                <span className="opacity-70">{count}</span>
              </button>
            ))}
          </div>
        )}

        <div className="mt-4">
          {!shown.length ? (
            <EmptyState
              Icon={isFiltered ? LuFolderOpen : LuUploadCloud}
              title={
                error ||
                (!data
                  ? "Loading..."
                  : isFiltered
                    ? "Nothing matches these filters"
                    : "No files yet")
              }
              note={
                data && !isFiltered
                  ? "Upload photos or videos, or add photos in the gallery, newsfeed and teachers pages."
                  : ""
              }
            >
              {data && isFiltered && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className={BTN_LIGHT}
                >
                  Clear filters
                </button>
              )}
            </EmptyState>
          ) : (
            <>
              <p className="mb-3 text-xs text-slate-500" aria-live="polite">
                {isFiltered
                  ? `${plural(shown.length, "file")} found`
                  : `Newest first · ${plural(shown.length, "file")}`}
                {isFiltered && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="ms-2 font-semibold text-[#0F7A47] hover:underline"
                  >
                    Clear filters
                  </button>
                )}
              </p>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
                {shown.slice(0, limit).map((item) => (
                  <Card
                    key={item._id}
                    item={item}
                    onOpen={() => setOpenName(item.filename)}
                  />
                ))}
              </ul>
              {shown.length > limit && (
                <div className="mt-4 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setLimit(limit + PAGE)}
                    className={BTN_GHOST}
                  >
                    {`Show more (${shown.length - limit} left)`}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {opened && (
        <MediaViewer
          item={opened}
          position={position}
          count={shown.length}
          onMove={move}
          onClose={closeViewer}
          onChanged={reload}
        />
      )}
      {isUploading && (
        <UploadMedia
          report={storage.data}
          onClose={() => setIsUploading(false)}
          onDone={reload}
        />
      )}
    </div>
  );
};

export default Media;
