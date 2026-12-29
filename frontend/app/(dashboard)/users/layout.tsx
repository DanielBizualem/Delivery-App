"use client";

import { Manrope } from "next/font/google";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { FaClockRotateLeft, FaHouse, FaPlus } from "react-icons/fa6";
import Header from "../../../components/customer/Header";
import { CustomerProvider } from "../../../components/customer/store";

const font = Manrope({ subsets: ["latin"] });
const NAV = [
  ["/users", "Home", FaHouse],
  ["/users/new", "Send", FaPlus],
  ["/users/orders", "Activity", FaClockRotateLeft],
] as const;

export default function CustomerLayout({ children }: { children: ReactNode }) {
  const path = usePathname();
  const links = (style: string) => NAV.map(([href, name, Icon]) => (
    <Link key={href} href={href} aria-current={path === href ? "page" : undefined}
      className={`${style} ${path === href ? "bg-[#143d2b] text-[#f5ecd2]" : "text-slate-600 hover:bg-slate-100"}`}>
      <Icon aria-hidden="true" />{name}
    </Link>
  ));

  return (
    <CustomerProvider>
      <div className={`${font.className} min-h-dvh bg-[#f8f8f4] text-sm text-slate-900`}>
        <Header>
          <nav className="hidden gap-1 sm:flex">{links("flex items-center gap-2 rounded-full px-4 py-2 font-semibold")}</nav>
        </Header>
        <main className="mx-auto max-w-3xl px-4 pb-28 pt-6 sm:pb-10 lg:max-w-7xl lg:px-8">{children}</main>
        <nav className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-3 gap-2 border-t border-slate-200 bg-white px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:hidden">
          {links("flex flex-col items-center gap-1 rounded-xl py-2 text-xs font-semibold")}
        </nav>
      </div>
    </CustomerProvider>
  );
}