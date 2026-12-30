"use client";

import { useEffect, useState } from "react";
import OrderCard from "../../../../components/customer/OrderCard";
import { fetchOrders, useCustomer, type Order } from "../../../../components/customer/store";

const RANGES = [["7d", "7 days"], ["30d", "30 days"], ["90d", "90 days"], ["year", "This year"]];

export default function ActivityPage() {
  const { orders } = useCustomer();
  const [range, setRange] = useState("30d");
  const [shown, setShown] = useState<Order[]>([]);
  const [error, setError] = useState("");

  // reload when the filter changes or the shared orders update
  useEffect(() => {
    let current = true;
    fetchOrders(range)
      .then((list) => { if (current) { setShown(list); setError(""); } })
      .catch(() => { if (current) setError("Couldn’t load your history."); });
    return () => { current = false; };
  }, [range, orders]);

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
        {error && <p role="alert" className="text-red-600">{error}</p>}
        {!error && shown.length === 0 && <p className="text-slate-500">No orders in this period.</p>}
      </div>
    </>
  );
}