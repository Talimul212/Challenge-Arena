import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { LuLandmark, LuLayers, LuUsers } from "react-icons/lu";
import BatchTable from "../../../../Components/Table/BatchTable/BatchTable";
import { getFaculty } from "../../../../features/Faculty/serviceApi";
import { getUser } from "../../../../features/users/serviceApi";
import LoaderHub from "../../../../Components/Loader/LoaderHub";
import PageHead from "../../../../Components/Common/PageHead";
import { useMyFaculty } from "../../../../hooks/useMyFaculty";
import { plural } from "../../../../helpers/ui";

const Batch = () => {
  const { totalFaculty, isLoading } = useSelector(
    (state) => state?.facultyList
  );
  const { totalUser } = useSelector((state) => state?.user);
  const facultyData = useMyFaculty();
  const dispatch = useDispatch();
  useEffect(() => {
    getFaculty(dispatch);
    getUser(dispatch); // to count the students of each batch
  }, [dispatch]);

  if (isLoading && !totalFaculty) {
    return <LoaderHub type={"batch"} />;
  }
  const list = facultyData || [];
  const batches = list.reduce(
    (sum, item) => sum + (item.batchlist?.length || 0),
    0
  );

  return (
    <div className="space-y-5">
      <PageHead
        title="Batches"
        note="Every faculty with its batches. A new name also moves the batch's students and courses."
        chips={[
          { label: plural(list.length, "faculty"), Icon: LuLandmark },
          { label: plural(batches, "batch"), Icon: LuLayers },
          { label: `${totalUser?.length ?? "…"} students`, Icon: LuUsers },
        ]}
      />
      <BatchTable facultyData={list} students={totalUser || []} />
    </div>
  );
};

export default Batch;
