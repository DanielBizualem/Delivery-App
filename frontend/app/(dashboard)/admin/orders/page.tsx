"use client";

import { read, useAdmin, type Order } from "../../../../components/admin/store";
import { ui } from "../../../../components/admin/ui";

export default function OrdersPage() {
  const { orders, bikers, price, editOrder, editBiker } = useAdmin();

  function action(o: Order) {
    if (o.status === "assigned") return <span>With {o.biker}</span>;
    if (!o.fee) return (
      <form className={ui.row} onSubmit={(e) => {
        const d = read(e);
        editOrder(o.id, { kg: +d.kg, fee: +d.km * price.km + +d.kg * price.kg });
      }}>
        <input className={ui.input} name="km" type="number" min="0.1" step="0.1" placeholder="Distance km" aria-label="Distance in km" required />
        <input className={ui.input} name="kg" type="number" min="0.1" step="0.1" defaultValue={o.kg} aria-label="Weight in kg" required />
        <button className={ui.btn}>Set price</button>
        <a target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(o.from)}&destination=${encodeURIComponent(o.drop)}`}>Map</a>
      </form>
    );
    if (o.payment === "pending") return (
      <div className={ui.row}>
        {o.receiptUrl ? <a href={o.receiptUrl} target="_blank" rel="noreferrer">View receipt</a> : <span>No receipt preview</span>}
        <button className={ui.btn} onClick={() => editOrder(o.id, { payment: "paid" })}>Approve</button>
        <button className={ui.alt} onClick={() => editOrder(o.id, { payment: "rejected" })}>Reject</button>
      </div>
    );
    if (o.payment === "paid") return (
      <select className={ui.input} aria-label="Assign biker" value="" onChange={(e) => {
        const b = bikers.find((x) => x.id === e.target.value)!;
        editOrder(o.id, { status: "assigned", biker: b.name });
        editBiker(b.id, { status: "busy", orders: b.orders + 1 });
      }}>
        <option value="" disabled>Assign biker…</option>
        {bikers.filter((b) => b.active && b.status === "available").map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
      </select>
    );
    return <span>{o.payment === "rejected" ? "Waiting for a new receipt" : "Waiting for payment"}</span>;
  }


  return (
    <>
      <h1 className={ui.h1}>Orders</h1>
          <div className={ui.scroll}>
            <table className={ui.table}>
              <thead><tr><th>Order</th><th>Recipient</th><th>Route</th><th>Fee (ETB)</th><th>Next step</th></tr></thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}><td>#{o.id}</td><td>{o.to}</td><td>{o.from}<br />{o.drop}</td><td>{o.fee ?? "Not set"}</td><td>{action(o)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
    </>
  );
}