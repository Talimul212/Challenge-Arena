import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RiUserHeartFill } from "react-icons/ri";
import { BiSolidDonateBlood } from "react-icons/bi";
import { FaHandsHelping } from "react-icons/fa";
import { LuBookPlus } from "react-icons/lu";
import BloodsCard from "../../../../Components/Card/BloodsCard";
import DonorCard from "../../../../Components/Card/DonorCard";
import ListState from "../../../../Components/Common/ListState";
import TutorsModal from "../../../../Components/Modal/TutorsModal";
import {
  BLOOD_GROUPS,
  BloodRequestForm,
  DonorForm,
} from "../../../../Components/Form/BloodForms";
import { useList } from "../../../../hooks/useList";
import { removeItem } from "../../../../features/campus/serviceApi";
import BloodFacts from "./BloodFacts";

const titles = {
  requests: "Blood Requests",
  donors: "Blood Doners",
  facts: "Blood Facts",
};

const BloodBank = () => {
  const { currentUser } = useSelector((state) => state?.auth);
  const dispatch = useDispatch();
  const [view, setView] = useState("requests");
  const [form, setForm] = useState(null); // "request" | "profile"
  const [group, setGroup] = useState("");
  const requests = useList("bloodRequests", "/blood/requests");
  const donors = useList("donors", "/blood/donors");
  const shownDonors = donors.items?.filter(
    (donor) => !group || donor.bloodGroup === group
  );
  // A second tap on the same button goes back to the requests.
  const toggleView = (name) => setView(view === name ? "requests" : name);
  const closeForm = () => setForm(null);

  return (
    <div className=" bg-[#5f5f5f0a] pb-20">
      <div className=" grid grid-cols-2 gap-5 pb-5 bg-[#38b6ff] px-3">
        <div
          onClick={() => toggleView("donors")}
          className="bg-[#00000027] cursor-pointer py-4 text-white flex  rounded flex-col justify-center items-center"
        >
          <RiUserHeartFill size={"40px"} />
          Find Doners
        </div>
        <div
          onClick={() => setForm("request")}
          className="bg-[#00000027] cursor-pointer py-4 text-white flex rounded flex-col justify-center items-center"
        >
          <BiSolidDonateBlood size={"40px"} />
          Request Blood
        </div>
        <div
          onClick={() => setForm("profile")}
          className="bg-[#00000027] cursor-pointer py-4 text-white flex rounded flex-col justify-center items-center"
        >
          <FaHandsHelping size={"40px"} />
          My profile
        </div>
        <div
          onClick={() => toggleView("facts")}
          className="bg-[#00000027] cursor-pointer py-4 text-white flex rounded flex-col justify-center items-center"
        >
          <LuBookPlus size={"40px"} />
          Blood:facts
        </div>
      </div>
      <div className=" p-4 flex justify-between items-center">
        <p className="font-bold text-black text-lg  ">{titles[view]}</p>
        {view === "donors" && (
          <select
            aria-label="Blood group"
            className="bg-transparent text-sm text-[#00bf63]"
            value={group}
            onChange={(e) => setGroup(e.target.value)}
          >
            <option value="">All groups</option>
            {BLOOD_GROUPS.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        )}
      </div>
      {view === "requests" && (
        <ListState
          isLoading={requests.isLoading}
          items={requests.items}
          empty="No blood requests now"
        >
          {requests.items?.map((item) => (
            <div
              key={item._id}
              className="bg-white mt-2 mx-3 shadow rounded-md"
            >
              <BloodsCard
                item={item}
                isMine={item.author?._id === currentUser?._id}
                onDelete={() =>
                  removeItem(
                    dispatch,
                    "bloodRequests",
                    item._id,
                    "/blood/requests"
                  )
                }
              />
            </div>
          ))}
        </ListState>
      )}
      {view === "donors" && (
        <ListState
          isLoading={donors.isLoading}
          items={shownDonors}
          empty="No doners found"
        >
          {shownDonors?.map((donor) => (
            <div
              key={donor._id}
              className="bg-white mt-2 mx-3 shadow rounded-md"
            >
              <DonorCard
                donor={donor}
                isMine={donor.user._id === currentUser?._id}
              />
            </div>
          ))}
        </ListState>
      )}
      {view === "facts" && <BloodFacts />}
      <TutorsModal isOpen={!!form} handleClose={closeForm}>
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
