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

  return (
    <form className="mx-auto max-w-md" onSubmit={(e) => {
      e.preventDefault();
      if (stage < 2) return setStage(stage + 1);
      addOrder({ from: data.from, drop: data.drop, to: data.to, item: data.item });
      router.push("/dashboard");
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
        <p className="mt-4 rounded-xl bg-white p-4 text-slate-600">From <b>{data.from}</b> to <b>{data.drop}</b> for <b>{data.to}</b>. You’ll see the price before you pay.</p>
      )}
      <div className="mt-6 flex gap-2">
        {stage > 0 && <button type="button" onClick={() => setStage(stage - 1)} className="h-11 cursor-pointer rounded-xl border border-slate-300 px-5 font-bold">Back</button>}
        <button className="h-11 flex-1 cursor-pointer rounded-xl bg-[#143d2b] font-bold text-[#f5ecd2]">{stage < 2 ? "Continue" : "Place order"}</button>
      </div>
    </form>
  );
}