/* eslint-disable react/prop-types */
import LoaderHub from "../Loader/LoaderHub";
import EmptyState from "./EmptyState";

// Shows the loader, the "nothing here yet" picture, or the list itself.
// empty: a title, or { icon, emoji, title, text, action } (see EmptyState).
const ListState = ({ isLoading, items, empty, children }) => {
  if (isLoading) return <LoaderHub type={"classMate"} />;
  if (!items?.length) {
    return (
      <EmptyState {...(typeof empty === "string" ? { title: empty } : empty)} />
    );
  }
  return children;
};

export default ListState;
