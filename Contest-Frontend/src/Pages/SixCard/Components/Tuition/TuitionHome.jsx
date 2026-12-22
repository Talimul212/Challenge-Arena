import { useState } from "react";
import {
  LuClipboardList,
  LuGraduationCap,
  LuSearch,
  LuX,
} from "react-icons/lu";
import TuitionCard from "../../../../Components/Card/TuitionCard";
import ListState from "../../../../Components/Common/ListState";
import Tabs from "../../../../Components/Common/Tabs";
import PageHero from "../../../../Components/Common/PageHero";
import { useList } from "../../../../hooks/useList";
import { openNewPost } from "../../../../helpers/newPost";

const EMPTY = {
  tutors: {
    icon: LuGraduationCap,
    emoji: "🎓",
    title: "No tutors yet",
    text: "Good at a subject? Offer tuition and earn while you study.",
    action: { label: "Offer tuition", onClick: () => openNewPost("tutor") },
  },
  requests: {
    icon: LuClipboardList,
    emoji: "📝",
    title: "No requests yet",
    text: "Students who are looking for a tutor will show up here.",
    action: { label: "Find a tutor", onClick: () => openNewPost("tutorNeed") },
  },
};

const TuitionHome = () => {
  const [tab, setTab] = useState("tutors");
  const [query, setQuery] = useState("");
  const { items, isLoading } = useList("tuitions");
  const tutors = items?.filter((item) => item.kind === "tutor");
  const requests = items?.filter((item) => item.kind === "tutorNeed");
  const list = tab === "tutors" ? tutors : requests;
  const words = query.trim().toLowerCase();
  const shown = list?.filter(
    (item) =>
      !words ||
      `${item.description} ${item.location} ${item.author?.name}`
        .toLowerCase()
        .includes(words),
  );
  const countOf = (some) => (some?.length ? ` · ${some.length}` : "");

  return (
    <div className="mt-2 flex flex-col gap-3">
      <PageHero
        label="Tuition board"
        theme="blue"
        emoji="📚"
        title="Teach, learn and earn near campus"
        text={`🎓 ${tutors?.length || 0} tutor${tutors?.length === 1 ? "" : "s"} · 🙋 ${requests?.length || 0} looking for one`}
      >
        <div className="grid grid-cols-2 gap-2 mt-3.5">
          <button
            type="button"
            onClick={() => openNewPost("tutor")}
            className="h-11 rounded-2xl bg-[#0F7A47] text-white text-[14px] font-semibold active:scale-[0.97] duration-150"
          >
            🎓 Offer tuition
          </button>
          <button
            type="button"
            onClick={() => openNewPost("tutorNeed")}
            className="h-11 rounded-2xl bg-white text-[#13201A] text-[14px] font-semibold shadow-[0_0_0_1px_#DCE5E0] active:scale-[0.97] duration-150"
          >
            🙋 Find a tutor
          </button>
        </div>
      </PageHero>

      <Tabs
        label="Tuition"
        value={tab}
        onChange={setTab}
        options={[
          ["tutors", `Tutors${countOf(tutors)}`],
          ["requests", `Requests${countOf(requests)}`],
        ]}
      />

      {list?.length > 3 && (
        <label className="relative block">
          <LuSearch
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6B7A72]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search subject, area or name"
            aria-label="Search tuition posts"
            className="ui-input !ps-11 !pe-11"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl flex items-center justify-center text-[#5B6B63]"
            >
              <LuX size={18} aria-hidden="true" />
            </button>
          )}
        </label>
      )}

      <ListState isLoading={isLoading} items={list} empty={EMPTY[tab]}>
        <ul
          className="flex flex-col gap-2.5"
          aria-label={tab === "tutors" ? "Tutors" : "Requests"}
        >
          {shown?.map((item) => (
            <TuitionCard key={item._id} item={item} />
          ))}
        </ul>
        {words && !shown?.length && (
          <p className="text-center text-[14px] ui-muted py-6">
            Nothing found for &ldquo;{query.trim()}&rdquo;
          </p>
        )}
      </ListState>
    </div>
  );
};

export default TuitionHome;
