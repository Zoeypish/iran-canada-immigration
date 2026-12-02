"use client";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatMonth, formatNumber, type Locale } from "@/lib/i18n";

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

const tooltipStyle = {
  background: "var(--surface)",
  border: "1px solid var(--border)",
  borderRadius: 8,
  color: "var(--foreground)",
  fontSize: 13,
};

export type Row = Record<string, string | number | null>;

export function MonthlyLines({
  data,
  series,
  locale,
  percent = false,
}: {
  data: Row[];
  series: { key: string; label: string }[];
  locale: Locale;
  percent?: boolean;
}) {
  const fmt = (v: number) => (percent ? `${formatNumber(Math.round(v * 100), locale)}٪`.replace("٪", locale === "fa" ? "٪" : "%") : formatNumber(v, locale));
  return (
    <div dir="ltr" className="h-72 w-full">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
          <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
          <XAxis
            dataKey="month"
            tickFormatter={(m: string) => formatMonth(m, locale)}
            minTickGap={40}
            tick={{ fill: "var(--muted)", fontSize: 12 }}
            stroke="var(--border)"
          />
          <YAxis
            tickFormatter={fmt}
            width={56}
            tick={{ fill: "var(--muted)", fontSize: 12 }}
            stroke="var(--border)"
            domain={percent ? [0, 1] : [0, "auto"]}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            labelFormatter={(m) => formatMonth(String(m), locale)}
            formatter={(v: number) => fmt(v)}
          />
          {series.length > 1 && <Legend wrapperStyle={{ fontSize: 13 }} />}
          {series.map((s, i) => (
            <Line
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.label}
              stroke={COLORS[i % COLORS.length]}
              strokeWidth={2}
              dot={false}
              connectNulls
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StackedYears({
  data,
  series,
  locale,
}: {
  data: Row[];
  series: { key: string; label: string }[];
  locale: Locale;
}) {
  return (
    <div dir="ltr" className="h-80 w-full">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
          <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
          <XAxis
            dataKey="year"
            tickFormatter={(y: number) => formatNumber(y, locale).replace(/[٬,]/g, "")}
            tick={{ fill: "var(--muted)", fontSize: 12 }}
            stroke="var(--border)"
          />
          <YAxis tickFormatter={(v: number) => formatNumber(v, locale)} width={56} tick={{ fill: "var(--muted)", fontSize: 12 }} stroke="var(--border)" />
          <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => formatNumber(v, locale)} />
          <Legend wrapperStyle={{ fontSize: 13 }} />
          {series.map((s, i) => (
            <Bar key={s.key} dataKey={s.key} name={s.label} stackId="a" fill={COLORS[i % COLORS.length]} isAnimationActive={false} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
