/* eslint-disable react/prop-types */
import { useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { BiLike, BiSolidLike } from "react-icons/bi";
import { BsTrash } from "react-icons/bs";
import { FaRegComment } from "react-icons/fa";
import { RiSendPlane2Fill } from "react-icons/ri";
import Avatar from "../Common/Avatar";
import { dateTime } from "../../helpers/format";
import { imageUrl } from "../../helpers/imageUrl";
import { removeItem, updateItem } from "../../features/campus/serviceApi";

const PostCard = ({ post, isMine }) => {
  const dispatch = useDispatch();
  const [isOpen, setIsOpen] = useState(false); // the comments
  const [text, setText] = useState("");
  const isSending = useRef(false);
  const totalVotes = post.options?.reduce((sum, { votes }) => sum + votes, 0);

  const change = async (method, action, payload) => {
    if (isSending.current) return null;
    isSending.current = true;
    const path = `/posts/${post._id}/${action}`;
    const saved = await updateItem(dispatch, "posts", method, path, payload);
    isSending.current = false;
    return saved;
  };
  const handleComment = async (e) => {
    e.preventDefault();
    if (text.trim() && (await change("post", "comments", { text }))) {
      setText("");
    }
  };

  return (
    <div className="mb-5">
      <div className="card w-auto bg-base-100 shadow rounded">
        <div className="p-3 flex justify-between items-center">
          <div className="gap-4 flex min-w-0">
            <Avatar
              person={post.author}
              className="w-12 rounded-full ring ring-[#00bf63] ring-offset-base-100 ring-offset-[1px]"
            />
            <div className="min-w-0">
              <h3 className="font-bold truncate">
                {post.author?.name || "Former student"}
              </h3>
              <p className="text-xs text-gray-400">
                {dateTime(post.createdAt)}
              </p>
            </div>
          </div>
          {isMine && (
            <button
              aria-label="Delete"
              className="text-gray-400 text-xl"
              onClick={() => removeItem(dispatch, "posts", post._id)}
            >
              <BsTrash />
            </button>
          )}
        </div>
        <p className="px-3 pb-3 whitespace-pre-wrap break-words">{post.text}</p>
        {post.photoURL?.filename && (
          <figure>
            <img
              src={imageUrl(post.photoURL)}
              className="rounded w-full"
              alt="Post"
              loading="lazy"
            />
          </figure>
        )}
        {post.kind === "poll" && (
          <div className="px-3 pb-2">
            {post.options.map((option, index) => {
              const percent = totalVotes
                ? Math.round((option.votes / totalVotes) * 100)
                : 0;
              return (
                <button
                  key={option.text}
                  onClick={() => change("put", "vote", { option: index })}
                  className={`relative overflow-hidden w-full rounded border-[1px] mb-2 px-3 py-2 text-sm flex justify-between ${
                    option.isMine ? "border-[#00bf63] font-bold" : ""
                  }`}
                >
                  <span
                    className="absolute inset-y-0 left-0 bg-[#00bf6326] duration-700"
                    style={{ width: `${percent}%` }}
                  />
                  <span className="relative text-left break-words min-w-0">
                    {option.text}
                  </span>
                  <span className="relative ms-3">{percent}%</span>
                </button>
              );
            })}
            <p className="text-xs text-gray-400">
              {totalVotes} vote{totalVotes === 1 ? "" : "s"}
            </p>
          </div>
        )}
        <div className="flex gap-6 px-3 py-2 border-t-[1px] text-gray-500">
          <button
            aria-label="Like"
            className={`flex items-center gap-2 ${
              post.isLiked ? "text-[#00bf63]" : ""
            }`}
            onClick={() => change("put", "like", { isLiked: !post.isLiked })}
          >
            {post.isLiked ? <BiSolidLike size={20} /> : <BiLike size={20} />}
            {post.likes}
          </button>
          <button
            aria-label="Comments"
            className="flex items-center gap-2"
            onClick={() => setIsOpen(!isOpen)}
          >
            <FaRegComment size={18} />
            {post.comments.length}
          </button>
        </div>
        {isOpen && (
          <div className="px-3 pb-3">
            {post.comments.map((comment, index) => (
              <div key={index} className="flex items-start gap-2 mb-2">
                <Avatar person={comment.user} className="w-8 rounded-full" />
                <div className="bg-[#5f5f5f0f] rounded px-3 py-1 min-w-0">
                  <p className="text-sm font-bold">
                    {comment.user?.name || "Former student"}
                  </p>
                  <p className="text-sm break-words">{comment.text}</p>
                </div>
              </div>
            ))}
            <form className="flex gap-3" onSubmit={handleComment}>
              <input
                type="text"
                aria-label="Comment"
                placeholder="Write a comment"
                autoComplete="off"
                maxLength={500}
                className="flex-1 min-w-0 border-b-[1px] border-black outline-none bg-transparent text-sm py-1"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              <button
                type="submit"
                aria-label="Send comment"
                className="text-[#00bf63] text-xl"
              >
                <RiSendPlane2Fill />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default PostCard;
