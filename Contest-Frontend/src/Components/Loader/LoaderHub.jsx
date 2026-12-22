/* eslint-disable react/prop-types */
// Grey placeholder cards while a page loads, in the shape of what comes.
const Bar = ({ className = "" }) => (
  <span className={`block rounded-lg bg-[#E3E9E6] ${className}`} />
);

const Row = () => (
  <div className="ui-card !p-3 mb-2.5 flex items-center gap-3">
    <span className="w-12 h-12 rounded-full bg-[#E3E9E6] shrink-0" />
    <div className="flex-1 flex flex-col gap-2">
      <Bar className="h-3.5 w-1/2" />
      <Bar className="h-3 w-1/3" />
    </div>
  </div>
);

const Tile = () => (
  <div className="bg-white rounded-[20px] overflow-hidden">
    <span className="block aspect-[4/5] bg-[#E3E9E6]" />
    <div className="p-3 flex flex-col gap-2">
      <Bar className="h-3.5 w-3/4" />
      <Bar className="h-3 w-1/2" />
    </div>
  </div>
);

const LoaderHub = ({ type }) => {
  const isGrid = type === "teachers" || type === "facultyCard";
  return (
    <div className="mt-2 animate-pulse" role="status" aria-label="Loading">
      {isGrid ? (
        <div className="grid grid-cols-2 gap-3">
          {[1, 2, 3, 4].map((n) => (
            <Tile key={n} />
          ))}
        </div>
      ) : (
        [1, 2, 3, 4, 5].map((n) => <Row key={n} />)
      )}
    </div>
  );
};

export default LoaderHub;
