"use client";

import { useState } from "react";
import OrderCard from "../../../../components/customer/OrderCard";
import { useCustomer } from "../../../../components/customer/store";

const RANGES = [["7", "7 days"], ["30", "30 days"], ["90", "90 days"], ["365", "This year"]];

export default function ActivityPage() {
  const { orders } = useCustomer();
  const [range, setRange] = useState("30");
  // sample "year" is 365 days; the API's range=year starts on January 1
  const shown = orders.filter((o) => o.daysAgo < Number(range));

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
      <div className="grid gap-3 lg:grid-cols-2 lg:items-start lg:gap-5">
        {shown.map((o) => <OrderCard key={o.id} order={o} />)}
        {shown.length === 0 && <p className="text-slate-500">No orders in this period.</p>}
      </div>
    </>
  );
}