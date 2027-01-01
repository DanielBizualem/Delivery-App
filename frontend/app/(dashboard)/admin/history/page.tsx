"use client";

import { useEffect, useState } from "react";
import summeryApi from "../../../../common/summeryApi.js";
import Axios from "../../../../utils/Axios.js";
import { ui } from "../../../../components/admin/ui";
import { message, unwrap } from "../../../../components/admin/store";

type Order = {
  orderId: string; recipientFullname: string; pickupAddress: string;
  dropoffAddress: string; orderStatus: string; deliveredAt: string | null;
};

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState<Order[]>();
  const [error, setError] = useState("");

  useEffect(() => {
    Axios.get(summeryApi.orderHistory.url)
      .then((res) => setOrders(Array.isArray(res.data) ? res.data : unwrap(res.data)))
      .catch((err) => setError(message(err)));
  }, []);

  return (
    <>
      <div className="mb-5">
        <h1 className="text-xl font-bold tracking-tight text-slate-900">Order History</h1>
      </div>

      {error && <p role="alert" className="mb-3 text-red-600">{error}</p>}
      <div className={ui.scroll}>
        <table className={ui.table}>
          <thead><tr><th>Order</th><th>Recipient</th><th>Route</th><th>Status</th><th>Delivered at</th></tr></thead>
          <tbody>
            {orders?.map((o) => (
              <tr key={o.orderId}>
                <td>#{o.orderId.slice(0, 8)}</td>
                <td>{o.recipientFullname}</td>
                <td>{o.pickupAddress}<br />{o.dropoffAddress}</td>
                <td><span className="rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-800">Delivered</span></td>
                <td>{o.deliveredAt ? new Date(o.deliveredAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }) : "–"}</td>
              </tr>
            ))}
            {orders?.length === 0 && (
              <tr><td colSpan={5} className="text-center text-slate-500">No delivered orders yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}