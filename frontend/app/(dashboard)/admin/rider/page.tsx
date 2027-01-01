"use client";

import { useEffect, useState } from "react";
import summeryApi from "../../../../common/summeryApi.js";
import Axios from "../../../../utils/Axios.js";
import { ui } from "../../../../components/admin/ui";
import { read, unwrap, url, useAdmin } from "../../../../components/admin/store";

const ranges = [["7d", "Last 7 days"], ["30d", "Last 30 days"], ["90d", "Last 90 days"], ["year", "This year"]];

export default function BikersPage() {
  const { bikers, error, run } = useAdmin();
  const [editing, setEditing] = useState<string>();
  const [password, setPassword] = useState("");
  const current = bikers.find((b) => b.id === editing);
  const [range, setRange] = useState("7d");
  const [delivered, setDelivered] = useState<Record<string, number>>();

  useEffect(() => {
    let ignore = false; // skips a late response from an earlier filter
    setDelivered(undefined);
    Axios.get(summeryApi.getRiders.url, { params: { range } }) // use your GET bikers key
      .then((res) => {
        const list: { bikerId: string; deliveredCount: number }[] = unwrap(res.data) ?? res.data;
        if (!ignore) setDelivered(Object.fromEntries(list.map((r) => [r.bikerId, r.deliveredCount])));
      })
      .catch(console.error);
    return () => { ignore = true; };
  }, [range]);

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold tracking-tight text-slate-900">Bikers</h1>
        <select className={`${ui.input} ml-auto cursor-pointer`} aria-label="Delivery period" value={range} onChange={(e) => setRange(e.target.value)}>
          {ranges.map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>

      {error && <p role="alert" className="mb-3 text-red-600">{error}</p>}
      {password && (
        <p className={`${ui.card} mb-3`}>Temporary password (shown once): <code className="font-bold text-slate-900">{password}</code>{" "}
          <button className={ui.alt} onClick={() => setPassword("")}>Done</button></p>
      )}
      <div className={ui.scroll}>
        <table className={ui.table}>
          <thead><tr><th>Name</th><th>Phone</th><th>Status</th><th>Delivered</th><th>Actions</th></tr></thead>
          <tbody>
            {bikers.map((b) => (
              <tr key={b.id}>
                <td>{b.name}</td><td>{b.phone}</td><td>{b.active ? b.status : "deactivated"}</td>
                <td>{delivered ? delivered[b.id] ?? 0 : "…"}</td>
                <td className={ui.row}>
                  <button className={ui.alt} onClick={() => setEditing(b.id)}>Edit</button>
                  <button className={ui.alt} disabled={b.status === "busy"}
                    onClick={() => run(() => Axios.patch(url(summeryApi.changeRiderStatus, b.id), { isActive: !b.active }))}>
                    {b.active ? "Deactivate" : "Activate"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className={ui.h2}>{current ? `Edit ${current.name}` : "Register a biker"}</h2>
      <form key={editing ?? "new"} className={`${ui.card} ${ui.row}`} onSubmit={async (e) => {
        const d = read(e);
        const form = e.currentTarget;
        const res = await run(() => current
          ? Axios.patch(url(summeryApi.updateRider, current.id), d)
          : Axios.post(summeryApi.registerNewRider.url, d));
        if (!res) return;
        if (!current) setPassword(unwrap(res.data)?.temporaryPassword ?? res.data.temporaryPassword ?? "");
        setEditing(undefined);
        form.reset();
      }}>
        <input className={ui.input} name="fullname" placeholder="Full name" aria-label="Full name" defaultValue={current?.name} required />
        <input className={ui.input} name="phoneNumber" type="tel" placeholder="Phone number" aria-label="Phone number" defaultValue={current?.phone} required />
        <input className={ui.input} name="email" type="email" placeholder="Email" aria-label="Email" defaultValue={current?.email} required />
        {!current && (
          <>
            <input className={ui.input} name="birthdate" type="date" aria-label="Birthdate" required />
            <input className={ui.input} name="address" placeholder="Address" aria-label="Address" required />
            <input className={ui.input} name="parentInfo" placeholder="Parent info" aria-label="Parent info" />
          </>
        )}
        <button className={ui.btn}>{current ? "Save changes" : "Register biker"}</button>
        {current && <button type="button" className={ui.alt} onClick={() => setEditing(undefined)}>Cancel</button>}
      </form>
    </>
  );
}