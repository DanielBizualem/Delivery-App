"use client";

import { Manrope } from "next/font/google";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { FaBars, FaBox, FaChartColumn, FaHouse, FaMotorcycle, FaTags } from "react-icons/fa6";
import Header from "../../../components/admin/Header";
import { AdminProvider } from "../../../components/admin/store";

const font = Manrope({ subsets: ["latin"] });

const NAV = [
  ["/admin", "Overview", FaHouse],
  ["/admin/analytics", "Analytics", FaChartColumn],
  ["/admin/orders", "Orders", FaBox],
  ["/admin/rider", "Bikers", FaMotorcycle],
  ["/admin/price", "Pricing", FaTags],
] as const;

export default function AdminLayout({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [mini, setMini] = useState(false);

  const item = "h-10 items-center gap-3 whitespace-nowrap rounded-lg px-3";
  const label = mini ? "hidden" : "hidden md:inline";

  return (
    <AdminProvider>
      <div className={`${font.className} flex h-dvh bg-[#f8f8f4] text-sm text-[#1c2620]`}>
        <aside className={`flex w-[60px] shrink-0 flex-col gap-1 bg-[#143d2b] px-2.5 py-3 text-[#f5ecd2] transition-all ${mini ? "" : "md:w-56"}`}>
          <button className={`hidden md:flex ${item}`} onClick={() => setMini(!mini)} aria-label={mini ? "Expand sidebar" : "Collapse sidebar"}>
            <FaBars className="text-base" />
          </button>
          {NAV.map(([href, name, Icon]) => (
            <Link key={href} href={href} title={name} aria-label={name} aria-current={path === href ? "page" : undefined}
              className={`flex ${item} ${path === href ? "bg-[#f5ecd2] font-bold text-[#143d2b]" : ""}`}>
              <Icon /><span className={label}>{name}</span>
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