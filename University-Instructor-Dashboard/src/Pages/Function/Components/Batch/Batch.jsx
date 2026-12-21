import { MdLibraryAdd } from "react-icons/md";
import BatchTable from "../../../../Components/Table/BatchTable/BatchTable";
import BatchModal from "../../../../Components/Modal/BatchModal/BatchModal";
import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState } from "react";
import { getFaculty } from "../../../../features/Faculty/serviceApi";
import LoaderHub from "../../../../Components/Loader/LoaderHub";
import { useMyFaculty } from "../../../../hooks/useMyFaculty";
const Batch = () => {
  const { totalFaculty, isLoading } = useSelector(
    (state) => state?.facultyList
  );
  const facultyData = useMyFaculty();
  const [data, setData] = useState({});
  const dispatch = useDispatch();
  useEffect(() => {
    getFaculty(dispatch);
  }, [dispatch]);

  if (isLoading && !totalFaculty) {
    return <LoaderHub type={"batch"} />;
  }
  const toggleModal = (id) => {
    document.getElementById("my_modal_3").showModal();
    const single = facultyData.find((item) => item._id == id);
    setData(single);
  };

  return (
    <div className="ms-[-20px] ">
      <div
        className=" flex justify-center flex-wrap gap-3 mb-8  mx-auto  
      "
      >
        {facultyData?.map((item) => (
          <div
            key={item?._id}
            className=" bg-white shadow-md flex items-center justify-between rounded text-md font-semibold  mb-1  p-2 w-[401px]"
          >
            {item?.facultyName}
            <div>
              <button onClick={() => toggleModal(item?._id)}>
                <MdLibraryAdd className=" bg-white text-[#00bf63] hover:text-[#38b6ff] " />
              </button>
            </div>
          </div>
        ))}
      </div>
      <BatchModal data={data} />
      <div>
        <BatchTable facultyData={facultyData} />
      </div>
    </div>
  );
};

export default Batch;
