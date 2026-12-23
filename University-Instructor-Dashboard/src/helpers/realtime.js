import { vercel } from "./api";
import { TOKEN_KEY } from "../requestMethod";

// One live connection for the dashboard. Messages are sent with normal
// requests; the server uses this connection to tell about new ones.
const listeners = {
  staffMessage: new Set(),
  messageUpdate: new Set(), // a message was edited, deleted or got a reaction
  inbox: new Set(), // a new contact message or report
  connect: new Set(),
  chatsChanged: new Set(), // only from this page: the check saw new messages
  deskCheck: new Set(), // only from this page: check the counts again now
};
const LOCAL = ["chatsChanged", "deskCheck"];
let socket = null;
let users = 0;

const tell = (event, data) =>
  listeners[event].forEach((listener) => listener(data));

// Listens to one event while a page needs it. Returns the stop function.
export const onRealtime = (event, listener) => {
  listeners[event].add(listener);
  return () => listeners[event].delete(listener);
};

// Tells this page's listeners, without the server.
export const announce = (event, data) => tell(event, data);

// The first page that needs it opens the connection; the last one closes it.
export const openRealtime = async () => {
  users += 1;
  if (socket) return;
  const { io } = await import("socket.io-client");
  if (socket || users === 0) return;
  const current = io(vercel, {
    transports: ["websocket"], // the only one that Vercel supports
    auth: (give) => give({ token: localStorage.getItem(TOKEN_KEY) }),
    reconnectionDelayMax: 15000,
  });
  socket = current;
  Object.keys(listeners)
    .filter((event) => !LOCAL.includes(event))
    .forEach((event) => current.on(event, (data) => tell(event, data)));
  // The library does not try again after these two, so do it here.
  const tryLater = (delay) =>
    setTimeout(() => socket === current && current.connect(), delay);
  current.on("disconnect", (reason) => {
    if (reason === "io server disconnect") tryLater(1000);
  });
  current.on("connect_error", () => {
    if (!current.active) tryLater(20000);
  });
};

export const closeRealtime = () => {
  users = Math.max(0, users - 1);
  if (users > 0) return;
  socket?.disconnect();
  socket = null;
};

export const isLive = () => socket?.connected === true;
