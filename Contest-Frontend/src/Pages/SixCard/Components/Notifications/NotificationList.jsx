import { Link } from "react-router-dom";
import { IoMdNotifications } from "react-icons/io";
import ListState from "../../../../Components/Common/ListState";
import { dateTime } from "../../../../helpers/format";
import { useList } from "../../../../hooks/useList";

const NotificationList = () => {
  const { items, isLoading } = useList("notifications");
  return (
    <div className="mt-4 pb-20">
      <ListState
        isLoading={isLoading}
        items={items}
        empty="No notifications yet"
      >
        {items?.map((item) => (
          <Link key={item._id} to={item.link || "/buI/notifications"}>
            <div className="p-3 rounded-lg flex gap-4 items-center bg-white shadow border-[1px] mb-3">
              <IoMdNotifications className="text-[#00bf63] text-2xl shrink-0" />
              <div className="min-w-0">
                <p className="text-sm break-words">{item.text}</p>
                <p className="text-xs text-gray-400">
                  {dateTime(item.createdAt)}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </ListState>
    </div>
  );
};

export default NotificationList;
