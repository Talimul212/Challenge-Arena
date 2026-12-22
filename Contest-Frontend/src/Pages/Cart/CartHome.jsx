import { useState } from "react";
import { Link } from "react-router-dom";
import { LuPlus, LuSearch, LuShoppingBag, LuX } from "react-icons/lu";
import BookCards from "../../Components/Card/BookCards";
import ListState from "../../Components/Common/ListState";
import PageHero, { HeroStat } from "../../Components/Common/PageHero";
import FilterSlider, {
  categoryName,
} from "../../Components/Slider/FilterSlider";
import { useList } from "../../hooks/useList";
import { shortDepartment } from "../../helpers/format";

const CartHome = () => {
  const { items, isLoading } = useList("ads");
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const words = query.trim().toLowerCase();
  const ads = items?.filter(
    (ad) =>
      (!category || ad.category === category) &&
      (!words ||
        `${ad.title} ${ad.description} ${categoryName(ad.category)}`
          .toLowerCase()
          .includes(words)),
  );
  const counts = {};
  items?.forEach((ad) => {
    counts[ad.category] = (counts[ad.category] || 0) + 1;
  });
  const free = items?.filter((ad) => ad.option !== "Sell").length || 0;
  const departments = {};
  ads?.forEach((ad) => {
    const name = shortDepartment(ad.department);
    (departments[name] = departments[name] || []).push(ad);
  });
  return (
    <div className="w-full max-w-xl mx-auto px-4 pb-28 mt-1 flex flex-col gap-3">
      <PageHero
        label="Campus market"
        theme="pink"
        emoji="🛍️"
        title="Buy, sell or swap with students"
        text="Old books, phones, notes and more. Cheaper, closer, friendlier."
      >
        <div className="flex flex-wrap gap-2 mt-3">
          <HeroStat>🏷️ {items?.length || 0} ads</HeroStat>
          {free > 0 && <HeroStat>🎁 {free} free or swap</HeroStat>}
        </div>
      </PageHero>

      {items?.length > 4 && (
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
            placeholder="Search books, phones..."
            aria-label="Search ads"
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

      <FilterSlider
        selected={category}
        onSelect={setCategory}
        counts={counts}
      />
      <ListState
        isLoading={isLoading}
        items={ads}
        empty={{
          icon: LuShoppingBag,
          emoji: "🛍️",
          title: words ? "Nothing found" : "No ads yet",
          text: words
            ? `No ad matches "${query.trim()}". Try another word.`
            : category
              ? "Nothing here in this category. Try another one."
              : "Have old books or a gadget you don't use? Sell it here.",
          action: !category &&
            !words && { label: "Post an ad", to: "/adsForm" },
        }}
      />
      {Object.keys(departments).map((department) => (
        <BookCards
          key={department}
          department={department}
          books={departments[department]}
        />
      ))}
      <Link
        to="/adsForm"
        aria-label="New ad"
        className="fixed z-50 right-4 bottom-[104px] md:bottom-8 h-14 ps-4 pe-5 rounded-2xl bg-[#0F7A47] text-white font-semibold flex items-center gap-2 shadow-[0_8px_20px_rgba(15,122,71,0.35)]"
      >
        <LuPlus size={22} aria-hidden="true" /> Sell
      </Link>
    </div>
  );
};

export default CartHome;
