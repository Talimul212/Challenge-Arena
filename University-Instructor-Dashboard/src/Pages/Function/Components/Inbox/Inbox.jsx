import PageTitle from "../../../../Components/Common/PageTitle";
import RowActions from "../../../../Components/Common/RowActions";
import { dateTime } from "../../../../helpers/format";
import { remove } from "../../../../helpers/send";
import { useSession } from "../../../../hooks/useSession";

// Messages from the Contact page and reported chats of the student app.
const Inbox = () => {
  const { inbox, loadInbox } = useSession();
  const { data, error } = inbox;
  const handleDelete = async (item) => {
    if (await remove(`the message of ${item.name}`, `/inbox/${item._id}`)) {
      loadInbox();
    }
  };
  return (
    <div className="me-6 mb-16">
      <PageTitle title="Messages and Reports:" />
      {!data?.length && (
        <p className="bg-white rounded shadow p-6 text-center text-gray-400">
          {error || (data ? "No messages" : "Loading...")}
        </p>
      )}
      {data?.map((item) => (
        <div
          key={item._id}
          className="bg-white rounded shadow p-4 mb-2 flex justify-between items-start gap-5"
        >
          <div className="min-w-0">
            <p className="font-semibold">
              <span
                className={
                  item.kind === "report" ? "text-[#d33]" : "text-[#00bf63]"
                }
              >
                {item.kind === "report" ? "Report" : "Contact"}:{" "}
              </span>
              {item.name}
              {item.aboutName && ` about ${item.aboutName}`}
            </p>
            <a href={`mailto:${item.email}`} className="text-sm text-[#38b6ff]">
              {item.email}
            </a>
            <p className="mt-1 whitespace-pre-wrap break-words">
              {item.message}
            </p>
            {item.chat?.length > 0 && (
              <div className="border-s-2 border-[#00bf63] ps-3 mt-2 text-sm">
                <p className="text-gray-400">Last messages of the chat</p>
                {item.chat.map((line, index) => (
                  <p key={index} className="break-words">
                    <b>{line.name}:</b> {line.text}
                  </p>
                ))}
              </div>
            )}
            <p className="text-sm text-gray-400 mt-1">
              {dateTime(item.createdAt)}
            </p>
          </div>
          <RowActions className="" onDelete={() => handleDelete(item)} />
        </div>
      ))}
    </div>
  );
};

export default Inbox;
