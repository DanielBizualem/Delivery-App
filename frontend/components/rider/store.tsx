"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

// Sample data. Replace with API calls when you integrate.
export type Job = { id: string; to: string; phone: string; from: string; drop: string; item: string;
  step: number; daysAgo: number }; // step: 0 assigned, 1 accepted, 2 picked up, 3 delivered

const SAMPLE: Job[] = [
  { id: "1005", to: "Recipient E", phone: "0900000005", from: "Pickup address 5", drop: "Drop-off address 5", item: "Documents", step: 0, daysAgo: 0 },
  { id: "1002", to: "Recipient B", phone: "0900000002", from: "Pickup address 2", drop: "Drop-off address 2", item: "Clothes", step: 3, daysAgo: 2 },
  { id: "1001", to: "Recipient A", phone: "0900000001", from: "Pickup address 1", drop: "Drop-off address 1", item: "Phone", step: 3, daysAgo: 45 },
];

function useData() {
  const [jobs, setJobs] = useState(SAMPLE);
  const [online, setOnline] = useState(true);
  const advance = (id: string) =>
    setJobs((l) => l.map((j) => (j.id === id ? { ...j, step: Math.min(j.step + 1, 3) } : j)));
  return { jobs, advance, online, setOnline };
}

const Ctx = createContext<ReturnType<typeof useData> | null>(null);
export function BikerProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={useData()}>{children}</Ctx.Provider>;
}
export function useBiker() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useBiker must be used inside BikerProvider");
  return v;
}