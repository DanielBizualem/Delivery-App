"use client";

import { Manrope } from "next/font/google";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { FaBars, FaBox, FaChartColumn, FaHouse, FaMotorcycle, FaCircleCheck, FaTags, FaCircleUser } from "react-icons/fa6";
import Header from "../../../components/admin/Header";
import { AdminProvider } from "../../../components/admin/store";

const font = Manrope({ subsets: ["latin"] });

const NAV = [
  ["/admin/analytics", "Analytics", FaChartColumn],
  ["/admin/orders", "Orders", FaBox],
  ["/admin/rider", "Riders", FaMotorcycle],
  ["/admin/history", "Delivered", FaCircleCheck],
  ["/admin/price", "Pricing", FaTags],
  ["/admin/profile", "Profile", FaCircleUser],
] as const;

export default function AdminLayout({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [mini, setMini] = useState(false);

  const item = "h-10 items-center gap-3 whitespace-nowrap rounded-lg px-2.5";
  const label = mini ? "hidden" : "hidden md:inline";

  return (
    <AdminProvider>
      <div className={`${font.className} flex h-dvh bg-[#f8f8f4] text-sm text-[#1c2620]`}>
        <aside className={`flex w-[60px] shrink-0 flex-col gap-1 bg-[#143d2b] px-2.5 py-3 text-[#f5ecd2] transition-all ${mini ? "" : "md:w-56"}`}>
        <div className={`-mx-2.5 -mt-3 mb-3 hidden h-14 shrink-0 items-center border-b border-white/15 md:flex ${mini ? "justify-center" : "justify-between pl-5 pr-2.5"}`}>
          {!mini && <span className="text-lg font-bold tracking-tight">Delivery</span>}
          <button className="flex size-10 cursor-pointer items-center justify-center rounded-lg hover:bg-white/10"
            onClick={() => setMini(!mini)} aria-label={mini ? "Expand sidebar" : "Collapse sidebar"}>
            <FaBars className="text-lg" />
          </button>
        </div>
          {NAV.map(([href, name, Icon]) => (
            <Link key={href} href={href} title={name} aria-label={name} aria-current={path === href ? "page" : undefined}
              className={`flex ${item} ${path === href ? "bg-[#f5ecd2] font-bold text-[#143d2b]" : "hover:bg-white/10"}`}>
              <Icon className="shrink-0 text-xl" /><span className={label}>{name}</span>
            </Link>
          ))}
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <Header />
          <main className="min-h-0 flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
        </div>
      </div>
    </AdminProvider>
  );
}