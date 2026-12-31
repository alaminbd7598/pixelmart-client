"use client";

import {
  Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { money, monthName } from "@/lib/format";

const axis = { stroke: "#5b665f", fontSize: 13, tickLine: false, axisLine: false } as const;
const tooltip = {
  contentStyle: { borderRadius: 8, borderColor: "#e6e0d2", color: "#1b2a22" },
  cursor: { fill: "#f7f4ec" },
} as const;
const compactUsd = (value: number) => (value >= 1000 ? `$${+(value / 1000).toFixed(1)}k` : `$${value}`);

type Row = { month: string } & Record<string, number | string>;

/** One measure per chart, so money and counts never share an axis. */
export function MonthlyBars({ data, field, label, currency = false }: { data: Row[]; field: string; label: string; currency?: boolean }) {
  if (data.every((row) => !row[field])) return <NoData text="Nothing in the last six months yet." />;
  return (
    <figure>
      <div className="h-64" role="img" aria-label={`${label} per month for the last six months`}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ left: 0, right: 8, top: 8 }}>
            <CartesianGrid vertical={false} stroke="#e6e0d2" />
            <XAxis dataKey="month" tickFormatter={monthName} {...axis} />
            <YAxis width={48} allowDecimals={false} tickFormatter={currency ? compactUsd : undefined} {...axis} />
            <Tooltip {...tooltip} labelFormatter={(value) => monthName(String(value))} formatter={(value) => [currency ? money(Number(value)) : value, label]} />
            <Bar isAnimationActive={false} dataKey={field} name={label} fill="#15482f" radius={[4, 4, 0, 0]} maxBarSize={44} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}

export function MonthlyLine({ data, field, label }: { data: Row[]; field: string; label: string }) {
  return (
    <div className="h-64" role="img" aria-label={`${label} per month for the last six months`}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ left: 0, right: 12, top: 8 }}>
          <CartesianGrid vertical={false} stroke="#e6e0d2" />
          <XAxis dataKey="month" tickFormatter={monthName} padding={{ left: 12, right: 12 }} {...axis} />
          <YAxis width={40} allowDecimals={false} {...axis} />
          <Tooltip {...tooltip} labelFormatter={(value) => monthName(String(value))} formatter={(value) => [value, label]} />
          <Line isAnimationActive={false} dataKey={field} name={label} stroke="#c5431a" strokeWidth={2.5} dot={{ r: 4, fill: "#c5431a" }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Sorted bars compare categories more clearly than slices of a pie. */
export function CategoryBars({ data }: { data: { name: string; count: number }[] }) {
  if (!data.length) return <NoData text="There are no products yet." />;
  return (
    <div style={{ height: data.length * 40 + 24 }} role="img" aria-label="Number of products in each category">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 0, right: 36 }}>
          <XAxis type="number" hide allowDecimals={false} />
          <YAxis type="category" dataKey="name" width={160} {...axis} />
          <Tooltip {...tooltip} formatter={(value) => [value, "Products"]} />
          <Bar isAnimationActive={false} dataKey="count" fill="#15482f" radius={[0, 4, 4, 0]} maxBarSize={20} label={{ position: "right", fill: "#1b2a22", fontSize: 13 }} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

const NoData = ({ text }: { text: string }) => (
  <p className="muted grid h-64 place-items-center rounded-field bg-base-200 px-6 text-center">{text}</p>
);
