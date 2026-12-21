/* eslint-disable react/prop-types */
// Several choices, such as the batches of a course.
const Checks = ({ options, value = [], onChange }) => (
  <div className="flex flex-wrap gap-3 my-2">
    {/* An old choice that is no longer in the list can still be removed. */}
    {[...new Set([...options, ...value])].map((option) => (
      <label key={option} className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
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
      <p className="text-gray-400">Nothing to select</p>
    )}
  </div>
);

export default Checks;
