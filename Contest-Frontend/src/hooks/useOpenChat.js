import { useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { send } from "../features/campus/serviceApi";

// Opens the chat with another student.
export const useOpenChat = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isOpening = useRef(false);
  return async (userId) => {
    if (isOpening.current) return;
    isOpening.current = true;
    const chat = await send("post", "/chats/direct", { userId });
    isOpening.current = false;
    if (chat) navigate(`/chatBox/${chat._id}`, { state: { from: pathname } });
  };
};
