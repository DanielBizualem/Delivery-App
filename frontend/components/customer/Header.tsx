"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { FaBox, FaRegBell, FaRegUser } from "react-icons/fa6";
import { STEPS, useCustomer } from "./store";
import { logout } from "../../utils/logout.js";

const ago = (d: number) => (d === 0 ? "Today" : d === 1 ? "1 day ago" : `${d} days ago`);

async function handleLogout() {
  try {
    await logout();
  } catch {
    alert("Couldn’t log out. Please try again.");
  }
}

export default function Header({ children }: { children?: ReactNode }) {
  const { orders } = useCustomer();
  const [open, setOpen] = useState<"alerts" | "profile">();
  const [read, setRead] = useState<string[]>([]);
  const alerts = orders.filter((o) => o.step > 0).map((o) => ({ ...o, key: `${o.id}-${o.step}` }));
  const unread = alerts.filter((a) => !read.includes(a.key)).length;
  const toggle = (v: "alerts" | "profile") => setOpen(open === v ? undefined : v);
  const icon = "relative flex size-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600";
  const panel = "absolute right-3 top-12 z-10 overflow-hidden rounded-xl bg-white shadow-2xl ring-1 ring-slate-200";

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-slate-200 bg-white px-4"
      onKeyDown={(e) => e.key === "Escape" && setOpen(undefined)}>
      <Link href="/users" className="text-base font-extrabold text-[#143d2b]">Your Delivery</Link>
      <div className="mx-auto">{children}</div>
      <button className={icon} aria-label={`Notifications (${unread} unread)`} aria-expanded={open === "alerts"} onClick={() => toggle("alerts")}>
        <FaRegBell />
        {unread > 0 && <span className="absolute -right-1 -top-1 min-w-4 rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">{unread}</span>}
      </button>
      <button className={icon} aria-label="Profile" aria-expanded={open === "profile"} onClick={() => toggle("profile")}><FaRegUser /></button>

      {open === "alerts" && (
        <div className={`${panel} w-[min(24rem,calc(100vw-5rem))]`}>
          <p className="border-b border-slate-200 px-4 py-3 text-base font-semibold">Notifications</p>
          <div className="max-h-[70vh] overflow-y-auto">
            {alerts.length === 0 && <p className="px-4 py-8 text-center text-slate-500">Nothing new yet</p>}
            {alerts.map((a) => (
              <Link key={a.key} href="/users/orders" className="flex items-start gap-3 px-3 py-3 hover:bg-slate-100"
                onClick={() => { setRead((r) => [...r, a.key]); setOpen(undefined); }}>
                <span className={`mt-4 size-1.5 shrink-0 rounded-full ${read.includes(a.key) ? "" : "bg-blue-600"}`} />
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#143d2b] text-[#f5ecd2]"><FaBox /></span>
                <span>
                  <span className="block font-medium text-slate-900">Order #{a.id}: {STEPS[a.step]}</span>
                  <span className="block text-xs text-slate-400">{ago(a.daysAgo)}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
      {open === "profile" && (
        <div className={`${panel} w-48 py-1`}>
          {/* TODO: connect profile and logout */}
          <button className="block w-full px-4 py-2 text-left hover:bg-slate-50" onClick={() => setOpen(undefined)}>My profile</button>
          <button className="block w-full px-4 py-2 text-left text-red-600 hover:bg-slate-50" onClick={handleLogout}>Log out</button>
        </div>
      )}
    </header>
  );
}