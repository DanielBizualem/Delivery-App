"use client";

import { useState } from "react";
import { FaCheck, FaCloudArrowUp } from "react-icons/fa6";
import { STEPS, useCustomer, type Order } from "./store";

export default function OrderCard({ order: o, expanded = false }: { order: Order; expanded?: boolean }) {
  const { sendReceipt } = useCustomer();
  const [open, setOpen] = useState(expanded);
  const [file, setFile] = useState<File>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function upload() {
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) return setError("Choose an image under 3 MB.");
    setBusy(true);
    setError("");
    try {
      await sendReceipt(o.id, file);
    } catch (err: any) {
      setError(err.response?.data?.message ?? "Upload failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <button className="flex w-full cursor-pointer items-start justify-between gap-3 text-left" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>
          <span className="block text-base font-bold">{o.item} to {o.to}</span>
          <span className="text-slate-500">#{o.id.slice(0, 8)}{o.fee !== undefined && ` · ${o.fee} ETB`}</span>
        </span>
        <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${o.step === 1 ? "bg-amber-100 text-amber-800" : "bg-emerald-50 text-emerald-800"}`}>
          {o.step === 1 ? "Payment needed" : STEPS[o.step]}
        </span>
      </button>

      <div className="mt-4 flex gap-1" role="img" aria-label={`Progress: ${STEPS[o.step]}`}>
        {STEPS.map((s, i) => <span key={s} className={`h-1.5 flex-1 rounded-full ${i <= o.step ? "bg-[#143d2b]" : "bg-slate-200"}`} />)}
      </div>

      {o.step === 1 && (
        <form className="mt-4 rounded-xl bg-[#143d2b] p-4 text-[#f5ecd2] lg:grid lg:grid-cols-2 lg:items-center lg:gap-x-8 lg:p-5"
          onSubmit={(e) => { e.preventDefault(); upload(); }}>
          {o.rejected && <p className="mb-2 font-bold lg:col-span-2">Your last receipt was rejected. Please upload it again.</p>}
          <div>
            <p>Amount to pay</p>
            <p className="text-3xl font-extrabold">{o.fee} ETB</p>
            <p className="opacity-80">Send it to your bank or mobile money account, then upload the receipt.</p>
          </div>
          <div>
            <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#f5ecd2]/50 p-3 focus-within:outline-2 lg:mt-0">
              <FaCloudArrowUp /> <span className="truncate">{file?.name ?? "Choose receipt image"}</span>
              <input type="file" accept="image/*" required className="sr-only" onChange={(e) => setFile(e.target.files?.[0])} />
            </label>
            {error && <p role="alert" className="mt-2">{error}</p>}
            <button disabled={!file || busy} className="mt-2 w-full cursor-pointer rounded-lg bg-[#f5ecd2] py-2.5 font-bold text-[#143d2b] disabled:opacity-50">{busy ? "Uploading…" : "Submit receipt"}</button>
          </div>
        </form>
      )}

      {open && (
        <div className="mt-4 grid gap-5 border-t border-slate-100 pt-4 sm:grid-cols-2">
          <ol>
            {STEPS.map((s, i) => (
              <li key={s} className={`flex items-center gap-3 py-1 ${i <= o.step ? "font-semibold" : "text-slate-400"}`}>
                <span className={`flex size-5 items-center justify-center rounded-full text-[10px] ${i <= o.step ? "bg-[#143d2b] text-white" : "border border-slate-300"}`}>
                  {i <= o.step && <FaCheck />}
                </span>
                {s}
              </li>
            ))}
          </ol>
          <dl className="space-y-3">
            <div><dt className="text-slate-500">Pickup</dt><dd className="font-semibold">{o.from}</dd></div>
            <div><dt className="text-slate-500">Drop-off</dt><dd className="font-semibold">{o.drop}</dd></div>
          </dl>
        </div>
      )}
    </article>
  );
}