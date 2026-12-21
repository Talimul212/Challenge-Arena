/* eslint-disable react/prop-types */
// The white title bar above a list, with an optional button on the right.
const PageTitle = ({ title, icon, onAdd }) => (
  <div className="flex items-center justify-between  mt-2 text-lg font-semibold shadow-lg mb-1  bg-white rounded p-2 ">
    <p>{title}</p>
    {onAdd && (
      <button
        title="Add"
        onClick={onAdd}
        className="bg-[#00bf63] duration-700 px-4 rounded shadow hover:text-[#38b6ff] border hover:bg-transparent hover:border-[#38b6ff]  text-white py-1"
      >
        {icon}
      </button>
    )}
  </div>
);

export default PageTitle;
