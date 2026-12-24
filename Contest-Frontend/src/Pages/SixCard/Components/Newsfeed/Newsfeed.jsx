import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { LuNewspaper, LuX } from "react-icons/lu";
import PostCard from "../../../../Components/Card/PostCard";
import ListState from "../../../../Components/Common/ListState";
import { loadList, loadMore } from "../../../../features/campus/serviceApi";
import { onRealtime } from "../../../../helpers/realtime";
import { useList } from "../../../../hooks/useList";

const PAGE = 20; // posts in one page of the server

const Newsfeed = () => {
  const { currentUser } = useSelector((state) => state?.auth);
  const dispatch = useDispatch();
  const { items, isLoading } = useList("posts");
  const [hasNew, setHasNew] = useState(false);
  const [isEnd, setIsEnd] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  // After a new poll, or "See" on Create poll: show that post.
  const { state, pathname } = useLocation();
  const navigate = useNavigate();
  const [focus] = useState(state?.focus);
  const [isNew, setIsNew] = useState(!!state?.isNew);
  const hasFocusPost = !!items?.some((post) => post._id === focus);
  useEffect(() => {
    if (state?.focus) navigate(pathname, { replace: true, state: null });
  }, [state, pathname, navigate]);
  useEffect(() => {
    if (!hasFocusPost) return undefined;
    const timer = setTimeout(
      () =>
        document
          .getElementById(`post-${focus}`)
          ?.scrollIntoView({ behavior: "smooth", block: "start" }),
      150,
    );
    return () => clearTimeout(timer);
  }, [hasFocusPost, focus]);
  useEffect(() => {
    if (!isNew) return undefined;
    const timer = setTimeout(() => setIsNew(false), 7000);
    return () => clearTimeout(timer);
  }, [isNew]);

  useEffect(
    () =>
      onRealtime("post", ({ author }) => {
        if (author !== currentUser?._id) setHasNew(true);
      }),
    [currentUser?._id],
  );

  const showNew = async () => {
    setHasNew(false);
    setIsEnd(false);
    await loadList(dispatch, "posts");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const showOlder = async () => {
    setIsLoadingMore(true);
    const last = items[items.length - 1]._id;
    const count = await loadMore(dispatch, "posts", `/posts?before=${last}`);
    setIsEnd(count < PAGE);
    setIsLoadingMore(false);
  };

  return (
    <div className="mt-2">
      {hasNew && (
        <button
          onClick={showNew}
          className="fixed z-50 top-[72px] left-1/2 min-[769px]:left-[calc(50%+124px)] min-[769px]:top-[84px] -translate-x-1/2 bg-[#0F7A47] text-white text-sm font-semibold px-5 h-10 rounded-full shadow-lg"
        >
          New posts
        </button>
      )}
      {isNew && (
        <div
          role="status"
          className="ui-pop mb-3 rounded-[20px] bg-[#0F7A47] text-white p-3.5 ps-4 flex items-center gap-3"
        >
          <span className="text-[26px] leading-none" aria-hidden="true">
            🎉
          </span>
          <p className="flex-1 min-w-0 text-[14px] leading-5">
            <b className="block text-[15px]">Your poll is live!</b>
            Everyone can see it here and vote now.
          </p>
          <button
            type="button"
            aria-label="Close"
            onClick={() => setIsNew(false)}
            className="w-9 h-9 shrink-0 rounded-full bg-white/15 flex items-center justify-center"
          >
            <LuX size={18} aria-hidden="true" />
          </button>
        </div>
      )}
      <ListState
        isLoading={isLoading}
        items={items}
        empty={{
          icon: LuNewspaper,
          emoji: "✍️",
          title: "No posts yet",
          text: "Be the first! Tap + at the top to share something with your campus.",
        }}
      >
        {items?.map((post) => (
          <PostCard
            key={post._id}
            post={post}
            isMine={post.author?._id === currentUser?._id}
            isFocused={post._id === focus}
          />
        ))}
        {items?.length >= PAGE && !isEnd && (
          <button
            onClick={showOlder}
            disabled={isLoadingMore}
            className="block mx-auto ui-btn-soft !bg-white px-6"
          >
            {isLoadingMore ? "Loading..." : "Show older posts"}
          </button>
        )}
      </ListState>
    </div>
  );
};

export default Newsfeed;
