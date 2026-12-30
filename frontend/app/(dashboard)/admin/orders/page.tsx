"use client";

import summeryApi from "../../../../common/summeryApi.js";
import Axios from "../../../../utils/Axios.js";
import { ui } from "../../../../components/admin/ui";
import { read, url, useAdmin, type Order } from "../../../../components/admin/store";

export default function OrdersPage() {
  const { orders, bikers, error, run } = useAdmin();

  function action(o: Order) {
    if (o.status !== "pending") return <span>{o.biker} · {o.status === "picked_up" ? "On the way" : o.accepted ? "Accepted" : "Waiting to accept"}</span>;

    if (!o.fee) return (
      <form className={ui.row} onSubmit={(e) => {
        const d = read(e);
        run(() => Axios.patch(url(summeryApi.quoteOrder, o.id), { distanceKm: Number(d.km), weightKg: Number(d.kg) }));
      }}>
        <input className={ui.input} name="km" type="number" min="0.1" step="0.01" placeholder="Distance km" aria-label="Distance in km" required />
        <input className={ui.input} name="kg" type="number" min="0.1" step="0.01" defaultValue={o.kg} placeholder="Weight kg" aria-label="Weight in kg" required />
        <button className={ui.btn}>Set price</button>
        <a target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(o.from)}&destination=${encodeURIComponent(o.drop)}`}>Map</a>
      </form>
    );

    const verify = (approved: boolean) => run(() => Axios.patch(url(summeryApi.verifyPayment, o.id), { approved }));
    if (o.payment === "pending") return (
      <div className={ui.row}>
        <a className="underline" href={o.receiptUrl} target="_blank" rel="noreferrer">View receipt</a>
        <button className={ui.btn} onClick={() => verify(true)}>Approve</button>
        <button className={ui.alt} onClick={() => verify(false)}>Reject</button>
      </div>
    );

    if (o.payment === "paid") return (
      <select className={ui.input} aria-label="Assign rider" value=""
        onChange={(e) => { const bikerId = e.target.value; run(() => Axios.patch(url(summeryApi.assignOrder, o.id), { bikerId })); }}>
        <option value="" disabled>Assign rider…</option>
        {bikers.filter((b) => b.active && b.status === "available").map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
      </select>
    );
    return <span>{o.payment === "rejected" ? "Waiting for a new receipt" : "Waiting for payment"}</span>;
  }

  return (
    <>
      <h1 className={ui.h1}>Orders</h1>
      {error && <p role="alert" className="mb-3 text-red-600">{error}</p>}
      <div className={ui.scroll}>
        <table className={ui.table}>
          <thead><tr><th>Order</th><th>Recipient</th><th>Route</th><th>Fee (ETB)</th><th>Next step</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}><td>#{o.id.slice(0, 8)}</td><td>{o.to}</td><td>{o.from}<br />{o.drop}</td><td>{o.fee ?? "Not set"}</td><td>{action(o)}</td></tr>
            ))}
            {orders.length === 0 && <tr><td colSpan={5}>No open orders.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}