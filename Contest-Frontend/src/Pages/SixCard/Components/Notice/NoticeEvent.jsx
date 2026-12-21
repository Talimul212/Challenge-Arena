import { IoMdTime } from "react-icons/io";
import ListState from "../../../../Components/Common/ListState";
import { dateTime, shortDate } from "../../../../helpers/format";
import { useList } from "../../../../hooks/useList";

const NoticeEvent = () => {
  const { items, isLoading } = useList("notices");
  return (
    <div className="mt-4 pb-20">
      <ListState isLoading={isLoading} items={items} empty="No notices yet">
        {items?.map((item) => (
          <div key={item._id} className="bg-white mb-4 shadow rounded-md p-4">
            <div className="flex justify-between items-center mb-2">
              <span
                className={`badge p-3 rounded text-white border-none ${
                  item.kind === "event" ? "bg-[#38b6ff]" : "bg-[#00bf63]"
                }`}
              >
                {item.kind === "event" ? "Event" : "Notice"}
              </span>
              <span className="text-xs text-gray-400">
                {shortDate(item.createdAt)}
              </span>
            </div>
            <h3 className="font-bold break-words">{item.title}</h3>
            {item.kind === "event" && item.date && (
              <p className="flex items-center gap-1 text-sm text-red-500">
                <IoMdTime /> {dateTime(item.date)}
              </p>
            )}
            <p className="text-sm text-gray-600 mt-2 whitespace-pre-wrap break-words">
              {item.description}
            </p>
            <p className="text-xs text-gray-400 mt-2">
              {item.department || "For all departments"}
            </p>
          </div>
        ))}
      </ListState>
    </div>
  );
};

export default NoticeEvent;
