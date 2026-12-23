/* eslint-disable react/prop-types */

// The hover box of a chart: the value first, then what it is. Each row is
// keyed with a short line in the color of its series.
const ChartTip = ({ active, payload, title, unit = "" }) => {
  if (!active || !payload?.length) return null;
  const rows = payload.filter(
    (item) => item.value !== null && item.value !== undefined
  );
  if (!rows.length) return null;
  return (
    <div className="rounded-xl bg-[#0B1F14] px-3 py-2 text-xs text-white shadow-[0_12px_30px_-12px_rgba(0,0,0,0.6)]">
      <p className="mb-1 font-semibold text-white/70">
        {title || payload[0]?.payload?.full || payload[0]?.payload?.label}
      </p>
      {rows.map((item) => (
        <p key={item.dataKey} className="flex items-center gap-2 leading-5">
          <span
            aria-hidden="true"
            className="h-0.5 w-3 rounded-full"
            style={{ background: item.color || item.stroke || "#fff" }}
          />
          <b className="text-sm">
            {item.value}
            {unit}
          </b>
          <span className="text-white/70">{item.name}</span>
        </p>
      ))}
    </div>
  );
};

export default ChartTip;
