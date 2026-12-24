/* eslint-disable react/prop-types */
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  LuMic,
  LuMicOff,
  LuPhone,
  LuPhoneOff,
  LuSwitchCamera,
  LuVideo,
  LuVideoOff,
} from "react-icons/lu";
import Avatar from "../Common/Avatar";
import {
  acceptCall,
  declineCall,
  getCallState,
  hangUp,
  subscribeCall,
  switchCamera,
  toggleCamera,
  toggleMute,
  watchCalls,
} from "../../helpers/callEngine";

// A <video> or <audio> that plays a live stream.
const Live = ({ stream, as: Tag = "video", muted = false, className = "" }) => {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current && ref.current.srcObject !== stream) {
      ref.current.srcObject = stream || null;
    }
  }, [stream]);
  return (
    <Tag ref={ref} autoPlay playsInline muted={muted} className={className} />
  );
};

const Timer = ({ since }) => {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const seconds = Math.max(0, Math.floor((now - since) / 1000));
  return (
    <span className="tabular-nums">
      {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
    </span>
  );
};

// A round button with a word under it.
const Round = ({ label, onClick, tone = "glass", isOn = false, children }) => {
  const look = {
    glass: isOn
      ? "bg-white text-[#0B2A1B]"
      : "bg-white/15 text-white hover:bg-white/25",
    red: "bg-[#E5484D] text-white hover:bg-[#D93D42]",
    green: "bg-[#22C55E] text-white hover:bg-[#16A34A] ui-bounce",
  }[tone];
  return (
    <span className="flex flex-col items-center gap-1.5">
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        aria-pressed={tone === "glass" ? isOn : undefined}
        className={`w-16 h-16 rounded-full grid place-items-center duration-200 active:scale-95 ${look}`}
      >
        {children}
      </button>
      <span className="text-[12px] font-medium text-white/80">{label}</span>
    </span>
  );
};

// The whole-screen call: who, how long, and the buttons.
const CallScreen = ({ call }) => {
  const isVideo = call.kind === "video";
  const isIncoming = call.phase === "incoming";
  const isEnded = call.phase === "ended";
  const showsRemote = isVideo && call.hasRemoteVideo && call.phase === "active";
  // While calling, a video call shows this phone's camera on the whole screen.
  const showsSelfBig =
    isVideo && !showsRemote && call.localStream && !isEnded && !call.cameraOff;
  const isWaiting = ["outgoing", "incoming", "connecting"].includes(call.phase);

  useEffect(() => {
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = before;
    };
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${isVideo ? "Video" : "Audio"} call with ${call.peer?.name || "a student"}`}
      className="fixed inset-0 z-[200] text-white bg-[#0B2A1B] flex flex-col"
      style={{
        background:
          "radial-gradient(120% 80% at 50% 0%, #1B7A4C 0%, #0B2A1B 60%, #06170F 100%)",
      }}
    >
      {/* the other person's video, or this phone's camera while calling */}
      {showsRemote && (
        <Live
          stream={call.remoteStream}
          className="absolute inset-0 w-full h-full object-cover bg-black"
        />
      )}
      {showsSelfBig && (
        <Live
          stream={call.localStream}
          muted
          className={`absolute inset-0 w-full h-full object-cover bg-black ${
            call.facing === "user" ? "-scale-x-100" : ""
          }`}
        />
      )}
      {(showsRemote || showsSelfBig) && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/60"
        />
      )}
      {/* the sound of an audio call (a video plays its own sound) */}
      {!showsRemote && call.remoteStream && (
        <Live stream={call.remoteStream} as="audio" />
      )}

      <div className="relative flex-1 flex flex-col items-center px-6 pt-[max(48px,env(safe-area-inset-top))] text-center">
        <p className="text-[12px] font-semibold tracking-wide uppercase text-white/70">
          {isVideo ? "🎥 Video call" : "📞 Audio call"}
        </p>
        {!showsRemote && !showsSelfBig && (
          <span className="relative mt-10 mb-6">
            {isWaiting && (
              <>
                <span className="absolute inset-0 rounded-full bg-white/15 animate-ping" />
                <span className="absolute -inset-3 rounded-full ring-2 ring-white/15" />
              </>
            )}
            <Avatar
              person={call.peer}
              className="relative w-32 h-32 rounded-full ring-4 ring-white/25"
            />
          </span>
        )}
        <h2
          className={`text-[26px] font-bold leading-8 drop-shadow ${
            showsRemote || showsSelfBig ? "mt-3" : ""
          }`}
        >
          {call.peer?.name || "A student"}
        </h2>
        <p
          className="mt-1 text-[15px] text-white/85 drop-shadow"
          aria-live="polite"
        >
          {call.phase === "active" && call.startedAt && !call.note ? (
            <Timer since={call.startedAt} />
          ) : isIncoming ? (
            `${call.note} · wants to talk`
          ) : (
            call.note
          )}
        </p>
      </div>

      {/* this phone's camera, small, during a video call */}
      {showsRemote && call.localStream && !call.cameraOff && (
        <Live
          stream={call.localStream}
          muted
          className={`absolute right-4 bottom-40 w-28 h-40 rounded-2xl object-cover bg-black ring-2 ring-white/40 shadow-xl ${
            call.facing === "user" ? "-scale-x-100" : ""
          }`}
        />
      )}

      {!isEnded && (
        <div className="relative pb-[max(36px,env(safe-area-inset-bottom))] px-6">
          {isIncoming ? (
            <div className="flex justify-around max-w-xs mx-auto">
              <Round label="Decline" tone="red" onClick={declineCall}>
                <LuPhoneOff size={26} aria-hidden="true" />
              </Round>
              <Round label="Answer" tone="green" onClick={acceptCall}>
                {isVideo ? (
                  <LuVideo size={26} aria-hidden="true" />
                ) : (
                  <LuPhone size={26} aria-hidden="true" />
                )}
              </Round>
            </div>
          ) : (
            <div className="flex justify-center gap-5 flex-wrap">
              <Round
                label={call.muted ? "Unmute" : "Mute"}
                isOn={call.muted}
                onClick={toggleMute}
              >
                {call.muted ? (
                  <LuMicOff size={24} aria-hidden="true" />
                ) : (
                  <LuMic size={24} aria-hidden="true" />
                )}
              </Round>
              {isVideo && (
                <Round
                  label={call.cameraOff ? "Camera on" : "Camera off"}
                  isOn={call.cameraOff}
                  onClick={toggleCamera}
                >
                  {call.cameraOff ? (
                    <LuVideoOff size={24} aria-hidden="true" />
                  ) : (
                    <LuVideo size={24} aria-hidden="true" />
                  )}
                </Round>
              )}
              {isVideo && (
                <Round label="Flip" onClick={switchCamera}>
                  <LuSwitchCamera size={24} aria-hidden="true" />
                </Round>
              )}
              <Round label="End" tone="red" onClick={() => hangUp()}>
                <LuPhoneOff size={26} aria-hidden="true" />
              </Round>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// On every page: the call screen when there is a call.
const CallLayer = () => {
  const call = useSyncExternalStore(subscribeCall, getCallState);
  useEffect(() => watchCalls(), []);
  if (call.phase === "idle") return null;
  return <CallScreen call={call} />;
};

export default CallLayer;
