"use client";

import { useEffect, useState, type ReactElement } from "react";
import summeryApi from "../../../../common/summeryApi.js";
import Axios from "../../../../utils/Axios.js";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { message, unwrap } from "../../../../components/admin/store";
import { ui } from "../../../../components/admin/ui";

const COLORS = ["#143d2b", "#c99a3f", "#6fae86", "#64748b", "#b23a2b"];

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
  const [range, setRange] = useState("7d");
  const [stats, setStats] = useState<any>();
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;
    Axios.get(summeryApi.adminAnalytics.url, { params: { range } })
      .then((res) => { if (current) { setStats(unwrap(res.data)); setError(""); } })
      .catch((err) => { if (current) setError(message(err)); });
    return () => { current = false; };
  }, [range]);

  const trend = stats?.orders.daily.map((d: any) => ({ name: d.date.slice(5), Orders: d.total })) ?? [];
  const status: { name: string; value: number }[] = stats?.orders.byStatus.map((s: any) => ({ name: s.status, value: s.total })) ?? [];
  const ranking = stats?.topBikers.map((b: any) => ({ name: b.fullname, Orders: b.delivered })) ?? [];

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

      {error && <p role="alert" className="mb-3 text-red-600">{error}</p>}
      <div className={ui.cards}>
        <div className={ui.card}>New customers<b>{stats?.customers.new ?? "–"}</b></div>
        <div className={ui.card}>Orders<b>{stats?.orders.total ?? "–"}</b></div>
        <div className={ui.card}>Revenue (ETB)<b>{stats?.revenue.toLocaleString("en-US") ?? "–"}</b></div>
        <div className={ui.card}>Registered bikers<b>{stats?.bikers.total ?? "–"}</b></div>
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
        <Chart title="Orders by status">
          <PieChart>
            <Pie data={status} dataKey="value" nameKey="name" innerRadius={60} outerRadius={95} paddingAngle={3} label>
              {status.map((s, i) => <Cell key={s.name} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Tooltip />
          </PieChart>
        </Chart>
        <Chart title="Top bikers (delivered)">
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