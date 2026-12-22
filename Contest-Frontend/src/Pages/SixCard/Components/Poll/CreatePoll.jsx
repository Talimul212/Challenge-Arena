import { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { LuArrowRight, LuPlus, LuX } from "react-icons/lu";
import {
  Button,
  FormField,
  Input,
  TuitionForm,
} from "../../../../Components/Form/TuitonForm";
import Avatar from "../../../../Components/Common/Avatar";
import PageHero from "../../../../Components/Common/PageHero";
import { addItem } from "../../../../features/campus/serviceApi";
import { useList } from "../../../../hooks/useList";
import { shortCount } from "../../../../helpers/format";

const MAX_OPTIONS = 6;
const LETTERS = "ABCDEF";
const IDEAS = [
  "Best day for the study circle? 📚",
  "Where should our batch tour go? 🚌",
  "Which topic should we revise first? 🧠",
  "Tea or coffee in the break? ☕",
];
const COLORS = [
  "#1FB36B",
  "#2E8BD8",
  "#E0569A",
  "#F5A524",
  "#7C5CE0",
  "#14A3A3",
];

// The polls I posted, with how the voting goes.
const MyPolls = () => {
  const { currentUser } = useSelector((state) => state?.auth);
  const { items } = useList("posts");
  const navigate = useNavigate();
  const polls = (items || []).filter(
    (post) => post.kind === "poll" && post.author?._id === currentUser?._id,
  );
  if (!polls.length) return null;
  return (
    <section aria-label="Your polls" className="mt-1">
      <h2 className="text-[16px] font-bold px-1 mb-2">📊 Your polls</h2>
      <ul className="flex flex-col gap-2">
        {polls.slice(0, 5).map((poll) => {
          const total = poll.options.reduce((sum, { votes }) => sum + votes, 0);
          const top = [...poll.options].sort((a, b) => b.votes - a.votes)[0];
          return (
            <li key={poll._id}>
              <button
                type="button"
                onClick={() =>
                  navigate("/buI/newsfeed", { state: { focus: poll._id } })
                }
                className="w-full ui-card !p-3.5 flex items-center gap-3 text-left active:scale-[0.99] duration-150"
              >
                <span
                  className="w-11 h-11 shrink-0 rounded-2xl bg-[#F1ECFF] flex items-center justify-center text-[20px]"
                  aria-hidden="true"
                >
                  📊
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-[15px] font-semibold truncate">
                    {poll.text}
                  </span>
                  <span className="block text-[12px] ui-muted truncate">
                    {total
                      ? `${shortCount(total)} vote${total === 1 ? "" : "s"} · 🏆 ${top.text} ${Math.round((top.votes / total) * 100)}%`
                      : "No votes yet · share it with your class"}
                  </span>
                </span>
                <span className="shrink-0 text-[12px] font-semibold text-[#00703B] flex items-center gap-0.5">
                  See <LuArrowRight size={14} aria-hidden="true" />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

const CreatePoll = () => {
  const { currentUser } = useSelector((state) => state?.auth);
  const [text, setText] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const isSending = useRef(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleOption = (index, value) =>
    setOptions(options.map((old, i) => (i === index ? value : old)));
  const removeOption = (index) =>
    setOptions(options.filter((_, i) => i !== index));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSending.current) return;
    isSending.current = true;
    const poll = { kind: "poll", text, options };
    const post = await addItem(dispatch, "posts", poll);
    isSending.current = false;
    if (post) {
      navigate("/buI/newsfeed", { state: { focus: post._id, isNew: true } });
    }
  };

  const filled = options.filter((option) => option.trim());
  const hasPreview = !!(text.trim() || filled.length);

  return (
    <div className="mt-2 flex flex-col gap-3">
      <PageHero
        name="About polls"
        label="Create poll"
        theme="violet"
        emoji="📊"
        title="Ask your campus anything"
        text={
          <>
            Your poll is posted in the <b>Newsfeed</b>. Everyone can tap an
            option to vote, and you see the results live.
          </>
        }
      >
        <Link
          to="/buI/newsfeed"
          className="inline-flex items-center gap-1 mt-3 h-9 px-3.5 rounded-full bg-white text-[13px] font-semibold text-[#5B3FB0] shadow-[0_0_0_1px_#E2DAFB]"
        >
          📰 Open Newsfeed <LuArrowRight size={14} aria-hidden="true" />
        </Link>
      </PageHero>

      <div className="ui-card">
        <TuitionForm onSubmit={handleSubmit}>
          <FormField>
            <label className="ui-label" htmlFor="question">
              Your question
            </label>
            <Input
              type="text"
              id="question"
              name="question"
              placeholder="What do you want to ask?"
              maxLength={2000}
              required
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </FormField>
          {!text && (
            <div className="-mt-1 mb-2">
              <p className="text-[12px] font-semibold ui-muted mb-1.5">
                💡 Need an idea? Tap one
              </p>
              <div className="flex flex-wrap gap-1.5">
                {IDEAS.map((idea) => (
                  <button
                    key={idea}
                    type="button"
                    onClick={() => setText(idea)}
                    className="min-h-[36px] px-3 rounded-full bg-[#F4F1FF] text-[13px] font-medium text-[#3F2D8A] active:scale-[0.97] duration-150"
                  >
                    {idea}
                  </button>
                ))}
              </div>
            </div>
          )}

          <p className="ui-label mt-2">Options</p>
          {options.map((option, index) => (
            <FormField key={index} className="!flex-row items-center gap-2">
              <span
                className="w-9 h-9 shrink-0 rounded-full text-white text-[14px] font-bold flex items-center justify-center"
                style={{ background: COLORS[index] }}
                aria-hidden="true"
              >
                {LETTERS[index]}
              </span>
              <Input
                type="text"
                aria-label={`Option ${index + 1}`}
                placeholder={`Option ${index + 1}`}
                maxLength={100}
                required={index < 2}
                value={option}
                onChange={(e) => handleOption(index, e.target.value)}
                className="flex-1 min-w-0"
              />
              {index >= 2 && (
                <button
                  type="button"
                  aria-label={`Remove option ${index + 1}`}
                  onClick={() => removeOption(index)}
                  className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-[#5B6B63] hover:bg-[#F4F7F5]"
                >
                  <LuX size={18} aria-hidden="true" />
                </button>
              )}
            </FormField>
          ))}
          {options.length < MAX_OPTIONS && (
            <button
              type="button"
              className="flex items-center justify-center gap-2 w-full min-h-[48px] mt-1 rounded-[14px] border border-dashed border-[#B9C6BF] text-[15px] font-semibold text-[#00703B]"
              onClick={() => setOptions([...options, ""])}
            >
              <LuPlus size={20} aria-hidden="true" /> Add an option
            </button>
          )}

          {hasPreview && (
            <div
              aria-label="Preview"
              className="mt-4 rounded-[20px] border border-[#E3E9E6] bg-[#FAFCFB] p-3.5"
            >
              <p className="text-[12px] font-semibold ui-muted mb-2.5">
                👀 How it will look in the Newsfeed
              </p>
              <div className="flex items-center gap-2.5">
                <Avatar person={currentUser} className="w-9 h-9 rounded-full" />
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold truncate">
                    {currentUser?.name}
                  </p>
                  <p className="text-[12px] ui-muted">Just now · 📊 Poll</p>
                </div>
              </div>
              <p className="text-[15px] font-medium break-words mt-2.5">
                {text || "Your question"}
              </p>
              <div className="mt-2 flex flex-col gap-1.5">
                {options.map((option, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-[#E3E9E6] bg-white px-3 min-h-[40px] py-2 text-[14px] flex items-center justify-between gap-2"
                  >
                    <span
                      className={`break-words min-w-0 ${option.trim() ? "" : "ui-muted"}`}
                    >
                      {option.trim() || `Option ${index + 1}`}
                    </span>
                    <span className="ui-muted">0%</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <Button type="submit">📊 Post poll to Newsfeed</Button>
        </TuitionForm>
      </div>

      <MyPolls />
    </div>
  );
};

export default CreatePoll;
