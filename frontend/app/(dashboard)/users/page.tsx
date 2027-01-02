"use client";

import Link from "next/link";
import { FaArrowRight } from "react-icons/fa6";
import OrderCard from "../../../components/customer/OrderCard";
import { useCustomer } from "../../../components/customer/store";

export default function HomePage() {
  const { orders, loading, error } = useCustomer();
  const active = orders.filter((o) => o.step < 6);

  return (
    <div className="lg:mx-auto lg:grid lg:max-w-6xl lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-8 lg:py-4">
      <Link href="/users/new" className="flex items-center justify-between gap-4 rounded-2xl bg-[#143d2b] p-6 text-[#f5ecd2] lg:sticky lg:top-24 lg:order-2 lg:flex-col lg:items-start lg:gap-8">
        <span>
          <span className="block text-2xl font-extrabold">Where are we delivering today?</span>
          <span className="opacity-80">Send a parcel in three short steps.</span>
        </span>
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#f5ecd2] text-[#143d2b]"><FaArrowRight /></span>
      </Link>

      <section>
        <h2 className="mb-3 mt-8 text-base font-bold lg:mt-0 lg:text-xl">In progress</h2>
        <div className="grid gap-3 lg:gap-4">
          {active.map((o, i) => <OrderCard key={o.id} order={o} expanded={i === 0} />)}
          {error && <p role="alert" className="text-red-600">{error}</p>}
          {loading && <p className="text-slate-500">Loading…</p>}
          {!loading && !error && active.length === 0 && <p className="text-slate-500">Nothing on the way right now.</p>}
        </div>
      </section>
    </div>
  );
}