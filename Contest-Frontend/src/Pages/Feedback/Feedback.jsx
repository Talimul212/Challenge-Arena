import { useCallback, useEffect, useRef, useState } from "react";
import PageHero, { HeroStat } from "../../Components/Common/PageHero";
import { send } from "../../features/campus/serviceApi";
import { publicRequest } from "../../requestMethod";
import { timeAgo } from "../../helpers/format";

// Feedback about the app: 1 to 5 stars, a topic and a few words. It goes to
// the Messages page of the dashboard.
const FACES = [
  [1, "😞", "Bad"],
  [2, "🙁", "Not good"],
  [3, "😐", "Okay"],
  [4, "🙂", "Good"],
  [5, "🤩", "Great"],
];
const TOPICS = [
  ["idea", "💡", "Idea"],
  ["problem", "🐞", "Problem"],
  ["praise", "💚", "Praise"],
  ["other", "💬", "Other"],
];
const TOPIC = Object.fromEntries(
  TOPICS.map(([key, emoji, label]) => [key, `${emoji} ${label}`]),
);

const Feedback = () => {
  const [rating, setRating] = useState(0);
  const [topic, setTopic] = useState("idea");
  const [message, setMessage] = useState("");
  const [mine, setMine] = useState(null);
  const [problem, setProblem] = useState("");
  const isSending = useRef(false);

  const loadMine = useCallback(async () => {
    try {
      const res = await publicRequest.get("/feedback");
      setMine(res.data.data || []);
    } catch {
      setMine([]);
    }
  }, []);
  useEffect(() => {
    loadMine();
  }, [loadMine]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating) {
      setProblem("Please choose how you feel, from 😞 to 🤩.");
      return;
    }
    if (isSending.current) return;
    isSending.current = true;
    const sent = await send("post", "/feedback", { rating, topic, message });
    isSending.current = false;
    if (sent) {
      setRating(0);
      setMessage("");
      setProblem("");
      loadMine();
    }
  };

  const face = FACES.find(([value]) => value === rating);

  return (
    <div className="mt-2 flex flex-col gap-3">
      <PageHero
        label="Feedback"
        emoji="⭐"
        theme="amber"
        title="How is the app for you?"
        text="Tell the team what you like and what to make better. They read every one."
      >
        {mine?.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            <HeroStat>📝 Sent {mine.length}</HeroStat>
            <HeroStat>
              👀 Read {mine.filter((item) => item.isSeen).length}
            </HeroStat>
          </div>
        )}
      </PageHero>

      <form
        onSubmit={handleSubmit}
        className="ui-card flex flex-col gap-4"
        noValidate
      >
        <fieldset>
          <legend className="ui-label">How do you feel about the app?</legend>
          <div
            role="radiogroup"
            aria-label="Stars"
            className="grid grid-cols-5 gap-1.5"
          >
            {FACES.map(([value, emoji, label]) => {
              const isOn = rating === value;
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={isOn}
                  aria-label={`${value} of 5: ${label}`}
                  onClick={() => {
                    setRating(value);
                    setProblem("");
                  }}
                  className={`flex flex-col items-center gap-0.5 rounded-2xl py-2 duration-150 active:scale-95 ${
                    isOn ? "bg-[#FFF1DB] ring-2 ring-[#F5B544]" : "bg-[#F6F7F6]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`text-[26px] leading-8 duration-150 ${
                      isOn ? "scale-110" : rating ? "opacity-50" : ""
                    }`}
                  >
                    {emoji}
                  </span>
                  <span className="text-[11px] font-semibold text-[#4F5F57]">
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
          <p
            className="mt-1.5 min-h-[18px] text-[13px] font-semibold"
            aria-live="polite"
          >
            {problem ? (
              <span className="text-[#B42318]">{problem}</span>
            ) : face ? (
              <span className="text-[#9A5B00]">
                {"★".repeat(rating)}
                {"☆".repeat(5 - rating)} · {face[2]}
              </span>
            ) : null}
          </p>
        </fieldset>

        <fieldset>
          <legend className="ui-label">What is it about?</legend>
          <div
            role="radiogroup"
            aria-label="Topic"
            className="flex flex-wrap gap-1.5"
          >
            {TOPICS.map(([key, emoji, label]) => (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={topic === key}
                onClick={() => setTopic(key)}
                className={`min-h-[36px] px-3.5 rounded-full text-[13px] font-semibold duration-150 active:scale-[0.97] ${
                  topic === key
                    ? "bg-[#0F7A47] text-white"
                    : "bg-[#F0F2F1] text-[#2B3A33]"
                }`}
              >
                {emoji} {label}
              </button>
            ))}
          </div>
        </fieldset>

        <div>
          <label className="ui-label" htmlFor="feedback-text">
            A few words (you can skip this)
          </label>
          <textarea
            id="feedback-text"
            className="ui-input !h-auto min-h-[110px] py-3"
            rows="4"
            maxLength={2000}
            placeholder="What should we keep, fix or add?"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </div>

        <button type="submit" className="ui-btn w-full">
          Send feedback
        </button>
      </form>

      {mine?.length > 0 && (
        <section aria-label="Your feedback" className="flex flex-col gap-2">
          <h3 className="px-1 text-[15px] font-bold text-[#13201A]">
            Your feedback
          </h3>
          <ul className="flex flex-col gap-2">
            {mine.map((item) => (
              <li
                key={item._id}
                className="ui-card !p-3.5 border-l-4 border-[#F5B544]"
              >
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px]">
                  <span
                    className="font-bold text-[#E59A0B] tracking-wide"
                    aria-label={`${item.rating} of 5 stars`}
                  >
                    {"★".repeat(item.rating)}
                    {"☆".repeat(5 - item.rating)}
                  </span>
                  <span className="text-[#4F5F57]">
                    {TOPIC[item.topic] || TOPIC.other}
                  </span>
                  <span className="text-[#8A968F]">
                    · {timeAgo(item.createdAt)}
                  </span>
                  <span
                    className={`ms-auto rounded-full px-2 py-0.5 font-semibold ${
                      item.isSeen
                        ? "bg-[#E7F8EF] text-[#00703B]"
                        : "bg-[#F0F2F1] text-[#66766E]"
                    }`}
                  >
                    {item.isSeen ? "👀 Read by the team" : "📨 Sent"}
                  </span>
                </p>
                <p className="mt-1.5 text-[14px] leading-5 text-[#2B3A33] whitespace-pre-wrap break-words">
                  {item.message}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};

export default Feedback;
