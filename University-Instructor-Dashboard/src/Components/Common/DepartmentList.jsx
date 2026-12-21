/* eslint-disable react/prop-types */
// The departments beside the picture of a routine page.
const DepartmentList = ({ names, selected, onSelect }) =>
  names.map((name, i) => (
    <p
      key={name}
      onClick={() => onSelect(name)}
      className={`${i < names.length - 1 ? "border-b-2" : ""} ${
        name === selected ? "text-[#00bf63]" : ""
      } p-2  cursor-pointer hover:text-[#00bf63] duration-700`}
    >
      {name}
    </p>
  ));

export default DepartmentList;
