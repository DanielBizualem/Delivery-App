"use client";

import { useAdmin } from "../../../components/admin/store";
import { ui } from "../../../components/admin/ui";

export default function OverviewPage() {
  const { orders, bikers } = useAdmin();

  return (
    <>
      <h1 className={ui.h1}>Overview</h1>
      <div className={ui.cards}>
        <div className={ui.card}>Pending orders<b>{orders.filter((o) => o.status === "pending").length}</b></div>
        <div className={ui.card}>Need a price<b>{orders.filter((o) => !o.fee).length}</b></div>
        <div className={ui.card}>Payments to check<b>{orders.filter((o) => o.payment === "pending").length}</b></div>
        <div className={ui.card}>Available bikers<b>{bikers.filter((b) => b.active && b.status === "available").length}</b></div>
      </div>
    </>
  );
}