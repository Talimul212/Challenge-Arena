import { vercel } from "./api";

// One live connection for the whole app. Messages are sent with normal
// requests; the server uses this connection to tell the app about new ones.
const listeners = {
  message: new Set(),
  notification: new Set(),
  post: new Set(),
  connect: new Set(),
  messageUpdate: new Set(), // a chat message was edited, deleted or got a reaction
  slides: new Set(), // the home slider changed in the dashboard
  game: new Set(), // an online match changed
  gameInvite: new Set(), // someone wants to play
  call: new Set(), // a call rings, was answered or ended
};
let socket = null;
let isWanted = false;

const tell = (event, data) =>
  listeners[event].forEach((listener) => listener(data));

// Tells this app's own listeners, e.g. when the pulse check finds a change
// that the live connection missed.
export const announce = (event, data) => tell(event, data);

// Returns a function that stops listening.
export const onRealtime = (event, listener) => {
  listeners[event].add(listener);
  return () => listeners[event].delete(listener);
};

export const isLive = () => socket?.connected === true;

export const connectRealtime = async () => {
  if (isWanted) return;
  isWanted = true;
  const { io } = await import("socket.io-client");
  if (!isWanted || socket) return; // logged out while loading
  const current = io(vercel, {
    transports: ["websocket"], // the only one that Vercel supports
    auth: (give) => give({ token: localStorage.getItem("token") }),
    reconnectionDelayMax: 15000,
  });
  socket = current;
  Object.keys(listeners).forEach((event) =>
    current.on(event, (data) => tell(event, data)),
  );
  // A message from the dashboard (admin, staff or a teacher) is a message too.
  current.on("staffMessage", (data) => tell("message", data));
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

export const disconnectRealtime = () => {
  isWanted = false;
  socket?.disconnect();
  socket = null;
};
