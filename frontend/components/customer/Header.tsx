"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { FaBox, FaRegBell, FaRegUser } from "react-icons/fa6";
import { STEPS, useCustomer } from "./store";
import { logout } from "../../utils/logout.js";
import Axios from "../../utils/Axios.js";
import summeryApi from "../../common/summeryApi.js";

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
  const [photo, setPhoto] = useState<string>();

  // load the profile photo, and reload it when the profile page changes it
  useEffect(() => {
    const loadPhoto = () =>
      Axios.get(summeryApi.profile.url)
        .then((res) => setPhoto(res.data.photoUrl ?? undefined))
        .catch(console.error);

    loadPhoto();
    window.addEventListener("profile-updated", loadPhoto);
    return () => window.removeEventListener("profile-updated", loadPhoto);
  }, []);

  // load saved read notifications
  useEffect(() => {
    Axios.get(summeryApi.readAlerts.url)
      .then((res) => {
        const ids: string[] = Array.isArray(res.data) ? res.data : res.data.data;
        setRead((prev) => [...new Set([...prev, ...ids])]);
      })
      .catch(console.error);
  }, []);

  // close popups on outside click or Escape
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!(e.target as Element).closest("[data-popup]")) setOpen(undefined);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(undefined);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const alerts = orders.filter((o) => o.step > 0).map((o) => ({ ...o, key: `${o.id}-${o.step}` }));
  const unread = alerts.filter((a) => !read.includes(a.key)).length;

  function markRead(ids: string[]) {
    const fresh = ids.filter((id) => !read.includes(id));
    if (!fresh.length) return;
    setRead((prev) => [...prev, ...fresh]); // update the badge immediately
    Axios.post(summeryApi.readAlerts.url, { ids: fresh })
      .catch(() => setRead((prev) => prev.filter((id) => !fresh.includes(id)))); // undo if saving fails
  }

  const toggle = (v: "alerts" | "profile") => setOpen(open === v ? undefined : v);
  const icon = "relative flex size-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50";
  const panel = "absolute right-3 top-12 z-10 overflow-hidden rounded-xl bg-white shadow-2xl ring-1 ring-slate-200";

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white px-7">
      <Link href="/users" className="text-base font-extrabold text-[#143d2b]">Your Delivery</Link>
      <div className="mx-auto">{children}</div>
      <button data-popup className={icon} aria-label={`Notifications (${unread} unread)`} aria-expanded={open === "alerts"} onClick={() => toggle("alerts")}>
        <FaRegBell />
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 min-w-4 rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
      <button data-popup className={`${icon} overflow-hidden`} aria-label="Profile" aria-expanded={open === "profile"} onClick={() => toggle("profile")}>
        {photo ? <img src={photo} alt="" className="size-full object-cover" /> : <FaRegUser />}
      </button>

      {open === "alerts" && (
        <div data-popup className={`${panel} w-[min(24rem,calc(100vw-5rem))]`}>
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <p className="text-base font-semibold text-slate-900">Notifications</p>
            <button className="cursor-pointer text-xs font-semibold text-[#143d2b] hover:underline disabled:opacity-40"
              disabled={unread === 0} onClick={() => markRead(alerts.map((a) => a.key))}>
              Mark all as read
            </button>
          </div>
          <div className="max-h-[70vh] overflow-y-auto">
            {alerts.length === 0 && <p className="px-4 py-8 text-center text-slate-500">Nothing new yet</p>}
            {alerts.map((a) => (
              <Link key={a.key} href="/users/orders" className="flex items-start gap-3 px-3 py-3 hover:bg-slate-100"
                onClick={() => { markRead([a.key]); setOpen(undefined); }}>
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
        <div data-popup className={`${panel} w-48 py-1`}>
          <Link href="/users/profile" className="block w-full px-4 py-2 text-left hover:bg-slate-50" onClick={() => setOpen(undefined)}>My profile</Link>
          <button className="block w-full px-4 py-2 text-left text-red-600 hover:bg-slate-50" onClick={handleLogout}>Log out</button>
        </div>
      )}
    </header>
  );
}