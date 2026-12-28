"use client";

import { useState, type ReactElement } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { STATS, useAdmin } from "../../../../components/admin/store";
import { ui } from "../../../../components/admin/ui";

const COLORS = ["#143d2b", "#c99a3f", "#6fae86"];

// sample labels, one per value in STATS
const LABELS: Record<string, string[]> = {
  "7d": ["Day 1", "Day 2", "Day 3", "Day 4", "Day 5", "Day 6", "Day 7"],
  "30d": ["Week 1", "Week 2", "Week 3", "Week 4"],
  "90d": ["Month 1", "Month 2", "Month 3"],
  year: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};

function Chart({ title, children }: { title: string; children: ReactElement }) {
  return (
    <section className={ui.card}>
      <h2 className="mb-4 font-semibold text-slate-900">{title}</h2>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer>
      </div>
    </section>
  );
}

export default function AnalyticsPage() {
  const { orders, bikers } = useAdmin();
  const [range, setRange] = useState("7d");
  const stats = STATS[range];
  const trend = stats.bars.map((value, i) => ({ name: LABELS[range][i], Orders: value }));
  const status = ["pending", "assigned"].map((s) => ({ name: s, value: orders.filter((o) => o.status === s).length }));
  const ranking = bikers.map((b) => ({ name: b.name, Orders: b.orders }));

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold tracking-tight text-slate-900">Analytics</h1>
        <select className={`${ui.input} ml-auto cursor-pointer`} aria-label="Date range" value={range} onChange={(e) => setRange(e.target.value)}>
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
          <option value="90d">Last 90 days</option>
          <option value="year">This year</option>
        </select>
      </div>

      <div className={ui.cards}>
        <div className={ui.card}>New customers<b>{stats.customers}</b></div>
        <div className={ui.card}>Orders<b>{stats.orders}</b></div>
        <div className={ui.card}>Revenue (ETB)<b>{stats.revenue.toLocaleString("en-US")}</b></div>
        <div className={ui.card}>Registered bikers<b>{bikers.length}</b></div>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <div className="xl:col-span-2">
          <Chart title="Order trend">
            <AreaChart data={trend} margin={{ left: -20 }}>
              <CartesianGrid stroke="#eef0f2" vertical={false} />
              <XAxis dataKey="name" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip />
              <Area type="monotone" dataKey="Orders" stroke="#143d2b" strokeWidth={2} fill="#143d2b" fillOpacity={0.12} />
            </AreaChart>
          </Chart>
        </div>
        <Chart title="Current orders by status">
          <PieChart>
            <Pie data={status} dataKey="value" nameKey="name" innerRadius={60} outerRadius={95} paddingAngle={3} label>
              {status.map((s, i) => <Cell key={s.name} fill={COLORS[i]} />)}
            </Pie>
            <Tooltip />
          </PieChart>
        </Chart>
        <Chart title="Orders per biker">
          <BarChart data={ranking} margin={{ left: -20 }}>
            <CartesianGrid stroke="#eef0f2" vertical={false} />
            <XAxis dataKey="name" tickLine={false} axisLine={false} />
            <YAxis tickLine={false} axisLine={false} allowDecimals={false} />
            <Tooltip cursor={{ fill: "#f1f5f9" }} />
            <Bar dataKey="Orders" fill="#c99a3f" radius={[6, 6, 0, 0]} maxBarSize={48} />
          </BarChart>
        </Chart>
      </div>
    </>
  );
}