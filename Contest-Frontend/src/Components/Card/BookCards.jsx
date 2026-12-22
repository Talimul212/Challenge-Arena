/* eslint-disable react/prop-types */
/* eslint-disable react-refresh/only-export-components */
import { Link } from "react-router-dom";
import { imageUrl } from "../../helpers/imageUrl";
import { timeAgo } from "../../helpers/format";

export const adPrice = ({ option, price }) =>
  option === "Sell" ? `৳ ${price}` : option;

// A tag on the photo for free and swap ads.
const TAGS = {
  Donate: ["🎁 Free", "bg-[#E0569A]"],
  Exchange: ["🔄 Swap", "bg-[#2E8BD8]"],
};
const isNew = (ad) => Date.now() - new Date(ad.createdAt) < 2 * 864e5;

// The ads of one department, two in a row.
const BookCards = ({ department, books }) => (
  <section className="w-full mt-2" aria-label={`Department of ${department}`}>
    <h2 className="text-[16px] font-bold mb-2.5 px-1 flex items-center gap-2">
      🏛️ {department}
      <span className="text-[12px] font-semibold ui-muted bg-white rounded-full px-2 py-0.5">
        {books.length} ad{books.length === 1 ? "" : "s"}
      </span>
    </h2>
    <div className="grid grid-cols-2 gap-3">
      {books.map((book) => {
        const tag = TAGS[book.option];
        return (
          <Link
            key={book._id}
            to={`/booksDetalis/${book._id}`}
            className="bg-white rounded-[20px] overflow-hidden shadow-[0_1px_2px_rgba(19,32,26,0.06)] min-w-0 active:scale-[0.98] duration-150"
          >
            <span className="relative block">
              <img
                src={imageUrl(book.photoURL)}
                alt={book.title}
                loading="lazy"
                className="w-full aspect-square object-cover bg-[#E3E9E6]"
              />
              {tag && (
                <span
                  className={`absolute left-2 top-2 text-[11px] font-bold text-white rounded-full px-2 py-0.5 ${tag[1]}`}
                >
                  {tag[0]}
                </span>
              )}
              {isNew(book) && (
                <span className="absolute right-2 top-2 text-[11px] font-bold text-[#B4236C] bg-white/95 rounded-full px-2 py-0.5">
                  ✨ New
                </span>
              )}
            </span>
            <div className="p-3">
              <p className="text-[15px] font-bold text-[#00703B]">
                {adPrice(book)}
              </p>
              <h3
                className="text-[14px] font-semibold truncate"
                title={book.title}
              >
                {book.title}
              </h3>
              <p className="text-[12px] ui-muted truncate mt-0.5">
                {book.author?.name || "Former student"} ·{" "}
                {timeAgo(book.createdAt)}
              </p>
            </div>
          </Link>
        );
      })}
    </div>
  </section>
);

export default BookCards;
