/* eslint-disable react/prop-types */
import TuitionCard from "../../../../Components/Card/TuitionCard";
import ListState from "../../../../Components/Common/ListState";
const RequestSide = ({ items, isLoading }) => {
  const requests = items?.filter((item) => item.kind === "tutorNeed");
  return (
    <div className="mb-20">
      <ListState isLoading={isLoading} items={requests} empty="No requests yet">
        {requests?.map((item) => (
          <TuitionCard key={item._id} item={item} />
        ))}
      </ListState>
    </div>
  );
};
export default RequestSide;
