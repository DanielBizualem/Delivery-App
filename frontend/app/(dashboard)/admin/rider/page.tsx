"use client";

import { useState } from "react";
import summeryApi from "../../../../common/summeryApi.js";
import Axios from "../../../../utils/Axios.js";
import { ui } from "../../../../components/admin/ui";
import { read, unwrap, url, useAdmin } from "../../../../components/admin/store";

export default function BikersPage() {
  const { bikers, error, run } = useAdmin();
  const [editing, setEditing] = useState<string>();
  const [password, setPassword] = useState("");
  const current = bikers.find((b) => b.id === editing);

  return (
    <>
      <h1 className={ui.h1}>Bikers</h1>
      {error && <p role="alert" className="mb-3 text-red-600">{error}</p>}
      {password && (
        <p className={`${ui.card} mb-3`}>Temporary password (shown once): <code className="font-bold text-slate-900">{password}</code>{" "}
          <button className={ui.alt} onClick={() => setPassword("")}>Done</button></p>
      )}
      <div className={ui.scroll}>
        <table className={ui.table}>
          <thead><tr><th>Name</th><th>Phone</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {bikers.map((b) => (
              <tr key={b.id}>
                <td>{b.name}</td><td>{b.phone}</td><td>{b.active ? b.status : "deactivated"}</td>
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