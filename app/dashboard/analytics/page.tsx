"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useDashboard, useCategories } from "../../_lib/store";
import {
  formatCurrency,
  getLast12Months,
  getLast6Months,
  getMonthLabel,
  getTransactionsForMonth,
  computeMonthlyMetrics,
  getCategoryBreakdown,
} from "../../_lib/utils";
import CategoryIcon from "../_components/CategoryIcon";

function BarChart({
  months,
  transactions,
  sym,
}: {
  months: string[];
  transactions: ReturnType<typeof useDashboard>["state"]["transactions"];
  sym: string;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const data = useMemo(
    () =>
      months.map((k) => {
        const txns = getTransactionsForMonth(transactions, k);
        const m = computeMonthlyMetrics(txns);
        return {
          key: k,
          label: getMonthLabel(k).split(" ")[0],
          income: m.income,
          expenses: m.expenses,
          net: m.net,
        };
      }),
    [months, transactions],
  );
  const maxVal = Math.max(...data.flatMap((d) => [d.income, d.expenses]), 1);
  const t = useTranslations("analytics");

  return (
    <div className="relative">
      <div className="flex">
        <div className="w-14 flex flex-col justify-between text-right pr-2 text-[10px] text-content-4 h-48 pointer-events-none select-none">
          {[1, 0.75, 0.5, 0.25, 0].map((f) => (
            <span key={f}>{formatCurrency(maxVal * f, sym)}</span>
          ))}
        </div>
        <div className="flex-1 relative">
          <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="border-t border-app-border" />
            ))}
          </div>
          <div className="flex items-end gap-1.5 h-48 relative z-10">
            {data.map((d, i) => (
              <div
                key={d.key}
                className="flex-1 flex items-end gap-0.5 group cursor-pointer relative"
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
              >
                <div
                  className="flex-1 rounded-t-sm transition-all duration-300"
                  style={{
                    height: `${Math.max(2, (d.income / maxVal) * 100)}%`,
                    background: hovered === i ? "#10b981" : "#10b98155",
                  }}
                />
                <div
                  className="flex-1 rounded-t-sm transition-all duration-300"
                  style={{
                    height: `${Math.max(2, (d.expenses / maxVal) * 100)}%`,
                    background: hovered === i ? "#ef4444" : "#ef444455",
                  }}
                />
                {hovered === i && (
                  <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 z-20 bg-surface border border-app-border rounded-xl px-3 py-2 text-[10px] whitespace-nowrap shadow-xl pointer-events-none">
                    <p className="font-bold text-content-1 mb-1">
                      {getMonthLabel(d.key)}
                    </p>
                    <p className="text-emerald-400">
                      ↑ {formatCurrency(d.income, sym)}
                    </p>
                    <p className="text-red-400">
                      ↓ {formatCurrency(d.expenses, sym)}
                    </p>
                    <p
                      className={`font-semibold border-t border-app-border mt-1 pt-1 ${d.net >= 0 ? "text-indigo-400" : "text-red-400"}`}
                    >
                      {t("netTooltip")} {d.net >= 0 ? "+" : ""}
                      {formatCurrency(d.net, sym)}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="flex ml-14 mt-1.5 gap-1.5">
        {data.map((d) => (
          <div
            key={d.key}
            className="flex-1 text-center text-[9px] text-content-4 truncate"
          >
            {d.label}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-4 mt-3 ml-14">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
          <span className="text-[10px] text-content-4">{t("income")}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-sm bg-red-500" />
          <span className="text-[10px] text-content-4">{t("expense")}</span>
        </div>
      </div>
    </div>
  );
}

function LineChart({
  months,
  transactions,
  sym,
}: {
  months: string[];
  transactions: ReturnType<typeof useDashboard>["state"]["transactions"];
  sym: string;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const data = useMemo(
    () =>
      months.map((k) => {
        const txns = getTransactionsForMonth(transactions, k);
        const m = computeMonthlyMetrics(txns);
        return { key: k, label: getMonthLabel(k).split(" ")[0], net: m.net };
      }),
    [months, transactions],
  );

  const W = 520,
    H = 160,
    PAD = 16;
  const minV = Math.min(...data.map((d) => d.net));
  const maxV = Math.max(...data.map((d) => d.net), 1);
  const range = maxV - minV || 1;
  function x(i: number) {
    return PAD + (i / (data.length - 1)) * (W - PAD * 2);
  }
  function y(v: number) {
    return H - PAD - ((v - minV) / range) * (H - PAD * 2);
  }
  const pts = data.map((d, i) => `${x(i)},${y(d.net)}`).join(" ");
  const area = `M${x(0)},${H} L${x(0)},${y(data[0].net)} ${data.map((d, i) => `L${x(i)},${y(d.net)}`).join(" ")} L${x(data.length - 1)},${H} Z`;

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-40"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="netGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6366f1" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
          </linearGradient>
        </defs>
        {minV < 0 && (
          <line
            x1={PAD}
            y1={y(0)}
            x2={W - PAD}
            y2={y(0)}
            style={{ stroke: "var(--border-strong)" }}
            strokeWidth="1"
            strokeDasharray="4,4"
          />
        )}
        <path d={area} fill="url(#netGrad)" />
        <polyline
          points={pts}
          fill="none"
          stroke="#6366f1"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {data.map((d, i) => (
          <g key={d.key}>
            <circle
              cx={x(i)}
              cy={y(d.net)}
              r="4"
              style={{ fill: "var(--bg)" }}
              stroke="#6366f1"
              strokeWidth="2"
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              className="cursor-pointer"
            />
            {hovered === i && (
              <g>
                <rect
                  x={x(i) - 40}
                  y={y(d.net) - 36}
                  width="80"
                  height="26"
                  rx="6"
                  style={{ fill: "var(--surface)", stroke: "var(--border)" }}
                />
                <text
                  x={x(i)}
                  y={y(d.net) - 27}
                  textAnchor="middle"
                  style={{ fill: "var(--text-1)" }}
                  fontSize="9"
                  fontWeight="600"
                >
                  {d.label}
                </text>
                <text
                  x={x(i)}
                  y={y(d.net) - 16}
                  textAnchor="middle"
                  fill={d.net >= 0 ? "#6366f1" : "#ef4444"}
                  fontSize="9"
                >
                  {d.net >= 0 ? "+" : ""}
                  {formatCurrency(d.net, sym)}
                </text>
              </g>
            )}
          </g>
        ))}
      </svg>
      <div className="flex mt-1">
        {data.map((d) => (
          <div
            key={d.key}
            className="flex-1 text-center text-[9px] text-content-4"
          >
            {d.label}
          </div>
        ))}
      </div>
    </div>
  );
}

function DonutChart({
  slices,
  t,
}: {
  slices: { label: string; value: number; color: string; pct: number }[];
  t: ReturnType<typeof useTranslations>;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const R = 60,
    CX = 80,
    CY = 80,
    STROKE = 18;
  function polarToXY(angle: number, r: number) {
    const rad = ((angle - 90) * Math.PI) / 180;
    return { x: CX + r * Math.cos(rad), y: CY + r * Math.sin(rad) };
  }
  function describeArc(startDeg: number, endDeg: number) {
    if (endDeg - startDeg >= 360) endDeg = startDeg + 359.99;
    const s = polarToXY(startDeg, R),
      e = polarToXY(endDeg, R);
    const large = endDeg - startDeg > 180 ? 1 : 0;
    return `M ${s.x} ${s.y} A ${R} ${R} 0 ${large} 1 ${e.x} ${e.y}`;
  }
  let cumDeg = 0;
  const arcs = slices.map((s, i) => {
    const deg = (s.pct / 100) * 360;
    const path = describeArc(cumDeg, cumDeg + deg);
    cumDeg += deg;
    return { ...s, path, idx: i };
  });

  return (
    <div className="flex items-center gap-6">
      <svg viewBox="0 0 160 160" className="w-40 h-40 flex-shrink-0">
        {arcs.map((a) => (
          <path
            key={a.idx}
            d={a.path}
            fill="none"
            stroke={a.color}
            strokeWidth={hovered === a.idx ? STROKE + 3 : STROKE}
            strokeLinecap="round"
            opacity={hovered !== null && hovered !== a.idx ? 0.35 : 1}
            className="cursor-pointer transition-all duration-150"
            onMouseEnter={() => setHovered(a.idx)}
            onMouseLeave={() => setHovered(null)}
          />
        ))}
        {hovered !== null ? (
          <>
            <text
              x={CX}
              y={CY - 6}
              textAnchor="middle"
              style={{ fill: "var(--text-1)" }}
              fontSize="13"
              fontWeight="800"
            >
              {slices[hovered].pct.toFixed(1)}%
            </text>
            <text
              x={CX}
              y={CY + 9}
              textAnchor="middle"
              style={{ fill: "var(--text-4)" }}
              fontSize="8"
            >
              {slices[hovered].label}
            </text>
          </>
        ) : (
          <>
            <text
              x={CX}
              y={CY - 4}
              textAnchor="middle"
              style={{ fill: "var(--text-1)" }}
              fontSize="11"
              fontWeight="700"
            >
              {t("breakdown")}
            </text>
            <text
              x={CX}
              y={CY + 9}
              textAnchor="middle"
              style={{ fill: "var(--text-4)" }}
              fontSize="8"
            >
              {t("hoverSlice")}
            </text>
          </>
        )}
      </svg>
      <div className="flex-1 space-y-2 min-w-0">
        {slices.slice(0, 6).map((s, i) => (
          <div
            key={i}
            className="flex items-center gap-2 cursor-pointer group"
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
          >
            <div
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ background: s.color }}
            />
            <span className="text-[11px] text-content-4 group-hover:text-content-2 transition-colors truncate flex-1">
              {s.label}
            </span>
            <span className="text-[10px] font-semibold text-content-3 tabular-nums">
              {s.pct.toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  const { state } = useDashboard();
  const categories = useCategories();
  const sym = state.settings.currencySymbol;
  const t = useTranslations("analytics");
  const [period, setPeriod] = useState<6 | 12>(6);
  const [view, setView] = useState<"income" | "expense">("expense");

  const months = useMemo(
    () => (period === 6 ? getLast6Months() : getLast12Months()),
    [period],
  );
  const allTxns = useMemo(
    () => months.flatMap((k) => getTransactionsForMonth(state.transactions, k)),
    [state.transactions, months],
  );
  const totals = useMemo(() => computeMonthlyMetrics(allTxns), [allTxns]);
  const breakdown = useMemo(
    () => getCategoryBreakdown(allTxns, view),
    [allTxns, view],
  );
  const donutSlices = useMemo(
    () =>
      breakdown.slice(0, 7).map((b) => {
        const cat = categories.find((c) => c.id === b.categoryId);
        return {
          label: cat?.name ?? t("noData"),
          value: b.total,
          color: cat?.color ?? "#6366f1",
          pct: b.pct,
        };
      }),
    [breakdown, categories, t],
  );

  const avgIncome = totals.income / months.length;
  const avgExpenses = totals.expenses / months.length;

  const bestMonth = useMemo(() => {
    let best = { key: "", net: -Infinity };
    months.forEach((k) => {
      const m = computeMonthlyMetrics(
        getTransactionsForMonth(state.transactions, k),
      );
      if (m.net > best.net) best = { key: k, net: m.net };
    });
    return best;
  }, [months, state.transactions]);

  const worstMonth = useMemo(() => {
    let worst = { key: "", net: Infinity };
    months.forEach((k) => {
      const m = computeMonthlyMetrics(
        getTransactionsForMonth(state.transactions, k),
      );
      if (m.net < worst.net) worst = { key: k, net: m.net };
    });
    return worst;
  }, [months, state.transactions]);

  const last3 = getLast6Months().slice(3);
  const avgMonthlyExpenses = useMemo(() => {
    const total = last3
      .flatMap((k) => getTransactionsForMonth(state.transactions, k))
      .filter((t) => t.type === "expense")
      .reduce((s, t) => s + t.amount, 0);
    return total / 3;
  }, [state.transactions, last3]);
  const runway =
    avgMonthlyExpenses > 0 ? (totals.net / avgMonthlyExpenses).toFixed(1) : "∞";

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl animate-fade-up">
      <div className="flex items-start justify-between mb-6 sm:mb-8 gap-3">
        <div>
          <h1 className="text-xl font-black text-content-1">{t("title")}</h1>
          <p className="text-xs text-content-4 mt-0.5">{t("subtitle")}</p>
        </div>
        <div className="flex rounded-xl bg-surface border border-app-border p-1 gap-1">
          {([6, 12] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${period === p ? "bg-indigo-500/20 text-indigo-400" : "text-content-4 hover:text-content-3"}`}
            >
              {p}M
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          {
            label: `${period}${t("mIncome")}`,
            val: totals.income,
            color: "text-emerald-400",
            bg: "bg-emerald-500/8 border-emerald-500/15",
          },
          {
            label: `${period}${t("mExpenses")}`,
            val: totals.expenses,
            color: "text-red-400",
            bg: "bg-red-500/8 border-red-500/15",
          },
          {
            label: t("avgMonthlyIncome"),
            val: avgIncome,
            color: "text-sky-400",
            bg: "bg-sky-500/8 border-sky-500/15",
          },
          {
            label: t("avgMonthlyExpense"),
            val: avgExpenses,
            color: "text-orange-400",
            bg: "bg-orange-500/8 border-orange-500/15",
          },
        ].map((k) => (
          <div key={k.label} className={`rounded-2xl border px-4 py-4 ${k.bg}`}>
            <p className="text-[10px] text-content-4 mb-1">{k.label}</p>
            <p className={`text-lg font-black ${k.color}`}>
              {formatCurrency(k.val, sym)}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-6">
        <div className="bg-surface border border-app-border rounded-2xl px-4 py-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/20 flex items-center justify-center flex-shrink-0">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-4 h-4 text-amber-400">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 0 1 3 3h-15a3 3 0 0 1 3-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 0 1-.982-3.172M9.497 14.25a7.454 7.454 0 0 0 .981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 0 0 7.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M7.73 9.728a6.726 6.726 0 0 0 2.748 1.35m8.272-6.842V4.5c0 2.108-.966 3.99-2.48 5.228m2.48-5.492a46.32 46.32 0 0 1 2.916.52 6.003 6.003 0 0 1-5.395 4.972m0 0a6.726 6.726 0 0 1-2.749 1.35m0 0a6.772 6.772 0 0 1-3.044 0" />
            </svg>
          </div>
          <div>
            <p className="text-[10px] text-content-4">{t("bestMonth")}</p>
            <p className="text-sm font-bold text-content-1">
              {bestMonth.key ? getMonthLabel(bestMonth.key).split(" ")[0] : "—"}
            </p>
            <p className="text-[10px] text-emerald-400 font-semibold">
              +{formatCurrency(bestMonth.net, sym)}
            </p>
          </div>
        </div>
        <div className="bg-surface border border-app-border rounded-2xl px-4 py-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-red-500/15 border border-red-500/20 flex items-center justify-center flex-shrink-0">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-4 h-4 text-red-400">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6 9 12.75l4.286-4.286a11.948 11.948 0 0 1 4.306 6.43l.776 2.898m0 0 3.182-5.511m-3.182 5.511-5.511-3.182" />
            </svg>
          </div>
          <div>
            <p className="text-[10px] text-content-4">{t("weakestMonth")}</p>
            <p className="text-sm font-bold text-content-1">
              {worstMonth.key
                ? getMonthLabel(worstMonth.key).split(" ")[0]
                : "—"}
            </p>
            <p
              className={`text-[10px] font-semibold ${worstMonth.net >= 0 ? "text-emerald-400" : "text-red-400"}`}
            >
              {worstMonth.net >= 0 ? "+" : ""}
              {formatCurrency(worstMonth.net, sym)}
            </p>
          </div>
        </div>
        <div className="bg-surface border border-app-border rounded-2xl px-4 py-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-500/20 flex items-center justify-center flex-shrink-0">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-4 h-4 text-indigo-400">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" />
            </svg>
          </div>
          <div>
            <p className="text-[10px] text-content-4">{t("cashRunway")}</p>
            <p className="text-sm font-bold text-content-1">
              {runway} {t("net").toLowerCase()}
            </p>
            <p className="text-[10px] text-content-4">
              {t("atCurrentBurnRate")}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        <div className="bg-surface border border-app-border rounded-2xl p-5">
          <h3 className="text-sm font-bold text-content-1 mb-5">
            {t("incomeVsExpenses")}
          </h3>
          <BarChart
            months={months}
            transactions={state.transactions}
            sym={sym}
          />
        </div>
        <div className="bg-surface border border-app-border rounded-2xl p-5">
          <h3 className="text-sm font-bold text-content-1 mb-1">
            {t("netProfitTrend")}
          </h3>
          <p className="text-xs text-content-4 mb-4">
            {t("monthlyNetAcross")} {period}M
          </p>
          <LineChart
            months={months}
            transactions={state.transactions}
            sym={sym}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        <div className="bg-surface border border-app-border rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-content-1">
              {t("categoryBreakdown")}
            </h3>
            <div className="flex rounded-xl bg-bg border border-app-border p-0.5">
              {(["expense", "income"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold capitalize transition-all ${view === v ? "bg-indigo-500/20 text-indigo-400" : "text-content-4 hover:text-content-3"}`}
                >
                  {v === "expense" ? t("expense") : t("income")}
                </button>
              ))}
            </div>
          </div>
          {donutSlices.length > 0 ? (
            <DonutChart slices={donutSlices} t={t} />
          ) : (
            <p className="text-xs text-content-4 py-8 text-center">
              {t("noData")}
            </p>
          )}
        </div>
        <div className="bg-surface border border-app-border rounded-2xl p-5">
          <h3 className="text-sm font-bold text-content-1 mb-4">
            {t("topCategories", {
              type: view === "expense" ? t("expense") : t("income"),
            })}
          </h3>
          {breakdown.length === 0 ? (
            <p className="text-xs text-content-4 py-8 text-center">
              {t("noData")}
            </p>
          ) : (
            <div className="space-y-3">
              {breakdown.slice(0, 8).map((b, i) => {
                const cat = categories.find((c) => c.id === b.categoryId);
                return (
                  <div key={b.categoryId}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-content-4 w-4">
                          #{i + 1}
                        </span>
                        <CategoryIcon
                          icon={cat?.icon ?? "box"}
                          color={cat?.color ?? "#6366f1"}
                          size="xs"
                          name={cat?.name ?? ""}
                        />
                        <span className="text-xs font-medium text-content-2">
                          {cat?.name ?? t("noData")}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-content-1 tabular-nums">
                          {formatCurrency(b.total, sym)}
                        </span>
                        <span className="text-[10px] text-content-4 w-9 text-right tabular-nums">
                          {b.pct.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                    <div className="h-1 bg-surface-raised rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${b.pct}%`,
                          backgroundColor: cat?.color ?? "#6366f1",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="bg-surface border border-app-border rounded-2xl overflow-hidden">
        <div className="px-4 sm:px-5 py-4 border-b border-app-border">
          <h3 className="text-sm font-bold text-content-1">
            {t("monthlyBreakdown")}
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs min-w-[520px]">
            <thead>
              <tr className="border-b border-app-border bg-bg">
                {[
                  t("month"),
                  t("income"),
                  t("expense"),
                  t("net"),
                  t("margin"),
                  "Txns",
                ].map((h) => (
                  <th
                    key={h}
                    className="px-5 py-3 text-left text-[10px] font-semibold text-content-4 uppercase tracking-wider"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...months].reverse().map((k, i) => {
                const txns = getTransactionsForMonth(state.transactions, k);
                const m = computeMonthlyMetrics(txns);
                const margin = m.income > 0 ? (m.net / m.income) * 100 : 0;
                return (
                  <tr
                    key={k}
                    className={`border-b border-app-border/40 hover:bg-surface-raised transition-colors ${i === 0 ? "bg-indigo-500/[0.04]" : ""}`}
                  >
                    <td className="px-5 py-3 font-medium text-content-2">
                      {getMonthLabel(k)}
                      {i === 0 && (
                        <span className="ml-1.5 text-[9px] px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-400 border border-indigo-500/20">
                          {t("current")}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-emerald-400 font-semibold tabular-nums">
                      {formatCurrency(m.income, sym)}
                    </td>
                    <td className="px-5 py-3 text-red-400 font-semibold tabular-nums">
                      {formatCurrency(m.expenses, sym)}
                    </td>
                    <td
                      className={`px-5 py-3 font-bold tabular-nums ${m.net >= 0 ? "text-indigo-400" : "text-red-400"}`}
                    >
                      {m.net >= 0 ? "+" : ""}
                      {formatCurrency(m.net, sym)}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${margin >= 20 ? "bg-emerald-500/12 text-emerald-400" : margin >= 0 ? "bg-amber-500/12 text-amber-400" : "bg-red-500/12 text-red-400"}`}
                      >
                        {margin.toFixed(1)}%
                      </span>
                    </td>
                    <td className="px-5 py-3 text-content-4 tabular-nums">
                      {txns.length}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="border-t border-app-border bg-bg">
              <tr>
                <td className="px-5 py-3 text-[10px] font-bold text-content-3 uppercase">
                  {t("total", { period })}
                </td>
                <td className="px-5 py-3 font-black text-emerald-400 tabular-nums">
                  {formatCurrency(totals.income, sym)}
                </td>
                <td className="px-5 py-3 font-black text-red-400 tabular-nums">
                  {formatCurrency(totals.expenses, sym)}
                </td>
                <td
                  className={`px-5 py-3 font-black tabular-nums ${totals.net >= 0 ? "text-indigo-400" : "text-red-400"}`}
                >
                  {totals.net >= 0 ? "+" : ""}
                  {formatCurrency(totals.net, sym)}
                </td>
                <td className="px-5 py-3" colSpan={2} />
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
