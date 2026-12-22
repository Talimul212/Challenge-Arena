/* eslint-disable react/prop-types */
// A ring that fills up to 4.00.
const CgpaRing = ({ value }) => {
  const radius = 42;
  const length = 2 * Math.PI * radius;
  const part = Math.min(1, Math.max(0, Number(value) / 4));
  return (
    <div className="relative w-[108px] h-[108px] shrink-0">
      <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
        <defs>
          <linearGradient id="cgpaRing" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7C5CE0" />
            <stop offset="100%" stopColor="#1FB36B" />
          </linearGradient>
        </defs>
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="10"
        />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="url(#cgpaRing)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={length}
          strokeDashoffset={length * (1 - part)}
          className="duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[26px] font-bold leading-none">
          {Number(value) ? Number(value).toFixed(2) : "0.00"}
        </span>
        <span className="text-[11px] font-semibold ui-muted mt-1">of 4.00</span>
      </div>
    </div>
  );
};

export default CgpaRing;
