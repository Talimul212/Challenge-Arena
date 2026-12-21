/* eslint-disable react/prop-types */
import TuitionCard from "../../../../Components/Card/TuitionCard";
import ListState from "../../../../Components/Common/ListState";
const TutorsSide = ({ items, isLoading }) => {
  const tutors = items?.filter((item) => item.kind === "tutor");
  return (
    <div className="mb-20">
      <ListState isLoading={isLoading} items={tutors} empty="No tutors yet">
        {tutors?.map((item) => (
          <TuitionCard key={item._id} item={item} />
        ))}
      </ListState>
    </div>
  );
};

export default TutorsSide;
