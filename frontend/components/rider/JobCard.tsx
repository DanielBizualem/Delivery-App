"use client";

import { FaLocationArrow, FaPhone } from "react-icons/fa6";
import { useBiker, type Job } from "./store";

const STATUS = ["New assignment", "Accepted", "On the way", "Delivered"];
const ACTION = ["Accept order", "I picked it up", "Mark as delivered"];

export default function JobCard({ job: j }: { job: Job }) {
  const { advance } = useBiker();
  const target = j.step < 2 ? j.from : j.drop;
  const link = "flex items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 font-bold";

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold">{j.item} to {j.to}</h3>
          <p className="text-slate-500">#{j.id}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${j.step === 0 ? "bg-amber-100 text-amber-800" : "bg-emerald-50 text-emerald-800"}`}>{STATUS[j.step]}</span>
      </div>

      <dl className="my-4 space-y-3 border-l-2 border-[#143d2b] pl-4">
        <div><dt className="text-slate-500">Pickup</dt><dd className="font-semibold">{j.from}</dd></div>
        <div><dt className="text-slate-500">Drop-off</dt><dd className="font-semibold">{j.drop}</dd></div>
      </dl>

      {j.step < 3 && (
        <>
          <div className="mb-2 grid grid-cols-2 gap-2">
            <a className={link} href={`tel:${j.phone}`}><FaPhone /> Call recipient</a>
            <a className={link} target="_blank" rel="noreferrer"
              href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(target)}`}><FaLocationArrow /> Directions</a>
          </div>
          <button onClick={() => advance(j.id)} className="h-12 w-full cursor-pointer rounded-xl bg-[#143d2b] font-bold text-[#f5ecd2]">{ACTION[j.step]}</button>
        </>
      )}
    </article>
  );
}