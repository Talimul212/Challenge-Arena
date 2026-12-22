import { Link, useNavigate, useParams } from "react-router-dom";
import { LuArrowLeft, LuMessageSquare, LuTrash2 } from "react-icons/lu";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { publicRequest } from "../../requestMethod";
import { getErrorMessage } from "../../helpers/errorMessage";
import { dateTime, shortDepartment } from "../../helpers/format";
import { imageUrl } from "../../helpers/imageUrl";
import { removeItem } from "../../features/campus/serviceApi";
import { useOpenChat } from "../../hooks/useOpenChat";
import LoaderHub from "../../Components/Loader/LoaderHub";
import { categoryName } from "../../Components/Slider/FilterSlider";

const CartDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const openChat = useOpenChat();
  const { currentUser } = useSelector((state) => state?.auth);
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    let isOpen = true;
    setSelectedItem(null);
    publicRequest
      .get(`/ads/${id}`)
      .then((res) => isOpen && setSelectedItem(res.data.data))
      .catch((err) => {
        if (!isOpen) return;
        toast.error(getErrorMessage(err));
        navigate("/buySell", { replace: true });
      });
    return () => {
      isOpen = false;
    };
  }, [id, navigate]);

  const handleDelete = async () => {
    if (await removeItem(dispatch, "ads", id)) {
      navigate("/buySell", { replace: true });
    }
  };

  const seller = selectedItem?.author;
  const isMine = seller?._id === currentUser?._id;
  return (
    <div className="min-h-screen bg-[#F4F7F5] pb-28">
      <Link
        aria-label="Back"
        className="fixed z-20 top-[max(12px,env(safe-area-inset-top))] left-3 w-11 h-11 rounded-full bg-white/90 text-[#13201A] flex items-center justify-center shadow"
        to="/buySell"
      >
        <LuArrowLeft size={22} aria-hidden="true" />
      </Link>
      {!selectedItem && (
        <div className="pt-20 px-4">
          <LoaderHub type={"classMate"} />
        </div>
      )}
      {selectedItem && (
        <div className="max-w-xl mx-auto">
          <img
            src={imageUrl(selectedItem.photoURL)}
            className="w-full aspect-square max-h-[60vh] object-cover bg-[#E3E9E6]"
            alt={selectedItem.title}
          />
          <div className="px-4 -mt-6 relative flex flex-col gap-3">
            <div className="ui-card">
              <p className="text-[24px] font-bold text-[#00703B]">
                {selectedItem.option === "Sell"
                  ? `৳ ${selectedItem.price}`
                  : `${selectedItem.option} it`}
              </p>
              <h1 className="text-[18px] font-semibold mt-1 break-words">
                {selectedItem.title}
              </h1>
              <div className="mt-3 rounded-2xl bg-[#F4F7F5] px-4">
                <p className="flex justify-between gap-4 py-3 border-b border-[#E3E9E6] text-[14px]">
                  <span className="ui-muted">Sold by</span>
                  <span className="font-semibold text-right">
                    {seller?.name || "Former student"}
                  </span>
                </p>
                <p className="flex justify-between gap-4 py-3 border-b border-[#E3E9E6] text-[14px]">
                  <span className="ui-muted">Posted</span>
                  <span className="font-semibold text-right">
                    {dateTime(selectedItem.createdAt)}
                  </span>
                </p>
                <p className="flex justify-between gap-4 py-3 text-[14px]">
                  <span className="ui-muted">Category</span>
                  <span className="font-semibold text-right">
                    {categoryName(selectedItem.category)},{" "}
                    {shortDepartment(selectedItem.department)}
                  </span>
                </p>
              </div>
            </div>
            <div className="ui-card">
              <h2 className="text-[16px] font-bold mb-1">Description</h2>
              <p className="text-[15px] leading-[22px] text-[#3D4C44] whitespace-pre-wrap break-words">
                {selectedItem.description}
              </p>
            </div>
          </div>
          {(isMine || seller) && (
            <div className="fixed bottom-0 inset-x-0 z-20 bg-white border-t border-[#E3E9E6] px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]">
              <div className="max-w-xl mx-auto">
                {isMine ? (
                  <button
                    className="ui-btn-soft w-full !min-h-[52px] !text-[#B42318] !bg-[#FDECEC] flex items-center justify-center gap-2"
                    onClick={handleDelete}
                  >
                    <LuTrash2 size={18} aria-hidden="true" /> Delete
                  </button>
                ) : (
                  <button
                    className="ui-btn w-full flex items-center justify-center gap-2"
                    onClick={() => openChat(seller._id)}
                  >
                    <LuMessageSquare size={18} aria-hidden="true" /> Message
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CartDetails;
