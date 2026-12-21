import PageTitle from "../../../../Components/Common/PageTitle";
import RowActions from "../../../../Components/Common/RowActions";
import { vercel } from "../../../../helpers/api";
import { dateTime } from "../../../../helpers/format";
import { remove } from "../../../../helpers/send";
import { useData } from "../../../../hooks/useData";
import { useSession } from "../../../../hooks/useSession";

// The latest posts of the students. The admin can delete a bad one.
const Newsfeed = () => {
  const { role } = useSession();
  const { data, error, load } = useData("/posts");
  const handleDelete = async (post) => {
    const name = `the post of ${post.author?.name || "a former student"}`;
    if (await remove(name, `/posts/${post._id}`)) load();
  };
  return (
    <div className="me-6 mb-16">
      <PageTitle title="Latest Posts of Students:" />
      {!data?.length && (
        <p className="bg-white rounded shadow p-6 text-center text-gray-400">
          {error || (data ? "No posts yet" : "Loading...")}
        </p>
      )}
      {data?.map((post) => (
        <div
          key={post._id}
          className="bg-white rounded shadow p-4 mb-2 flex justify-between items-start gap-5"
        >
          <div className="min-w-0">
            <p className="font-semibold">
              {post.author?.name || "Former student"}
              <span className="text-sm text-gray-400 font-normal ms-3">
                {dateTime(post.createdAt)}
              </span>
            </p>
            <p className="mt-1 whitespace-pre-wrap break-words">{post.text}</p>
            {post.photoURL?.filename && (
              <img
                src={`${vercel}/images/${post.photoURL.filename}`}
                className="h-40 rounded mt-2"
                alt="Post"
              />
            )}
            {post.options?.map((option) => (
              <p key={option.text} className="text-sm">
                {option.text}:{" "}
                <span className="text-[#00bf63]">{option.votes} vote(s)</span>
              </p>
            ))}
            <p className="text-sm text-gray-400 mt-1">
              {post.likes} like(s), {post.comments.length} comment(s)
            </p>
            {post.comments.map((comment, index) => (
              <p key={index} className="text-sm break-words">
                <b>{comment.user?.name || "Former student"}:</b> {comment.text}
              </p>
            ))}
          </div>
          {role === "admin" && (
            <RowActions className="" onDelete={() => handleDelete(post)} />
          )}
        </div>
      ))}
    </div>
  );
};

export default Newsfeed;
