import { useSelector } from "react-redux";
import ChatCard from "../../../../Components/Card/ChatCard";
import ListState from "../../../../Components/Common/ListState";
import { useList } from "../../../../hooks/useList";

const Messages = () => {
  const { currentUser } = useSelector((state) => state?.auth);
  const { items, isLoading } = useList("chats");
  return (
    <div className="mt-4 pb-20">
      <ListState isLoading={isLoading} items={items} empty="No messages yet">
        {items?.map((chat) => (
          <ChatCard key={chat._id} chat={chat} myId={currentUser?._id} />
        ))}
      </ListState>
      <p className="text-center text-xs text-gray-400">
        Open Classmate to send a message to one student.
      </p>
    </div>
  );
};

export default Messages;
