"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatMoney } from "@/lib/format";

type LedgerBarItem = {
  name: string;
  amount: number;
  color: string;
};

/** 坐标轴/条形标签：按实际金额显示，不取整缩写 */
function exactMoney(v: number) {
  if (!Number.isFinite(v)) return "";
  return Number(v).toLocaleString("zh-CN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

function ChartTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: LedgerBarItem }>;
}) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="chart-tooltip">
      <div className="flex items-center gap-2">
        <span
          className="inline-block h-2.5 w-2.5 rounded-full"
          style={{ background: item.color }}
        />
        <strong>{item.name}</strong>
      </div>
      <div className="mt-1 text-sm" style={{ color: "#0d5c4d" }}>
        {formatMoney(item.amount)}
      </div>
    </div>
  );
}

export function StatsCharts({ ledgerBars }: { ledgerBars: LedgerBarItem[] }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setReady(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  const data = useMemo(
    () =>
      [...ledgerBars]
        .filter((d) => d.amount > 0)
        .sort((a, b) => b.amount - a.amount)
        .map((d) => ({
          ...d,
          label: d.name.length > 8 ? `${d.name.slice(0, 8)}…` : d.name,
        })),
    [ledgerBars]
  );

  const total = useMemo(
    () => data.reduce((sum, d) => sum + d.amount, 0),
    [data]
  );

  const chartHeight = Math.max(220, data.length * 48 + 36);

  return (
    <section className="card chart-panel mb-4">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h3 className="chart-title" style={{ marginBottom: 2 }}>
            各礼金本金额
          </h3>
          <p className="muted m-0 text-xs">按金额从高到低 · 悬停查看明细</p>
        </div>
        {data.length > 0 ? (
          <div className="text-right">
            <div className="muted text-xs">合计</div>
            <div className="text-base font-semibold" style={{ color: "#0d5c4d" }}>
              {formatMoney(total)}
            </div>
          </div>
        ) : null}
      </div>

      {data.length > 0 ? (
        <div style={{ width: "100%", height: chartHeight, minHeight: 220 }}>
          {ready ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                layout="vertical"
                margin={{ top: 8, right: 88, left: 8, bottom: 8 }}
                barCategoryGap="30%"
              >
                <CartesianGrid
                  horizontal={false}
                  stroke="#d7e2db"
                  strokeDasharray="3 6"
                />
                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: "#7a8a82" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={exactMoney}
                />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={92}
                  tick={{ fontSize: 12, fill: "#31443c", fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "rgba(13, 92, 77, 0.06)" }}
                  content={<ChartTooltip />}
                />
                <Bar dataKey="amount" radius={[0, 10, 10, 0]} maxBarSize={24}>
                  {data.map((item) => (
                    <Cell
                      key={item.name}
                      fill={item.color || "#0d5c4d"}
                      fillOpacity={0.9}
                    />
                  ))}
                  <LabelList
                    dataKey="amount"
                    position="right"
                    formatter={(label: unknown) => {
                      const n =
                        typeof label === "number"
                          ? label
                          : Number(
                              (label as { value?: number })?.value ?? label
                            );
                      return exactMoney(n);
                    }}
                    style={{
                      fill: "#5c6b64",
                      fontSize: 11,
                      fontWeight: 600,
                    }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="muted m-0 pt-8 text-center text-sm">图表加载中…</p>
          )}
        </div>
      ) : (
        <p className="muted pb-4 text-sm">暂无金额数据</p>
      )}
    </section>
  );
}
