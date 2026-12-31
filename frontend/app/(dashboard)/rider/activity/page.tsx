"use client";

import { useBiker } from "../../../../components/rider/store";

const RANGES = [["7d", "7 days", "last7Days"], ["30d", "30 days", "last30Days"], ["90d", "90 days", "last90Days"], ["year", "This year", "thisYear"]];

export default function BikerActivityPage() {
  const { jobs, stats, range, setRange, error } = useBiker();
  const done = jobs.filter((j) => j.step === 3);
  const total = stats?.[RANGES.find((r) => r[0] === range)![2]];

  return (
    <>
      <h1 className="mb-4 text-2xl font-extrabold">Activity</h1>
      <div className="mb-5 flex gap-2 overflow-x-auto">
        {RANGES.map(([value, label]) => (
          <button key={value} aria-pressed={range === value} onClick={() => setRange(value)}
            className={`shrink-0 cursor-pointer rounded-full border px-4 py-2 font-semibold ${range === value ? "border-[#143d2b] bg-[#143d2b] text-[#f5ecd2]" : "border-slate-200 bg-white"}`}>
            {label}
          </button>
        ))}
      </div>
      <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-slate-500">Successful deliveries</p>
        <p className="text-4xl font-extrabold text-[#143d2b]">{total ?? "–"}</p>
      </div>
      {error && <p role="alert" className="mb-3 text-red-600">{error}</p>}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full whitespace-nowrap text-left">
          <thead className="bg-slate-50 text-xs text-slate-500">
            <tr>
              {["Order", "Item", "Recipient", "Pickup", "Drop-off", "Status"].map((h) => (
                <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {done.map((j) => (
              <tr key={j.id} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="px-4 py-3 font-bold">#{j.id.slice(0, 8)}</td>
                <td className="px-4 py-3">{j.item}</td>
                <td className="px-4 py-3">{j.to}</td>
                <td className="px-4 py-3">{j.from}</td>
                <td className="px-4 py-3">{j.drop}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">Delivered</span>
                </td>
              </tr>
            ))}
            {done.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">No deliveries in this period.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

//2YcljxQV_SBB  ermiyas@gmail.com