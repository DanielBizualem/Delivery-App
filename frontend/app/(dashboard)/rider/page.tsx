"use client";

import JobCard from "../../../components/rider/JobCard";
import { useBiker } from "../../../components/rider/store";

export default function BikerHomePage() {
  const { jobs, online, setOnline } = useBiker();
  const active = jobs.filter((j) => j.step < 3);
  const busy = active.length > 0;

  return (
    <>
      <div className="flex items-center justify-between gap-4 rounded-2xl bg-[#143d2b] p-6 text-[#f5ecd2]">
        <div>
          <h1 className="text-2xl font-extrabold">{busy ? "You have a delivery" : online ? "You’re online" : "You’re offline"}</h1>
          <p className="opacity-80">{busy ? "Finish it to change your availability." : online ? "Waiting for the next assignment." : "Go online to receive orders."}</p>
        </div>
        <button role="switch" aria-checked={busy || online} aria-label="Available for orders" disabled={busy} onClick={() => setOnline(!online)}
          className={`h-8 w-14 shrink-0 cursor-pointer rounded-full p-1 disabled:cursor-not-allowed disabled:opacity-60 ${busy || online ? "bg-emerald-400" : "bg-white/30"}`}>
          <span className={`block size-6 rounded-full bg-white transition-transform ${busy || online ? "translate-x-6" : ""}`} />
        </button>
      </div>
      <h2 className="mb-3 mt-8 text-base font-bold">Current deliveries</h2>
      <div className="grid gap-3 lg:grid-cols-2 lg:items-start lg:gap-5">
        {active.map((j) => <JobCard key={j.id} job={j} />)}
        {!busy && <p className="text-slate-500">No deliveries right now.</p>}
      </div>
    </>
  );
}