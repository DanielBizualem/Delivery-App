"use client";

import Link from "next/link";
import { useState } from "react";
import { FaArrowRightFromBracket, FaRegBell, FaRegUser } from "react-icons/fa6";
import { useAdmin } from "./store";

export default function Header() {
  const { orders } = useAdmin();
  const [open, setOpen] = useState<"alerts" | "profile">();
  const close = () => setOpen(undefined);

  const alerts = [
    ...orders.filter((o) => !o.fee).map((o) => `Order #${o.id} needs a price`),
    ...orders.filter((o) => o.payment === "pending").map((o) => `Check payment for order #${o.id}`),
  ];

  const icon = "relative flex size-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50";
  const panel = "absolute right-4 top-12 z-10 w-72 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl";
  const row = "flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-slate-50";

  return (
    <header className="relative flex h-14 shrink-0 items-center justify-end gap-2 border-b border-slate-200 bg-white px-4 md:px-6"
      onKeyDown={(e) => e.key === "Escape" && close()}>
      <button className={icon} aria-label={`Notifications (${alerts.length})`} aria-expanded={open === "alerts"}
        onClick={() => setOpen(open === "alerts" ? undefined : "alerts")}>
        <FaRegBell />
        {alerts.length > 0 && (
          <span className="absolute -right-1 -top-1 min-w-4 rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">{alerts.length}</span>
        )}
      </button>
      <button className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-[#143d2b] text-xs font-bold text-[#f5ecd2]"
        aria-label="Profile" aria-expanded={open === "profile"} onClick={() => setOpen(open === "profile" ? undefined : "profile")}>
        SA
      </button>

      {open === "alerts" && (
        <div className={panel}>
          <p className="border-b border-slate-100 px-4 py-3 font-semibold text-slate-900">Notifications</p>
          {alerts.length === 0 && <p className="px-4 py-6 text-center text-slate-500">You’re all caught up</p>}
          {alerts.map((text) => (
            <Link key={text} href="/admin/orders" className={row} onClick={close}>
              <span className="size-2 shrink-0 rounded-full bg-[#143d2b]" />{text}
            </Link>
          ))}
        </div>
      )}
      {open === "profile" && (
        <div className={panel}>
          <div className="border-b border-slate-100 px-4 py-3">
            <p className="font-semibold text-slate-900">System Admin</p>
            <p className="text-xs text-slate-500">Administrator</p>
          </div>
          {/* TODO: connect profile and logout */}
          <button className={row} onClick={close}><FaRegUser /> My profile</button>
          <button className={`${row} border-t border-slate-100 text-red-600`} onClick={close}><FaArrowRightFromBracket /> Log out</button>
        </div>
      )}
    </header>
  );
}