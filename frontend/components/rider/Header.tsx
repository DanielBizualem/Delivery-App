"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { FaBox, FaRegBell, FaRegUser } from "react-icons/fa6";
import { useBiker } from "./store";
import { logout } from "../../utils/logout.js";

export default function Header({ children }: { children?: ReactNode }) {
  const { jobs } = useBiker();
  const [open, setOpen] = useState<"alerts" | "profile">();
  const alerts = jobs.filter((j) => j.step === 0);
  const toggle = (v: "alerts" | "profile") => setOpen(open === v ? undefined : v);
  const icon = "relative flex size-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600";
  const panel = "absolute right-3 top-14 z-10 overflow-hidden rounded-xl bg-white shadow-2xl ring-1 ring-slate-200";

  async function handleLogout() {
    try {
      await logout();
    } catch {
      alert("Couldn’t log out. Please try again.");
    }
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-slate-200 bg-white px-4"
      onKeyDown={(e) => e.key === "Escape" && setOpen(undefined)}>
      <Link href="/rider" className="text-base font-extrabold text-[#143d2b]">Your Delivery</Link>
      <div className="mx-auto">{children}</div>
      <button className={icon} aria-label={`Notifications (${alerts.length})`} aria-expanded={open === "alerts"} onClick={() => toggle("alerts")}>
        <FaRegBell />
        {alerts.length > 0 && <span className="absolute -right-1 -top-1 min-w-4 rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">{alerts.length}</span>}
      </button>
      <button className={icon} aria-label="Profile" aria-expanded={open === "profile"} onClick={() => toggle("profile")}><FaRegUser /></button>

      {open === "alerts" && (
        <div className={`${panel} w-[min(24rem,calc(100vw-1.5rem))]`}>
          <p className="border-b border-slate-200 px-4 py-3 text-base font-semibold">Notifications</p>
          {alerts.length === 0 && <p className="px-4 py-8 text-center text-slate-500">No new assignments</p>}
          {alerts.map((j) => (
            <Link key={j.id} href="/rider" className="flex items-center gap-3 px-4 py-3 hover:bg-slate-100" onClick={() => setOpen(undefined)}>
              <span className="flex size-10 items-center justify-center rounded-full bg-[#143d2b] text-[#f5ecd2]"><FaBox /></span>
              <span><span className="block font-medium">New order #{j.id.slice(0, 8)}</span><span className="block text-xs text-slate-400">{j.from}</span></span>
            </Link>
          ))}
        </div>
      )}
      {open === "profile" && (
        <div className={`${panel} w-48 py-1`}>
          {/* TODO: connect password change */}
          <button className="block w-full px-4 py-2 text-left hover:bg-slate-50" onClick={() => setOpen(undefined)}>Change password</button>
          <button className="block w-full px-4 py-2 text-left text-red-600 hover:bg-slate-50" onClick={handleLogout}>Log out</button>
        </div>
      )}
    </header>
  );
}