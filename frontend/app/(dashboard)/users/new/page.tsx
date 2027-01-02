"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCustomer } from "../../../../components/customer/store";

const STAGES = [
  { title: "Where from and to?", fields: [["from", "Pickup address"], ["drop", "Drop-off address"]] },
  { title: "Who receives it?", fields: [["to", "Recipient full name"], ["phone", "Recipient phone"]] },
  { title: "What are you sending?", fields: [["item", "Item description"], ["kg", "Weight in kg (optional)"]] },
];

export default function SendPage() {
  const { addOrder } = useCustomer();
  const router = useRouter();
  const [stage, setStage] = useState(0);
  const [data, setData] = useState<Record<string, string>>({});
  const { title, fields } = STAGES[stage];
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function placeOrder() {
    setBusy(true);
    setError("");
    try {
      await addOrder({
        pickupAddress: data.from,
        dropoffAddress: data.drop,
        recipientFullname: data.to,
        contactPhone: data.phone,
        itemDescription: data.item,
        weightKg: data.kg ? Number(data.kg) : undefined,
      });
      router.push("/users");
    } catch (err: any) {
      setError(err.response?.data?.message ?? "Couldn’t place the order. Please try again.");
      setBusy(false);
    }
  }

  return (
    <form className="mx-auto max-w-md lg:mt-8 lg:max-w-xl lg:rounded-2xl lg:border lg:border-slate-200 lg:bg-white lg:p-10 lg:shadow-sm"
      onSubmit={(e) => {
        e.preventDefault();
        if (stage < 2) return setStage(stage + 1);
        placeOrder();
      }}>
      <p className="text-slate-500">Step {stage + 1} of 3</p>
      <div className="my-2 flex gap-1.5">
        {STAGES.map((s, i) => <span key={s.title} className={`h-1.5 flex-1 rounded-full ${i <= stage ? "bg-[#143d2b]" : "bg-slate-200"}`} />)}
      </div>
      <h1 className="mb-5 mt-4 text-2xl font-extrabold">{title}</h1>
      <div className="space-y-4">
        {fields.map(([name, label]) => (
          <label key={name} className="block font-semibold text-slate-700">
            {label}
            <input name={name} required={name !== "kg"} value={data[name] ?? ""}
              type={name === "kg" ? "number" : name === "phone" ? "tel" : "text"}
              min={name === "kg" ? 0.1 : undefined} step={name === "kg" ? 0.1 : undefined}
              onChange={(e) => setData({ ...data, [name]: e.target.value })}
              className="mt-1 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 font-normal focus:outline-2 focus:outline-[#143d2b]" />
          </label>
        ))}
      </div>
      {stage === 2 && (
        <p className="mt-4 rounded-xl bg-white p-4 text-slate-600 lg:bg-slate-50">From <b>{data.from}</b> to <b>{data.drop}</b> for <b>{data.to}</b>. You’ll see the price before you pay.</p>
      )}
      {error && <p role="alert" className="mt-4 text-red-600">{error}</p>}
      <div className="mt-6 flex gap-2">
        {stage > 0 && <button type="button" onClick={() => setStage(stage - 1)} className="h-11 cursor-pointer rounded-xl border border-slate-300 px-5 font-bold">Back</button>}
        <button disabled={busy} className="h-11 flex-1 cursor-pointer rounded-xl bg-[#143d2b] font-bold text-[#f5ecd2] disabled:opacity-60">{stage < 2 ? "Continue" : busy ? "Placing order…" : "Place order"}</button>
      </div>
    </form>
  );
}