"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FaArrowRightFromBracket, FaBox, FaReceipt, FaRegBell, FaRegUser } from "react-icons/fa6";
import { useAdmin } from "./store";
import { logout } from "../../utils/logout.js";
import Axios from "../../utils/Axios.js";
import summeryApi from "../../common/summeryApi.js";

function timeAgo(minutes = 0) {
  if (minutes < 1) return "Just now";
  const [value, unit] = minutes < 60 ? [minutes, "minute"]
    : minutes < 1440 ? [minutes / 60, "hour"]
    : [minutes / 1440, "day"];
  const n = Math.floor(value);
  return `${n} ${unit}${n === 1 ? "" : "s"} ago`;
}

export default function Header() {
  const { orders } = useAdmin();
  const [open, setOpen] = useState<"alerts" | "profile">();
  const close = () => setOpen(undefined);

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

  function markRead(ids: string[]) {
    const fresh = ids.filter((id) => !read.includes(id));
    if (!fresh.length) return;
    setRead((prev) => [...prev, ...fresh]); // update the badge immediately
    Axios.post(summeryApi.readAlerts.url, { ids: fresh })
      .catch(() => setRead((prev) => prev.filter((id) => !fresh.includes(id)))); // undo if saving fails
  }

  const alerts = orders
    .filter((o) => o.status === "pending" && (!o.fee || o.payment === "pending"))
    .map((o) => ({
      id: `${o.id}-${o.fee ? "payment" : "price"}`,
      title: o.fee ? `Payment receipt for order #${o.id.slice(0, 8)}` : `New order #${o.id.slice(0, 8)} needs a price`,
      detail: o.fee ? `${o.to} · ${o.fee} ETB to verify` : o.kg ? `${o.to} · ${o.kg} kg` : o.to,
      Icon: o.fee ? FaReceipt : FaBox,
      minutes: o.minutesAgo ?? 0,
    }))
    .sort((a, b) => a.minutes - b.minutes);
  const unread = alerts.filter((a) => !read.includes(a.id)).length;

  const icon = "relative flex size-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50";
  const panel = "absolute right-4 top-12 z-10 w-72 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl";
  const row = "flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-slate-50";

  return (
    <header className="relative flex h-14 shrink-0 items-center justify-end gap-4 border-b border-slate-200 bg-white px-4 md:px-7">
      <button data-popup className={icon} aria-label={`Notifications (${unread} unread)`} aria-expanded={open === "alerts"}
        onClick={() => setOpen(open === "alerts" ? undefined : "alerts")}>
        <FaRegBell />
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 min-w-4 rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
      <button data-popup className="flex size-9 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-[#143d2b] text-xs font-bold text-[#f5ecd2]"
        aria-label="Profile" aria-expanded={open === "profile"} onClick={() => setOpen(open === "profile" ? undefined : "profile")}>
        {photo ? <img src={photo} alt="" className="size-full object-cover" /> : "SA"}
      </button>

      {open === "alerts" && (
        <div data-popup className="absolute right-2 top-12 z-10 w-[min(26rem,calc(100vw-5rem))] overflow-hidden rounded-xl bg-white shadow-2xl ring-1 ring-slate-200">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <p className="text-base font-semibold text-slate-900">Notifications</p>
            <button className="cursor-pointer text-xs font-semibold text-[#143d2b] hover:underline disabled:opacity-40"
              disabled={unread === 0} onClick={() => markRead(alerts.map((a) => a.id))}>
              Mark all as read
            </button>
          </div>
          <div className="max-h-[70vh] overflow-y-auto py-1">
            {alerts.length === 0 && <p className="px-4 py-10 text-center text-slate-500">You’re all caught up</p>}
            {alerts.map(({ id, title, detail, Icon, minutes }) => (
              <Link key={id} href="/admin/orders" className="flex items-start gap-3 py-3 pl-2 pr-4 hover:bg-slate-100"
                onClick={() => { markRead([id]); close(); }}>
                <span className={`mt-4 size-1.5 shrink-0 rounded-full ${read.includes(id) ? "" : "bg-blue-600"}`} />
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#143d2b] text-[#f5ecd2]"><Icon /></span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 font-medium leading-snug text-slate-900">{title}</span>
                  <span className="block truncate text-xs text-slate-600">{detail}</span>
                  <span className="mt-1 block text-xs text-slate-400">{timeAgo(minutes)}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
      {open === "profile" && (
        <div data-popup className={panel}>
          <div className="border-b border-slate-100 px-4 py-3">
            <p className="font-semibold text-slate-900">System Admin</p>
            <p className="text-xs text-slate-500">Administrator</p>
          </div>
          <Link href="/admin/profile" className={row} onClick={close}><FaRegUser /> My profile</Link>
          <button className={`${row} border-t border-slate-100 text-red-600`}
            onClick={() => logout().catch(() => alert("Couldn’t log out. Please try again."))}><FaArrowRightFromBracket /> Log out</button>
        </div>
      )}
    </header>
  );
}