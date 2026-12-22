import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  LuDroplet,
  LuHeartHandshake,
  LuHeartPulse,
  LuPencil,
} from "react-icons/lu";
import BloodsCard from "../../../../Components/Card/BloodsCard";
import DonorCard from "../../../../Components/Card/DonorCard";
import ListState from "../../../../Components/Common/ListState";
import Tabs from "../../../../Components/Common/Tabs";
import TutorsModal from "../../../../Components/Modal/TutorsModal";
import {
  BLOOD_GROUPS,
  BloodRequestForm,
  DonorForm,
} from "../../../../Components/Form/BloodForms";
import { useList } from "../../../../hooks/useList";
import {
  loadList,
  removeItem,
  send,
} from "../../../../features/campus/serviceApi";
import { itemRemoved } from "../../../../features/campus/campusSlice";
import { publicRequest } from "../../../../requestMethod";
import BloodFacts from "./BloodFacts";

const red = "#B42318";

const BloodBank = () => {
  const { currentUser } = useSelector((state) => state?.auth);
  const dispatch = useDispatch();
  const [view, setView] = useState("requests");
  const [form, setForm] = useState(null); // "request" | "profile"
  const [group, setGroup] = useState("");
  const [profile, setProfile] = useState(undefined); // null: not a donor
  const requests = useList("bloodRequests", "/blood/requests");
  const donors = useList("donors", "/blood/donors");

  const loadProfile = useCallback(
    () =>
      publicRequest
        .get("/blood/profile")
        .then((res) => setProfile(res.data.data || null))
        .catch(() => setProfile(null)),
    [],
  );
  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const byGroup = (item) => !group || item.bloodGroup === group;
  const shownRequests = requests.items?.filter(byGroup);
  const shownDonors = donors.items?.filter(byGroup);
  const openCount =
    requests.items?.filter((item) => new Date(item.neededAt) >= Date.now())
      .length ?? 0;

  const closeForm = () => {
    if (form === "profile") loadProfile();
    setForm(null);
  };
  const toggleReady = async () => {
    const saved = await send("put", "/blood/profile", {
      ...profile,
      isAvailable: !profile.isAvailable,
    });
    if (!saved) return;
    setProfile(saved);
    loadList(dispatch, "donors", "/blood/donors");
  };
  const closeRequest = async (item) => {
    if (!window.confirm("Did you get the blood? The request will be closed."))
      return;
    if (await send("put", `/blood/requests/${item._id}/close`)) {
      dispatch(itemRemoved({ key: "bloodRequests", id: item._id }));
    }
  };

  return (
    <div className="mt-2 flex flex-col gap-3">
      <section
        className="relative overflow-hidden rounded-[24px] p-5 text-white"
        style={{ background: `linear-gradient(135deg, ${red}, #D92D20)` }}
      >
        <LuDroplet
          size={150}
          aria-hidden="true"
          className="absolute -right-8 -top-6 text-white/10"
        />
        <p className="relative text-[22px] font-bold leading-7">
          Give blood,
          <br />
          save a life
        </p>
        <p className="relative text-[14px] mt-1.5">
          {openCount} open request{openCount === 1 ? "" : "s"} ·{" "}
          {donors.items?.length ?? 0} donor
          {donors.items?.length === 1 ? "" : "s"} ready
        </p>
        <div className="relative grid grid-cols-2 gap-2 mt-4">
          <button
            type="button"
            onClick={() => setForm("request")}
            className="h-12 rounded-2xl bg-white text-[15px] font-semibold"
            style={{ color: red }}
          >
            Request blood
          </button>
          <button
            type="button"
            onClick={() => setForm("profile")}
            className="h-12 rounded-2xl bg-white/15 border border-white/50 text-[15px] font-semibold"
          >
            {profile ? "Donor profile" : "Become a donor"}
          </button>
        </div>
      </section>

      {profile && (
        <div className="ui-card !p-3.5 flex items-center gap-3">
          <span className="w-12 h-12 shrink-0 rounded-2xl bg-[#FDECEC] text-[#B42318] flex items-center justify-center text-[16px] font-bold">
            {profile.bloodGroup}
          </span>
          <div className="flex-1 min-w-0">
            <p className="text-[15px] font-semibold">Your donor card</p>
            <p className="text-[13px] leading-[18px] ui-muted">
              {profile.isAvailable
                ? "Students can find you and call you"
                : "Hidden from the donors list"}
            </p>
          </div>
          <label className="flex flex-col items-center gap-1 cursor-pointer shrink-0">
            <input
              type="checkbox"
              className="toggle toggle-primary"
              aria-label="Ready to donate"
              checked={!!profile.isAvailable}
              onChange={toggleReady}
            />
            <span className="text-[11px] font-semibold ui-muted">Ready</span>
          </label>
          <button
            type="button"
            aria-label="Edit donor profile"
            onClick={() => setForm("profile")}
            className="w-10 h-10 shrink-0 rounded-xl flex items-center justify-center text-[#5B6B63] hover:bg-[#F4F7F5]"
          >
            <LuPencil size={18} aria-hidden="true" />
          </button>
        </div>
      )}

      <Tabs
        label="Blood bank"
        value={view}
        onChange={setView}
        options={[
          ["requests", "Requests"],
          ["donors", "Donors"],
          ["facts", "Facts"],
        ]}
      />

      {view !== "facts" && (
        <div
          role="group"
          aria-label="Filter by blood group"
          className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4"
        >
          {["", ...BLOOD_GROUPS].map((name) => (
            <button
              key={name || "all"}
              type="button"
              aria-pressed={group === name}
              onClick={() => setGroup(name)}
              className={`shrink-0 h-10 min-w-[48px] px-3.5 rounded-full text-[14px] font-semibold border ${
                group === name
                  ? "bg-[#B42318] border-[#B42318] text-white"
                  : "bg-white border-[#E3E9E6] text-[#13201A]"
              }`}
            >
              {name || "All"}
            </button>
          ))}
        </div>
      )}

      {view === "requests" && (
        <ListState
          isLoading={requests.isLoading}
          items={shownRequests}
          empty={{
            icon: LuHeartPulse,
            emoji: "💚",
            title: group ? `No ${group} requests now` : "No blood requests now",
            text: "Good news! Nobody needs blood right now.",
          }}
        >
          {shownRequests?.map((item) => (
            <div key={item._id} className="ui-card !p-0">
              <BloodsCard
                item={item}
                isMine={item.author?._id === currentUser?._id}
                onClose={() => closeRequest(item)}
                onDelete={() =>
                  removeItem(
                    dispatch,
                    "bloodRequests",
                    item._id,
                    "/blood/requests",
                  )
                }
              />
            </div>
          ))}
        </ListState>
      )}
      {view === "donors" && (
        <>
          {profile === null && (
            <button
              type="button"
              onClick={() => setForm("profile")}
              className="flex items-center gap-3 rounded-[20px] border border-dashed border-[#E9A39B] bg-[#FFF6F5] p-3.5 text-left"
            >
              <LuHeartHandshake
                size={24}
                className="text-[#B42318] shrink-0"
                aria-hidden="true"
              />
              <span className="text-[14px] leading-5">
                <b className="font-semibold">You can help too.</b> Add your
                blood group and other students can call you.
              </span>
            </button>
          )}
          <ListState
            isLoading={donors.isLoading}
            items={shownDonors}
            empty={{
              icon: LuHeartHandshake,
              emoji: "🦸",
              title: "No donors found",
              text: "Donors who are ready to give blood show up here. One drop can save a life.",
            }}
          >
            {shownDonors?.map((donor) => (
              <div key={donor._id} className="ui-card !p-0">
                <DonorCard
                  donor={donor}
                  isMine={donor.user._id === currentUser?._id}
                />
              </div>
            ))}
          </ListState>
        </>
      )}
      {view === "facts" && <BloodFacts />}

      <TutorsModal
        isOpen={!!form}
        handleClose={closeForm}
        title={form === "profile" ? "Donor profile" : "Request blood"}
      >
        {form === "profile" ? (
          <DonorForm onDone={closeForm} />
        ) : (
          <BloodRequestForm onDone={closeForm} />
        )}
      </TutorsModal>
    </div>
  );
};

export default BloodBank;
