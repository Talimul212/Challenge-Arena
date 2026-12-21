import { Link, useNavigate, useParams } from "react-router-dom";
import styled from "styled-components";
import { IoMdArrowBack } from "react-icons/io";
import { BsTrash } from "react-icons/bs";
import { TiMessages } from "react-icons/ti";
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
  return (
    <Container>
      {!selectedItem && <LoaderHub type={"classMate"} />}
      {selectedItem && (
        <>
          <Div>
            <Link
              className=" text-white p-3 text-2xl ms-5 mt-4 fixed bg-[#2020209f] rounded-full "
              to="/buySell"
            >
              <IoMdArrowBack />
            </Link>

            <img
              src={imageUrl(selectedItem.photoURL)}
              className="h-[66vh] w-full"
              alt={selectedItem.title}
            />

            <h2 className="text-black ps-5">{selectedItem.title}</h2>
            <p className="ms-5 px-2 text-white bg-[#38b6ff]">
              {selectedItem.option === "Sell" ? (
                <>
                  <span className="text-3xl font-bold"> ৳ </span>
                  {selectedItem.price}
                </>
              ) : (
                `${selectedItem.option} it`
              )}
            </p>
          </Div>
          <Div1>
            <p className="text-black">
              <span className="font-bold">Sold by: </span>
              <span className="text-gray-800">
                {" "}
                {seller?.name || "Former student"}
              </span>
            </p>
            <p className="my-[-15px] text-black">
              <span className="font-bold">Posted: </span>
              <span className="text-gray-800">
                {" "}
                {dateTime(selectedItem.createdAt)}{" "}
              </span>
            </p>
            <p className="text-black">
              <span className="font-bold">Category: </span>
              <span className="text-gray-800">
                {" "}
                {selectedItem.category}, {shortDepartment(selectedItem.department)}
              </span>
            </p>
            {seller?._id === currentUser?._id ? (
              <button
                className="flex items-center gap-2 text-gray-500"
                onClick={handleDelete}
              >
                <BsTrash /> Delete
              </button>
            ) : (
              seller && (
                <button
                  className="flex items-center gap-2 text-[#38b6ff]"
                  onClick={() => openChat(seller._id)}
                >
                  <TiMessages /> Message
                </button>
              )
            )}
          </Div1>
          <Div1>
            <p className="text-black">Description </p>
            <p className="text-black whitespace-pre-wrap break-words w-full pe-5">
              {selectedItem.description}
            </p>
          </Div1>
        </>
      )}
    </Container>
  );
};

export default CartDetails;
const Container = styled.div`
  max-width: 100%;
  margin: 0 auto;

  display: flex;
  background: #ebebeb;
  justify-content: space-between;
  flex-direction: column; /* Adjust as needed */
`;
const Div = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: start;
  align-items: start;
  gap: 20px;
  padding-bottom: 20px;
  background: white;
  color: #9b98983d;
  font-size: 20px;
  font-weight: 500;
  li {
    cursor: pointer;
  }
`;
const Div1 = styled.div`
  padding: 15px 0 15px 0;
  margin-top: 18px;
  display: flex;
  padding-left: 20px;
  flex-direction: column;
  justify-content: start;
  align-items: start;
  gap: 20px;
  background: white;
  color: #0000003c;
  font-size: 17px;
  font-weight: 500;
`;
