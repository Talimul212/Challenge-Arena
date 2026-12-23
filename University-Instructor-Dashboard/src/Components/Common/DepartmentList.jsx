/* eslint-disable react/prop-types */
import { facultyShort } from "../../helpers/students";
import { TAB_OFF, TAB_ON } from "../../helpers/ui";

// The department tabs of a routine page. The tab shows the short name; the
// full name is there for screen readers and as a tooltip.
const DepartmentList = ({ names, selected, onSelect }) => (
  <div
    role="tablist"
    aria-label="Departments"
    className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
  >
    {names.map((name) => (
      <button
        key={name}
        type="button"
        role="tab"
        title={name}
        aria-selected={name === selected}
        onClick={() => onSelect(name)}
        className={name === selected ? TAB_ON : TAB_OFF}
      >
        <span aria-hidden="true">{facultyShort(name)}</span>
        <span className="sr-only">{name}</span>
      </button>
    ))}
  </div>
);

export default DepartmentList;
