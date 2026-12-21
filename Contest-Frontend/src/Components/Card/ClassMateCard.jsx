import { TiMessages } from "react-icons/ti";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import { getUser } from "../../features/users/serviceApi";
import LoaderHub from "../Loader/LoaderHub";
import Avatar from "../Common/Avatar";
import { useOpenChat } from "../../hooks/useOpenChat";
const ClassMateCard = () => {
  const { totalUser } = useSelector((state) => state?.user);
  const { currentUser } = useSelector((state) => state?.auth);
  const dispatch = useDispatch();
  const openChat = useOpenChat();
  useEffect(() => {
    getUser(
      dispatch,
      currentUser.department,
      currentUser.batch,
      currentUser.semseter,
      currentUser._id
    );
  }, [
    dispatch,
    currentUser.batch,
    currentUser.semseter,
    currentUser._id,
    currentUser.department,
  ]);

  return (
    <>
      {!totalUser ? (
        <LoaderHub type={"classMate"} />
      ) : (
        <div className="mt-4">
          <div>
            {totalUser?.map((item) => (
              <div
                key={item._id}
                role="alert"
                className="p-3 rounded-lg flex justify-between items-center bg-white shadow border-[1px] mb-3"
              >
                <div className="gap-4 flex">
                  <Avatar
                    person={item}
                    className="w-12 rounded-full ring ring-[#00bf63] ring-offset-base-100 ring-offset-[1px]"
                  />
                  <div>
                    <h3 className="font-bold">{item.name}</h3>{" "}
                    {/* Assuming item has a 'name' property */}
                    <div className="text-xs">
                      <span className=" font-medium text-sm">Student ID:</span>
                      {item.studentId}
                    </div>
                  </div>
                </div>
                <button
                  aria-label="Message"
                  className=" font-bold text-[#38b6ff] text-xl"
                  onClick={() => openChat(item._id)}
                >
                  <TiMessages />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
};

export default ClassMateCard;
