/* eslint-disable react/prop-types */
import { BTN_DARK } from "../../helpers/ui";

// The title row above a list, with an optional add button on the right.
const PageTitle = ({ title, note, icon, onAdd, addLabel = "Add" }) => (
  <div className="flex flex-wrap items-center justify-between gap-3">
    <div className="min-w-0">
      <h2 className="truncate text-[17px] font-bold tracking-tight text-[#0B1F14]">
        {String(title).replace(/:$/, "")}
      </h2>
      {note && <p className="mt-0.5 text-sm text-slate-600">{note}</p>}
    </div>
    {onAdd && (
      <button
        type="button"
        title="Add"
        onClick={onAdd}
        className={`${BTN_DARK} h-9`}
      >
        <span aria-hidden="true" className="text-base leading-none">
          {icon}
        </span>
        {addLabel}
      </button>
    )}
  </div>
);

export default PageTitle;
