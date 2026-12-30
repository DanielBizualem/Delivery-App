"use client";

import Link from "next/link";
import { FaArrowRight } from "react-icons/fa6";
import OrderCard from "../../../components/customer/OrderCard";
import { useCustomer } from "../../../components/customer/store";

export default function HomePage() {
  const { orders, loading, error } = useCustomer();
  const active = orders.filter((o) => o.step < 6);

  return (
    <>
      <Link href="/users/new" className="flex items-center justify-between gap-4 rounded-2xl bg-[#143d2b] p-6 text-[#f5ecd2]">
        <span>
          <span className="block text-2xl font-extrabold">Where are we delivering today?</span>
          <span className="opacity-80">Send a parcel in three short steps.</span>
        </span>
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#f5ecd2] text-[#143d2b]"><FaArrowRight /></span>
      </Link>
      <h2 className="mb-3 mt-8 text-base font-bold">In progress</h2>
      <div className="grid gap-3 lg:grid-cols-2 lg:items-start lg:gap-5">
        {active.map((o, i) => <OrderCard key={o.id} order={o} expanded={i === 0} />)}
        {error && <p role="alert" className="text-red-600">{error}</p>}
        {loading && <p className="text-slate-500">Loading…</p>}
        {!loading && !error && active.length === 0 && <p className="text-slate-500">Nothing on the way right now.</p>}
      </div>
    </>
  );
}