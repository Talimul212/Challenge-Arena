/* eslint-disable react/prop-types */
import { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { IoMdArrowBack } from "react-icons/io";
import { PiDotsThreeOutlineVerticalFill } from "react-icons/pi";
import styled from "styled-components";
import { RiSendPlane2Fill } from "react-icons/ri";
import { MdAppBlocking } from "react-icons/md";
import { MdReportOff } from "react-icons/md";
import { GiClosedDoors } from "react-icons/gi";
import { toast } from "react-toastify";
import { InputColor, primaryColor } from "../Color/Color";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { publicRequest } from "../../requestMethod";
import { getErrorMessage } from "../../helpers/errorMessage";
import { dateTime } from "../../helpers/format";
import { isLive, onRealtime } from "../../helpers/realtime";
import { send } from "../../features/campus/serviceApi";
import Avatar from "../Common/Avatar";
import LoaderHub from "../Loader/LoaderHub";

const PAGE = 30; // messages in one page of the server

// An id starts with its time in seconds. Going back a few seconds makes sure
// that no message is missed when two came at the same moment.
const FIRST_ID = "0".repeat(24);
const fewSecondsBefore = (id) => {
  const seconds = Math.max(0, parseInt(id.slice(0, 8), 16) - 5);
  return seconds.toString(16).padStart(8, "0") + "0".repeat(16);
};

const Tuitionchat = ({ id }) => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { currentUser } = useSelector((state) => state?.auth);
  const [isProfileVisible, setIsProfileVisible] = useState(false);
  const [chat, setChat] = useState(null);
  const [messages, setMessages] = useState(null);
  const [hasOlder, setHasOlder] = useState(false);
  const [text, setText] = useState("");
  const draft = useRef(""); // the text now, also between two fast taps
  const queue = useRef(Promise.resolve());
  const write = (value) => {
    draft.current = value;
    setText(value);
  };
  const isLoadingOlder = useRef(false);
  const box = useRef(null);
  const knownIds = useRef(new Set());
  const syncedId = useRef(null); // the server gave everything until here
  const isAtBottom = useRef(true);

  // Adds messages once, in the right order. Returns how many were new.
  const add = useCallback((items) => {
    const fresh = items.filter((item) => !knownIds.current.has(item._id));
    if (!fresh.length) return 0;
    fresh.forEach((item) => knownIds.current.add(item._id));
    setMessages((old) =>
      [...(old || []), ...fresh].sort((a, b) => (a._id < b._id ? -1 : 1))
    );
    return fresh.length;
  }, []);

  const markRead = useCallback(() => {
    if (document.visibilityState === "visible") {
      publicRequest.put(`/chats/${id}/read`).catch(() => {});
    }
  }, [id]);

  // Gets the messages that came while the app was not connected.
  const catchUp = useCallback(async () => {
    if (!syncedId.current || document.visibilityState !== "visible") return;
    try {
      const res = await publicRequest.get(
        `/chats/${id}/messages?after=${fewSecondsBefore(syncedId.current)}`
      );
      const items = res.data.data;
      if (items.length) syncedId.current = items[items.length - 1]._id;
      if (add(items)) markRead();
    } catch (err) {
      // The next try comes in a few seconds.
    }
  }, [id, add, markRead]);

  useEffect(() => {
    let isOpen = true;
    Promise.all([
      publicRequest.get(`/chats/${id}`),
      publicRequest.get(`/chats/${id}/messages`),
    ])
      .then(([info, list]) => {
        if (!isOpen) return;
        const items = list.data.data;
        setChat(info.data.data);
        setMessages((old) => old || []); // a live one can be there already
        add(items);
        syncedId.current = items[items.length - 1]?._id || FIRST_ID;
        setHasOlder(items.length === PAGE);
        markRead();
      })
      .catch((err) => {
        if (!isOpen) return;
        toast.error(getErrorMessage(err));
        navigate("/buI/messages", { replace: true });
      });
    return () => {
      isOpen = false;
    };
  }, [id, navigate, markRead, add]);

  // Live messages. The timer is only a safety net: often when the live
  // connection is down, rarely when it works.
  useEffect(() => {
    const stopMessages = onRealtime("message", (message) => {
      if (message.conversation !== id) return;
      add([message]);
      if (message.sender._id !== currentUser?._id) markRead();
    });
    const stopConnect = onRealtime("connect", catchUp);
    let ticks = 0;
    const timer = setInterval(() => {
      ticks += 1;
      if (!isLive() || ticks % 5 === 0) catchUp();
    }, 4000);
    document.addEventListener("visibilitychange", catchUp);
    return () => {
      stopMessages();
      stopConnect();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", catchUp);
    };
  }, [id, add, catchUp, markRead, currentUser?._id]);

  useEffect(() => {
    if (!messages?.length) return;
    if (isAtBottom.current && box.current) {
      box.current.scrollTop = box.current.scrollHeight;
    }
  }, [messages]);

  const handleScroll = async () => {
    const { scrollTop, scrollHeight, clientHeight } = box.current;
    isAtBottom.current = scrollHeight - scrollTop - clientHeight < 80;
    if (scrollTop > 40 || !hasOlder || isLoadingOlder.current) return;
    isLoadingOlder.current = true;
    try {
      const res = await publicRequest.get(
        `/chats/${id}/messages?before=${messages[0]._id}`
      );
      add(res.data.data);
      setHasOlder(res.data.data.length === PAGE);
      // Stay at the same message, not at the top.
      requestAnimationFrame(() => {
        if (box.current) {
          box.current.scrollTop = box.current.scrollHeight - scrollHeight;
        }
        isLoadingOlder.current = false;
      });
    } catch (err) {
      isLoadingOlder.current = false;
      toast.error(getErrorMessage(err), { toastId: "load-error" });
    }
  };

  const handleProfileClick = () => {
    setIsProfileVisible((prev) => !prev);
  };
  const hanlerBlock = async () => {
    const updated = await send("put", `/chats/${id}/block`, {
      isBlocked: !chat?.isBlockedByMe,
    });
    if (updated) setChat(updated);
    setIsProfileVisible(false);
  };
  const handleReport = async () => {
    const reason = window.prompt("What is the problem?");
    if (reason === null) return;
    await send("post", `/chats/${id}/report`, { reason });
    setIsProfileVisible(false);
  };
  const deliver = async (message) => {
    try {
      const res = await publicRequest.post(`/chats/${id}/messages`, {
        text: message,
      });
      isAtBottom.current = true;
      add([res.data.data]);
    } catch (err) {
      // Give the text back, so the student can try again.
      write([draft.current, message].filter(Boolean).join(" "));
      toast.error(getErrorMessage(err));
    }
  };
  // Messages go out one after the other, so they keep their order.
  const handleTuitons = (e) => {
    e?.preventDefault();
    const message = draft.current.trim();
    if (!message) return;
    write("");
    queue.current = queue.current.then(() => deliver(message));
  };

  return (
    <div className=" bg-slate-300 flex flex-col h-[100dvh]">
      <div className="flex justify-between items-center bg-white mt-2 px-2 shadow pb-3">
        <div className="flex justify-start items-center gap-5 ">
          <Link to={state?.from || "/buI/messages"}>
            <IoMdArrowBack color="gray" />
          </Link>
          <p className="text-black text-lg">{chat?.title}</p>
        </div>
        <PiDotsThreeOutlineVerticalFill
          className=" cursor-pointer  font-semibold"
          onClick={handleProfileClick}
        />
      </div>

      <OposSections isVisible={isProfileVisible}>
        <div className=" flex items-center justify-between py-3 ">
          <div className="flex flex-col gap-2">
            {chat?.kind === "direct" && (
              <ButtonLogOut onClick={hanlerBlock}>
                <MdAppBlocking /> {chat.isBlockedByMe ? "Unblock" : "Block"}
              </ButtonLogOut>
            )}
            <ButtonLogOut onClick={handleReport}>
              <MdReportOff /> Report
            </ButtonLogOut>
            <ButtonLogOut onClick={handleProfileClick}>
              {" "}
              <GiClosedDoors />
              Close
            </ButtonLogOut>
          </div>
        </div>
      </OposSections>

      <div
        ref={box}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-3 py-2"
      >
        {!messages ? (
          <LoaderHub type={"classMate"} />
        ) : messages.length ? (
          messages.map((item) => {
            const isMine = item.sender?._id === currentUser?._id;
            return (
              <div
                key={item._id}
                className={`chat ${isMine ? "chat-end" : "chat-start"}`}
              >
                {!isMine && (
                  <div className="chat-image">
                    <Avatar person={item.sender} className="w-8 rounded-full" />
                  </div>
                )}
                {!isMine && chat?.kind === "class" && (
                  <div className="chat-header text-xs text-gray-600">
                    {item.sender?.name || "Former student"}
                  </div>
                )}
                <div
                  className={`chat-bubble whitespace-pre-wrap break-words ${
                    isMine ? "bg-[#00bf63] text-white" : "bg-white text-black"
                  }`}
                >
                  {item.text}
                </div>
                <div className="chat-footer text-[10px] text-gray-500">
                  {dateTime(item.createdAt)}
                </div>
              </div>
            );
          })
        ) : (
          <p className="text-center text-gray-500 mt-10">
            No messages yet. Say hello!
          </p>
        )}
      </div>

      {chat?.isBlocked ? (
        <p className="bg-white text-center text-gray-500 py-4">
          {chat.isBlockedByMe
            ? "You blocked this student."
            : "You can't send messages in this chat."}
        </p>
      ) : (
        <BottomPostion>
          <TuitionForm onSubmit={handleTuitons}>
            <FormField>
              <Input
                type="text"
                name="message"
                placeholder="Send a  message"
                autoComplete="off"
                maxLength={2000}
                value={text}
                onChange={(e) => write(e.target.value)}
              />
            </FormField>
          </TuitionForm>
          <button
            type="button"
            aria-label="Send"
            onClick={handleTuitons}
            className="bg-[#00bf63] text-white flex justify-center text-2xl mt-[6px] px-3 ms-[-15px] w-[57px]  py-[16px] h-[100%]"
          >
            <RiSendPlane2Fill />
          </button>
        </BottomPostion>
      )}
    </div>
  );
};

// A new key for each chat: nothing of one chat can stay in the next one.
const ChatPage = () => {
  const { id } = useParams();
  return <Tuitionchat key={id} id={id} />;
};

export default ChatPage;

const OposSections = styled.div`
  display: flex;
  position: absolute;
  right: 0px;
  top: 55px;
  z-index: 10;
  width: 260px;

  color: black;
  background-color: #fff;
  border: 1px solid #ccc;
  padding: 7px;
  border-radius: 5px;
  display: ${({ isVisible }) => (isVisible ? "block" : "none")};
  transition: all 0.3s ease;
  transform: ${({ isVisible }) =>
    isVisible ? "translateY(0)" : "translateY(10px)"}; /* Add transformation */
  @media (max-width: 768px) {
    margin-left: -130px;
    width: 130px;
  }
`;

const ButtonLogOut = styled.button`
  display: flex;
  justify-content: start;
  gap: 20px;

  align-items: center;
  border: none;
  outline: none;
  background: none;
  font-size: 15px;
  font-weight: 500;
  color: ${primaryColor};
  cursor: pointer;
  transition: all 0.3s ease;
  &:hover {
    color: black; /* Change text color on hover */
  }
`;
const TuitionForm = styled.form`
  margin-top: 6px;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
`;
const FormField = styled.div`
  display: flex;
  flex-direction: column;
  margin: 0px 0;
  width: auto;
`;

const Input = styled.input`
  padding: 15px;
  outline: 0;
  width: 89vw;
  border: none;
  height: 56px;
  background: ${InputColor};
`;
const BottomPostion = styled.div`
  display: flex;
  justify-content: left;
  align-items: center;
`;
