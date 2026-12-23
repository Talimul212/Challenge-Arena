/* eslint-disable react/prop-types */
// Several choices, such as the batches of a course, as round chips.
const Checks = ({ options, value = [], onChange }) => (
  <div className="my-1 flex flex-wrap gap-2">
    {/* An old choice that is no longer in the list can still be removed. */}
    {[...new Set([...options, ...value])].map((option) => (
      <label
        key={option}
        className="flex cursor-pointer items-center gap-2 rounded-full bg-white px-3 py-1.5 text-sm text-slate-700 ring-1 ring-slate-200 transition hover:ring-[#00bf63] has-[:checked]:bg-[#17603D] has-[:checked]:text-white has-[:checked]:ring-[#17603D] has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-[#00bf63]/30"
      >
        <input
          type="checkbox"
          className="h-3.5 w-3.5 accent-[#7EE2A8]"
          checked={value.includes(option)}
          onChange={(e) =>
            onChange(
              e.target.checked
                ? [...value, option]
                : value.filter((item) => item !== option)
            )
          }
        />
        {option}
      </label>
    ))}
    {!options.length && !value.length && (
      <p className="text-sm text-slate-400">Nothing to select</p>
    )}
  </div>
);

export default Checks;
