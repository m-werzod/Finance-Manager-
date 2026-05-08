"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useDashboard, useCategories } from "../../_lib/store";
import {
  formatCurrency,
  formatDate,
  getLast6Months,
  getLast12Months,
  getCurrentMonthKey,
  getPreviousMonthKey,
  getTransactionsForMonth,
  computeMonthlyMetrics,
  detectAnomalies,
  pctChange,
} from "../../_lib/utils";
import CategoryIcon from "../_components/CategoryIcon";

interface InsightCardProps {
  type: "warning" | "success" | "info" | "alert";
  title: string;
  detail: string;
  value?: string;
  action?: string;
  onAction?: () => void;
}

const insightIcons = {
  warning: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
    </svg>
  ),
  success: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" />
    </svg>
  ),
  info: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
      <path strokeLinecap="round" strokeLinejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zm-9-3.75h.008v.008H12V8.25z" />
    </svg>
  ),
  alert: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0zm-9 3.75h.008v.008H12v-.008z" />
    </svg>
  ),
};

function InsightCard({
  type,
  title,
  detail,
  value,
  action,
  onAction,
}: InsightCardProps) {
  const s = {
    warning: {
      bg: "bg-amber-500/8 border-amber-500/20",
      iconBg: "bg-amber-500/15",
      text: "text-amber-400",
    },
    success: {
      bg: "bg-emerald-500/8 border-emerald-500/20",
      iconBg: "bg-emerald-500/15",
      text: "text-emerald-400",
    },
    info: {
      bg: "bg-indigo-500/8 border-indigo-500/20",
      iconBg: "bg-indigo-500/15",
      text: "text-indigo-400",
    },
    alert: {
      bg: "bg-red-500/8 border-red-500/20",
      iconBg: "bg-red-500/15",
      text: "text-red-400",
    },
  }[type];
  return (
    <div
      className={`rounded-2xl border p-5 ${s.bg} transition-all hover:brightness-105`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`w-8 h-8 rounded-xl ${s.iconBg} flex items-center justify-center flex-shrink-0 ${s.text}`}
        >
          {insightIcons[type]}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-bold text-content-1">{title}</p>
            {value && (
              <span className={`text-sm font-black flex-shrink-0 ${s.text}`}>
                {value}
              </span>
            )}
          </div>
          <p className="text-xs text-content-3 mt-1 leading-relaxed">
            {detail}
          </p>
          {action && onAction && (
            <button
              onClick={onAction}
              className={`mt-3 text-xs font-semibold ${s.text} hover:underline`}
            >
              {action} →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ForecastBar({
  label,
  projected,
  actual,
  max,
  sym,
  isForecast,
}: {
  label: string;
  projected: number;
  actual: number;
  max: number;
  sym: string;
  isForecast: boolean;
}) {
  const pctP = Math.max(4, (projected / max) * 100);
  const pctA = Math.max(0, (actual / max) * 100);
  return (
    <div className="flex items-center gap-3">
      <span className="text-[10px] text-content-4 w-10 text-right flex-shrink-0">
        {label}
      </span>
      <div className="flex-1 relative h-5 bg-surface-raised rounded-lg overflow-hidden">
        <div
          className="absolute inset-y-0 left-0 rounded-lg transition-all duration-700"
          style={{
            width: `${pctP}%`,
            background: isForecast
              ? "repeating-linear-gradient(45deg, #6366f133, #6366f133 4px, #6366f155 4px, #6366f155 8px)"
              : "#6366f1",
          }}
        />
        {!isForecast && (
          <div
            className="absolute inset-y-0 left-0 rounded-lg bg-indigo-500"
            style={{ width: `${pctA}%` }}
          />
        )}
        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] font-bold text-content-2 tabular-nums">
          {formatCurrency(isForecast ? projected : actual, sym)}
        </span>
      </div>
      {isForecast && (
        <svg viewBox="0 0 16 16" fill="currentColor" className="w-3 h-3 text-indigo-500 flex-shrink-0">
          <path fillRule="evenodd" d="M5.22 14.78a.75.75 0 0 1 0-1.06L9.44 9.5 5.22 5.28a.75.75 0 0 1 1.06-1.06l4.5 4.5a.75.75 0 0 1 0 1.06l-4.5 4.5a.75.75 0 0 1-1.06 0z" />
        </svg>
      )}
    </div>
  );
}

export default function InsightsPage() {
  const { state } = useDashboard();
  const categories = useCategories();
  const sym = state.settings.currencySymbol;
  const t = useTranslations("insights");
  const [tab, setTab] = useState<"insights" | "forecast" | "recurring">(
    "insights",
  );

  const months12 = useMemo(() => getLast12Months(), []);
  const months6 = useMemo(() => getLast6Months(), []);
  const currKey = getCurrentMonthKey();
  const prevKey = getPreviousMonthKey();

  const currTxns = useMemo(
    () => getTransactionsForMonth(state.transactions, currKey),
    [state.transactions, currKey],
  );
  const prevTxns = useMemo(
    () => getTransactionsForMonth(state.transactions, prevKey),
    [state.transactions, prevKey],
  );
  const curr = useMemo(() => computeMonthlyMetrics(currTxns), [currTxns]);
  const prev = useMemo(() => computeMonthlyMetrics(prevTxns), [prevTxns]);

  const anomalies = useMemo(() => {
    const results: {
      catId: string;
      catName: string;
      current: number;
      avg: number;
      zScore: number;
      isUp: boolean;
    }[] = [];
    categories.forEach((cat) => {
      const { isAnomaly, zScore, avg, current } = detectAnomalies(
        state.transactions,
        cat.id,
        months12,
      );
      if (isAnomaly && current > 0)
        results.push({
          catId: cat.id,
          catName: cat.name,
          current,
          avg,
          zScore,
          isUp: current > avg,
        });
    });
    return results.sort((a, b) => Math.abs(b.zScore) - Math.abs(a.zScore));
  }, [state.transactions, categories, months12]);

  const budgetAlerts = useMemo(
    () =>
      categories
        .filter((c) => c.budget && c.budget > 0)
        .map((cat) => {
          const spent = currTxns
            .filter((tx) => tx.categoryId === cat.id && tx.type === "expense")
            .reduce((s, tx) => s + tx.amount, 0);
          return { cat, spent, pct: (spent / cat.budget!) * 100 };
        })
        .filter((b) => b.pct >= 70)
        .sort((a, b) => b.pct - a.pct),
    [currTxns, categories],
  );

  const savingsOpportunities = useMemo(() => {
    const ops: { title: string; saving: number; detail: string }[] = [];
    const softwareTotal = state.transactions
      .filter((t) => t.categoryId === "cat-software")
      .slice(0, 30)
      .reduce((s, t) => s + t.amount, 0);
    if (softwareTotal > 400)
      ops.push({
        title: "Software subscription audit",
        saving: softwareTotal * 0.2,
        detail: `You spend ${formatCurrency(softwareTotal, sym)} on SaaS tools. A review typically uncovers 20% in unused seats.`,
      });
    const mktgThis = currTxns
      .filter((t) => t.categoryId === "cat-marketing")
      .reduce((s, t) => s + t.amount, 0);
    const mktgLast = prevTxns
      .filter((t) => t.categoryId === "cat-marketing")
      .reduce((s, t) => s + t.amount, 0);
    if (mktgThis > mktgLast * 1.3 && mktgThis > 500)
      ops.push({
        title: "Marketing spend spike",
        saving: mktgThis - mktgLast,
        detail: `Marketing jumped ${formatCurrency(mktgThis - mktgLast, sym)} vs last month. Review campaign ROI.`,
      });
    if (curr.income > 0 && curr.expenses / curr.income > 0.85) {
      const target = curr.income * 0.75;
      ops.push({
        title: "Expense ratio too high",
        saving: curr.expenses - target,
        detail: `Expenses are ${((curr.expenses / curr.income) * 100).toFixed(0)}% of income. Target is under 75%.`,
      });
    }
    return ops;
  }, [currTxns, prevTxns, curr, state.transactions, sym]);

  const revenueInsights = useMemo(() => {
    const ins: InsightCardProps[] = [];
    const incomePct = pctChange(curr.income, prev.income);
    const expPct = pctChange(curr.expenses, prev.expenses);
    if (incomePct > 10)
      ins.push({
        type: "success",
        title: t("positiveTrendTitle"),
        detail: t("positiveTrendDetail", { pct: incomePct.toFixed(1) }),
        value: `+${incomePct.toFixed(0)}%`,
      });
    if (incomePct < -10)
      ins.push({
        type: "alert",
        title: "Revenue dropped",
        detail: `Income fell ${Math.abs(incomePct).toFixed(1)}% vs last month.`,
        value: `${incomePct.toFixed(0)}%`,
      });
    if (expPct > 20)
      ins.push({
        type: "warning",
        title: "Expenses surged",
        detail: `Expenses rose ${expPct.toFixed(1)}% vs last month.`,
        value: `+${expPct.toFixed(0)}%`,
      });
    if (expPct < -10)
      ins.push({
        type: "success",
        title: t("lowExpensesTitle"),
        detail: t("lowExpensesDetail", { pct: Math.abs(expPct).toFixed(1) }),
        value: `${expPct.toFixed(0)}%`,
      });
    const margin = curr.income > 0 ? (curr.net / curr.income) * 100 : 0;
    if (margin >= 25)
      ins.push({
        type: "success",
        title: "Strong profit margin",
        detail: `${margin.toFixed(1)}% net margin this month.`,
        value: `${margin.toFixed(1)}%`,
      });
    else if (margin < 5 && margin >= 0)
      ins.push({
        type: "warning",
        title: "Thin margin",
        detail: `${margin.toFixed(1)}% is low — focus on raising revenue or cutting costs.`,
        value: `${margin.toFixed(1)}%`,
      });
    else if (margin < 0)
      ins.push({
        type: "alert",
        title: "Operating at a loss",
        detail: `Expenses exceed income by ${formatCurrency(Math.abs(curr.net), sym)}.`,
        value: `${margin.toFixed(1)}%`,
      });
    const tgPct =
      state.transactions.length > 0
        ? (state.transactions.filter((tx) => tx.source === "telegram").length /
            state.transactions.length) *
          100
        : 0;
    if (tgPct > 50)
      ins.push({
        type: "info",
        title: "Telegram bot is active",
        detail: `${tgPct.toFixed(0)}% of transactions come from your bot.`,
        value: `${tgPct.toFixed(0)}%`,
      });
    return ins;
  }, [curr, prev, state.transactions, sym, t]);

  const forecast = useMemo(() => {
    const netByMonth = months6.map(
      (k) =>
        computeMonthlyMetrics(getTransactionsForMonth(state.transactions, k))
          .net,
    );
    const n = netByMonth.length;
    if (n < 2) return null;
    const xs = netByMonth.map((_, i) => i);
    const xMean = xs.reduce((s, v) => s + v, 0) / n;
    const yMean = netByMonth.reduce((s, v) => s + v, 0) / n;
    const num = xs.reduce(
      (s, x, i) => s + (x - xMean) * (netByMonth[i] - yMean),
      0,
    );
    const den = xs.reduce((s, x) => s + (x - xMean) ** 2, 0);
    const slope = den !== 0 ? num / den : 0;
    const intercept = yMean - slope * xMean;
    const futureMonths = [1, 2, 3].map((offset) => {
      const d = new Date();
      d.setMonth(d.getMonth() + offset);
      return {
        label: d.toLocaleDateString("en-US", { month: "short" }),
        projected: intercept + slope * (n - 1 + offset),
      };
    });
    return {
      slope,
      history: netByMonth.map((v, i) => ({
        label: months6[i].split("-")[1],
        actual: v,
      })),
      futureMonths,
    };
  }, [state.transactions, months6]);

  const recurring = state.recurring;
  const totalRecurringExpense = recurring
    .filter((r) => r.type === "expense" && r.active)
    .reduce((s, r) => s + r.amount, 0);
  const totalRecurringIncome = recurring
    .filter((r) => r.type === "income" && r.active)
    .reduce((s, r) => s + r.amount, 0);
  const allInsights = [...revenueInsights];
  const totalCount =
    allInsights.length +
    anomalies.length +
    budgetAlerts.length +
    savingsOpportunities.length;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl animate-fade-up">
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-xl font-black text-content-1">{t("title")}</h1>
            <span className="px-2 py-0.5 bg-indigo-500/15 border border-indigo-500/25 rounded-lg text-[10px] font-bold text-indigo-400">
              AI
            </span>
          </div>
          <p className="text-xs text-content-4">{t("subtitle")}</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] text-content-4">Last analyzed</p>
          <p className="text-xs text-content-3 font-medium">
            {new Date().toLocaleString("en-US", {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-surface border border-app-border rounded-xl mb-6 w-fit overflow-x-auto">
        {(
          [
            { id: "insights", label: `${t("title")} (${totalCount})` },
            { id: "forecast", label: t("forecastTitle") },
            { id: "recurring", label: `Recurring (${recurring.length})` },
          ] as const
        ).map((tab_) => (
          <button
            key={tab_.id}
            onClick={() => setTab(tab_.id)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${tab === tab_.id ? "bg-indigo-500/20 text-indigo-400" : "text-content-4 hover:text-content-3"}`}
          >
            {tab_.label}
          </button>
        ))}
      </div>

      {/* ── INSIGHTS TAB ── */}
      {tab === "insights" && (
        <div className="space-y-5">
          {allInsights.length > 0 && (
            <section>
              <h2 className="text-xs font-bold text-content-3 uppercase tracking-widest mb-3">
                Performance
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {allInsights.map((ins, i) => (
                  <InsightCard key={i} {...ins} />
                ))}
              </div>
            </section>
          )}

          <section>
            <div className="flex items-center gap-2 mb-3">
              <h2 className="text-xs font-bold text-content-3 uppercase tracking-widest">
                Anomaly Detection
              </h2>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-400 border border-purple-500/25 font-semibold">
                {anomalies.length} found
              </span>
            </div>
            {anomalies.length === 0 ? (
              <div className="bg-surface border border-app-border rounded-2xl p-6 text-center">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 flex items-center justify-center mx-auto mb-2">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5 text-emerald-400">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                  </svg>
                </div>
                <p className="text-sm font-semibold text-content-1 mb-1">
                  All clear
                </p>
                <p className="text-xs text-content-4">
                  No unusual spending patterns detected.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {anomalies.map((a) => (
                  <InsightCard
                    key={a.catId}
                    type={a.isUp ? "warning" : "info"}
                    title={`${a.catName} — unusual ${a.isUp ? "spike" : "drop"}`}
                    detail={`This month: ${formatCurrency(a.current, sym)} vs avg ${formatCurrency(a.avg, sym)}.`}
                    value={`${a.isUp ? "+" : ""}${pctChange(a.current, a.avg).toFixed(0)}%`}
                  />
                ))}
              </div>
            )}
          </section>

          {budgetAlerts.length > 0 && (
            <section>
              <h2 className="text-xs font-bold text-content-3 uppercase tracking-widest mb-3">
                Budget Alerts
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {budgetAlerts.map((b) => (
                  <InsightCard
                    key={b.cat.id}
                    type={b.pct >= 100 ? "alert" : "warning"}
                    title={`${b.cat.name} ${b.pct >= 100 ? "exceeded" : "warning"}`}
                    detail={`Spent ${formatCurrency(b.spent, sym)} of ${formatCurrency(b.cat.budget!, sym)} (${b.pct.toFixed(0)}%).`}
                    value={`${b.pct.toFixed(0)}%`}
                  />
                ))}
              </div>
            </section>
          )}

          {savingsOpportunities.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <h2 className="text-xs font-bold text-content-3 uppercase tracking-widest">
                  Savings Opportunities
                </h2>
                <span className="text-[10px] font-bold text-emerald-400">
                  up to{" "}
                  {formatCurrency(
                    savingsOpportunities.reduce((s, o) => s + o.saving, 0),
                    sym,
                  )}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {savingsOpportunities.map((o, i) => (
                  <InsightCard
                    key={i}
                    type="success"
                    title={o.title}
                    detail={o.detail}
                    value={`~${formatCurrency(o.saving, sym)}`}
                  />
                ))}
              </div>
            </section>
          )}

          {totalCount === 0 && (
            <div className="bg-surface border border-app-border rounded-2xl p-12 text-center">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/15 flex items-center justify-center mx-auto mb-3">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-6 h-6 text-indigo-400">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 0 0 1.5-.189m-1.5.189a6.01 6.01 0 0 1-1.5-.189m3.75 7.478a12.06 12.06 0 0 1-4.5 0m3.75 2.383a14.406 14.406 0 0 1-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 1 0-7.517 0c.85.493 1.509 1.333 1.509 2.316V18" />
                </svg>
              </div>
              <p className="text-sm font-bold text-content-1 mb-2">
                {t("noInsights")}
              </p>
              <p className="text-xs text-content-4">{t("noInsightsSub")}</p>
            </div>
          )}
        </div>
      )}

      {/* ── FORECAST TAB ── */}
      {tab === "forecast" && (
        <div className="space-y-5">
          {!forecast ? (
            <div className="bg-surface border border-app-border rounded-2xl p-10 text-center">
              <p className="text-content-4 text-sm">
                Need at least 2 months of data to generate a forecast.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div
                  className={`rounded-2xl border px-5 py-4 ${forecast.slope >= 0 ? "bg-emerald-500/8 border-emerald-500/20" : "bg-red-500/8 border-red-500/20"}`}
                >
                  <p className="text-[10px] text-content-4 mb-1">Net trend</p>
                  <p
                    className={`text-lg font-black flex items-center gap-1.5 ${forecast.slope >= 0 ? "text-emerald-400" : "text-red-400"}`}
                  >
                    {forecast.slope >= 0 ? (
                      <>
                        <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                          <path fillRule="evenodd" d="M12.577 4.878a.75.75 0 0 1 .919-.53l4.78 1.281a.75.75 0 0 1 .531.919l-1.281 4.78a.75.75 0 0 1-1.449-.387l.81-3.022a19.407 19.407 0 0 0-5.594 5.203.75.75 0 0 1-1.139.093L7 10.06l-4.72 4.72a.75.75 0 0 1-1.06-1.061l5.25-5.25a.75.75 0 0 1 1.06 0l3.074 3.073a20.923 20.923 0 0 1 5.545-4.931l-3.042-.815a.75.75 0 0 1-.53-.918z" />
                        </svg>
                        Growing
                      </>
                    ) : (
                      <>
                        <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                          <path fillRule="evenodd" d="M1.22 5.222a.75.75 0 0 1 1.06 0L7 9.942l3.768-3.769a.75.75 0 0 1 1.113.058 20.908 20.908 0 0 1 3.813 7.254l1.574-2.956a.75.75 0 1 1 1.332.708l-2.339 4.396a.75.75 0 0 1-1.007.348L10.583 14.3a.75.75 0 0 1 .349-1.008l2.956-1.574A19.406 19.406 0 0 0 11 5.89L7.768 9.116a.75.75 0 0 1-1.06 0l-5.25-5.25a.75.75 0 0 1-.238-.644z" />
                        </svg>
                        Declining
                      </>
                    )}
                  </p>
                </div>
                {forecast.futureMonths.map((fm, i) => (
                  <div
                    key={i}
                    className="bg-surface border border-app-border rounded-2xl px-5 py-4"
                  >
                    <p className="text-[10px] text-content-4 mb-1">
                      {fm.label} {t("projected")}
                    </p>
                    <p
                      className={`text-lg font-black ${fm.projected >= 0 ? "text-indigo-400" : "text-red-400"}`}
                    >
                      {fm.projected >= 0 ? "+" : ""}
                      {formatCurrency(fm.projected, sym)}
                    </p>
                  </div>
                ))}
              </div>
              <div className="bg-surface border border-app-border rounded-2xl p-5">
                <h3 className="text-sm font-bold text-content-1 mb-1">
                  Net Profit — History & 3-Month Forecast
                </h3>
                <p className="text-xs text-content-4 mb-5">
                  {t("forecastSub")}
                </p>
                <div className="space-y-2">
                  {forecast.history.map((h, i) => (
                    <ForecastBar
                      key={i}
                      label={h.label}
                      projected={h.actual}
                      actual={h.actual}
                      max={Math.max(
                        ...forecast.history.map((x) => Math.abs(x.actual)),
                        ...forecast.futureMonths.map((x) =>
                          Math.abs(x.projected),
                        ),
                        1,
                      )}
                      sym={sym}
                      isForecast={false}
                    />
                  ))}
                  <div className="border-t border-app-border my-3" />
                  {forecast.futureMonths.map((f, i) => (
                    <ForecastBar
                      key={i}
                      label={f.label}
                      projected={f.projected}
                      actual={0}
                      max={Math.max(
                        ...forecast.history.map((x) => Math.abs(x.actual)),
                        ...forecast.futureMonths.map((x) =>
                          Math.abs(x.projected),
                        ),
                        1,
                      )}
                      sym={sym}
                      isForecast={true}
                    />
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* ── RECURRING TAB ── */}
      {tab === "recurring" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-red-500/8 border border-red-500/20 rounded-2xl px-5 py-4">
              <p className="text-[10px] text-content-4 mb-1">
                Monthly committed expenses
              </p>
              <p className="text-lg font-black text-red-400">
                {formatCurrency(totalRecurringExpense, sym)}
              </p>
            </div>
            <div className="bg-emerald-500/8 border border-emerald-500/20 rounded-2xl px-5 py-4">
              <p className="text-[10px] text-content-4 mb-1">
                Monthly committed income
              </p>
              <p className="text-lg font-black text-emerald-400">
                {formatCurrency(totalRecurringIncome, sym)}
              </p>
            </div>
            <div className="bg-indigo-500/8 border border-indigo-500/20 rounded-2xl px-5 py-4">
              <p className="text-[10px] text-content-4 mb-1">Committed net</p>
              <p
                className={`text-lg font-black ${totalRecurringIncome - totalRecurringExpense >= 0 ? "text-indigo-400" : "text-red-400"}`}
              >
                {totalRecurringIncome - totalRecurringExpense >= 0 ? "+" : ""}
                {formatCurrency(
                  totalRecurringIncome - totalRecurringExpense,
                  sym,
                )}
              </p>
            </div>
          </div>

          <div className="bg-surface border border-app-border rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-app-border">
              <h3 className="text-sm font-bold text-content-1">
                Recurring Schedule
              </h3>
            </div>
            {recurring.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-content-4 text-sm">
                  No recurring transactions.
                </p>
              </div>
            ) : (
              <div>
                {recurring.map((r, i) => {
                  const cat = categories.find((c) => c.id === r.categoryId);
                  const freqLabel = {
                    daily: "Daily",
                    weekly: "Weekly",
                    monthly: "Monthly",
                    yearly: "Yearly",
                  }[r.frequency];
                  return (
                    <div
                      key={r.id}
                      className={`flex items-center gap-4 px-5 py-4 hover:bg-surface-raised transition-colors ${i < recurring.length - 1 ? "border-b border-app-border/40" : ""}`}
                    >
                      <CategoryIcon
                        icon={cat?.icon ?? "refresh"}
                        color={cat?.color ?? "#6366f1"}
                        size="sm"
                        name={cat?.name ?? ""}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-content-1">
                          {r.name}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] text-content-4">
                            {cat?.name}
                          </span>
                          <span className="text-[10px] text-content-4">·</span>
                          <span className="text-[10px] text-content-4">
                            {freqLabel}
                          </span>
                          <span className="text-[10px] text-content-4">·</span>
                          <span className="text-[10px] text-content-4">
                            {formatDate(r.startDate)}
                          </span>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p
                          className={`text-sm font-bold tabular-nums ${r.type === "income" ? "text-emerald-400" : "text-red-400"}`}
                        >
                          {r.type === "income" ? "+" : "−"}
                          {formatCurrency(r.amount, sym)}
                        </p>
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${r.active ? "text-emerald-500 bg-emerald-500/10" : "text-content-4 bg-surface-raised"}`}
                        >
                          {r.active ? "Active" : "Paused"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-surface border border-app-border rounded-2xl p-5">
            <h3 className="text-sm font-bold text-content-1 mb-1">
              Annual Recurring Projection
            </h3>
            <p className="text-xs text-content-4 mb-4">
              Based on current active recurring rules
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <p className="text-[10px] text-content-4 mb-1">
                  Annual expenses
                </p>
                <p className="text-lg font-black text-red-400">
                  {formatCurrency(totalRecurringExpense * 12, sym)}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-content-4 mb-1">Annual income</p>
                <p className="text-lg font-black text-emerald-400">
                  {formatCurrency(totalRecurringIncome * 12, sym)}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-content-4 mb-1">Net committed</p>
                <p
                  className={`text-lg font-black ${(totalRecurringIncome - totalRecurringExpense) * 12 >= 0 ? "text-indigo-400" : "text-red-400"}`}
                >
                  {(totalRecurringIncome - totalRecurringExpense) * 12 >= 0
                    ? "+"
                    : ""}
                  {formatCurrency(
                    (totalRecurringIncome - totalRecurringExpense) * 12,
                    sym,
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
