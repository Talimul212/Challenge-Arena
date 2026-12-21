/* eslint-disable react/prop-types */
import LoaderHub from "../Loader/LoaderHub";

// Shows the loader, an "empty" text, or the list itself.
const ListState = ({ isLoading, items, empty, children }) => {
  if (isLoading) return <LoaderHub type={"classMate"} />;
  if (!items?.length) {
    return <p className="text-center text-gray-400 py-10">{empty}</p>;
  }
  return children;
};

export default ListState;
