import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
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

  useEffect(
    () =>
      onRealtime("post", ({ author }) => {
        if (author !== currentUser?._id) setHasNew(true);
      }),
    [currentUser?._id]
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
    <div className="mt-4 pb-20">
      {hasNew && (
        <button
          onClick={showNew}
          className="fixed z-50 top-16 left-1/2 -translate-x-1/2 bg-[#00bf63] text-white text-sm px-5 py-1 rounded-full shadow"
        >
          New posts
        </button>
      )}
      <ListState
        isLoading={isLoading}
        items={items}
        empty="No posts yet. Tap + to write the first one."
      >
        {items?.map((post) => (
          <PostCard
            key={post._id}
            post={post}
            isMine={post.author?._id === currentUser?._id}
          />
        ))}
        {items?.length >= PAGE && !isEnd && (
          <button
            onClick={showOlder}
            disabled={isLoadingMore}
            className="block mx-auto text-sm text-[#00bf63]"
          >
            {isLoadingMore ? "Loading..." : "Show older posts"}
          </button>
        )}
      </ListState>
    </div>
  );
};

export default Newsfeed;
