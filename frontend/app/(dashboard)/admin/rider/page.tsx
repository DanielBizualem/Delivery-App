"use client";

import { useState } from "react";
import { read, useAdmin } from "../../../../components/admin/store";
import { ui } from "../../../../components/admin/ui";

export default function BikersPage() {
  const { bikers, setBikers, editBiker } = useAdmin();
  const [editing, setEditing] = useState<string>();
  const [removing, setRemoving] = useState<string>();
  const current = bikers.find((b) => b.id === editing);

  return (
    <>
      <h1 className={ui.h1}>Bikers</h1>
          <>
            <div className={ui.scroll}>
              <table className={ui.table}>
                <thead><tr><th>Name</th><th>Phone</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {bikers.map((b) => (
                    <tr key={b.id}>
                      <td>{b.name}</td><td>{b.phone}</td><td>{b.active ? b.status : "deactivated"}</td>
                      <td className={ui.row}>
                        <button className={ui.alt} onClick={() => setEditing(b.id)}>Edit</button>
                        <button className={ui.alt} disabled={b.status === "busy"} onClick={() => editBiker(b.id, { active: !b.active, status: "offline" })}>
                          {b.active ? "Deactivate" : "Activate"}
                        </button>
                        <button className={ui.alt} disabled={b.orders > 0} title={b.orders > 0 ? "Has orders, deactivate instead" : ""}
                          onClick={() => {
                            if (removing !== b.id) return setRemoving(b.id);
                            setBikers((l) => l.filter((x) => x.id !== b.id));
                            if (editing === b.id) setEditing(undefined);
                          }}>
                          {removing === b.id ? "Confirm delete" : "Delete"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <h2 className={ui.h2}>{current ? `Edit ${current.name}` : "Register a biker"}</h2>
            <form key={editing ?? "new"} className={`${ui.card} ${ui.row}`} onSubmit={(e) => {
              const d = read(e);
              if (current) editBiker(current.id, { name: d.fullname, phone: d.phoneNumber });
              else setBikers((l) => [...l, { id: crypto.randomUUID(), name: d.fullname, phone: d.phoneNumber, status: "offline", active: true, orders: 0 }]);
              setEditing(undefined);
              e.currentTarget.reset();
            }}>
              <input className={ui.input} name="fullname" placeholder="Full name" aria-label="Full name" defaultValue={current?.name} required />
              <input className={ui.input} name="phoneNumber" type="tel" placeholder="Phone number" aria-label="Phone number" defaultValue={current?.phone} required />
              {!current && (
                <>
                  <input className={ui.input} name="email" type="email" placeholder="Email" aria-label="Email" required />
                  <input className={ui.input} name="birthdate" type="date" aria-label="Birthdate" required />
                  <input className={ui.input} name="address" placeholder="Address" aria-label="Address" required />
                  <input className={ui.input} name="parentInfo" placeholder="Parent info" aria-label="Parent info" />
                </>
              )}
              <button className={ui.btn}>{current ? "Save changes" : "Register biker"}</button>
              {current && <button type="button" className={ui.alt} onClick={() => setEditing(undefined)}>Cancel</button>}
            </form>
          </>
    </>
  );
}