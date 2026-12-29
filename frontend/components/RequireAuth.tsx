"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { refreshSession } from "../utils/Axios.js";

const HOME: Record<string, string> = { admin: "/admin", biker: "/rider", customer: "/users" };

export default function RequireAuth({ role, children }: { role: "admin" | "rider" | "users"; children: ReactNode }) {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    refreshSession().then((session: any) => {
      if (!session) router.replace("/login");
      else if (session.user.role !== role) router.replace(HOME[session.user.role] ?? "/login");
      else setAllowed(true);
    });
  }, [role, router]);

  return allowed ? <>{children}</> : <p style={{ padding: 24 }}>Loading…</p>;
}