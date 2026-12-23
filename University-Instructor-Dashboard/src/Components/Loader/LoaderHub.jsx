/* eslint-disable react/prop-types */
import {
  CardsSkeleton,
  FormSkeleton,
  HeadSkeleton,
  ListSkeleton,
  TableSkeleton,
} from "./Skeletons";
import { PANEL } from "../../helpers/ui";

// The loading look of each page, by its type.
const LoaderHub = ({ type }) => {
  if (type === "facultyform") {
    return (
      <div>
        <HeadSkeleton hasTabs={false} />
        <FormSkeleton />
      </div>
    );
  }
  if (type === "courses") {
    return (
      <div>
        <HeadSkeleton />
        <TableSkeleton />
      </div>
    );
  }
  if (["facultyCard", "faculty", "batch", "teachersList"].includes(type)) {
    return (
      <div>
        <HeadSkeleton hasTabs={type === "teachersList"} />
        <CardsSkeleton isTall={type === "batch"} />
      </div>
    );
  }
  return (
    <div>
      <HeadSkeleton />
      <div className={PANEL}>
        <ListSkeleton rows={5} />
      </div>
    </div>
  );
};

export default LoaderHub;
