"use client";

import { useState, useMemo } from "react";
import { useTranslations } from "next-intl";
import { useDashboard, useCategories } from "../../_lib/store";
import {
  formatCurrency,
  getCurrentMonthKey,
  getTransactionsForMonth,
  uid,
} from "../../_lib/utils";
import { Category } from "../../_lib/types";
import { useToast } from "../_components/Toast";
import CategoryIcon, { ICON_KEYS } from "../_components/CategoryIcon";

const COLORS = [
  "#10b981",
  "#6366f1",
  "#8b5cf6",
  "#06b6d4",
  "#f59e0b",
  "#ef4444",
  "#f97316",
  "#ec4899",
  "#a78bfa",
  "#fbbf24",
  "#38bdf8",
  "#84cc16",
  "#f43f5e",
  "#14b8a6",
  "#e879f9",
];
const EMPTY: Omit<Category, "id"> = {
  name: "",
  icon: "box",
  type: "expense",
  color: "#6366f1",
  budget: undefined,
};

export default function CategoriesPage() {
  const { dispatch, state } = useDashboard();
  const categories = useCategories();
  const toast = useToast();
  const t = useTranslations("categories");
  const tc = useTranslations("common");
  const sym = state.settings.currencySymbol;

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Category, "id">>(EMPTY);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [filterType, setFilter] = useState<"all" | "income" | "expense">("all");

  const currTxns = useMemo(
    () => getTransactionsForMonth(state.transactions, getCurrentMonthKey()),
    [state.transactions],
  );
  const catStats = useMemo(() => {
    const map: Record<string, { spent: number; count: number }> = {};
    currTxns.forEach((tx) => {
      if (!map[tx.categoryId]) map[tx.categoryId] = { spent: 0, count: 0 };
      map[tx.categoryId].spent += tx.amount;
      map[tx.categoryId].count++;
    });
    return map;
  }, [currTxns]);

  const displayed = categories.filter(
    (c) => filterType === "all" || c.type === filterType || c.type === "both",
  );

  function openNew() {
    setForm(EMPTY);
    setEditId(null);
    setShowForm(true);
  }
  function openEdit(cat: Category) {
    setForm({
      name: cat.name,
      icon: cat.icon,
      type: cat.type,
      color: cat.color,
      budget: cat.budget,
    });
    setEditId(cat.id);
    setShowForm(true);
  }

  function handleSave() {
    if (!form.name.trim()) return toast(t("enterName"), "error");
    if (editId) {
      dispatch({
        type: "UPDATE_CATEGORY",
        payload: { id: editId, ...form, name: form.name.trim() },
      });
      toast(t("updated"), "success");
    } else {
      dispatch({
        type: "ADD_CATEGORY",
        payload: { id: uid(), ...form, name: form.name.trim() },
      });
      toast(t("created"), "success");
    }
    setShowForm(false);
    setEditId(null);
  }

  function handleDelete(id: string) {
    if (state.transactions.some((tx) => tx.categoryId === id)) {
      toast(t("inUseWarning"), "warning");
      setDeleteId(null);
      return;
    }
    dispatch({ type: "DELETE_CATEGORY", payload: id });
    setDeleteId(null);
    toast(t("deleted"), "info");
  }

  const incomeCount = categories.filter(
    (c) => c.type === "income" || c.type === "both",
  ).length;
  const expenseCount = categories.filter(
    (c) => c.type === "expense" || c.type === "both",
  ).length;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl animate-fade-up">
      <div className="flex items-start justify-between mb-6 gap-3">
        <div>
          <h1 className="text-xl font-black text-content-1">{t("title")}</h1>
          <p className="text-xs text-content-4 mt-0.5">
            {categories.length}{" "}
            {t("summary", { income: incomeCount, expense: expenseCount })}
          </p>
        </div>
        <button
          onClick={openNew}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-bold rounded-xl transition-all shadow-lg shadow-indigo-500/20 hover:-translate-y-0.5"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5">
            <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5z" />
          </svg>
          {t("newCategory")}
        </button>
      </div>

      <div className="flex gap-1 p-1 bg-surface border border-app-border rounded-xl mb-5 w-fit">
        {(["all", "income", "expense"] as const).map((tp) => (
          <button
            key={tp}
            onClick={() => setFilter(tp)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${filterType === tp ? "bg-indigo-500/20 text-indigo-400" : "text-content-4 hover:text-content-3"}`}
          >
            {tp === "all"
              ? tc("all")
              : tp === "income"
                ? tc("income")
                : tc("expense")}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {displayed.map((cat) => {
          const stats = catStats[cat.id] ?? { spent: 0, count: 0 };
          const hasBudget =
            cat.budget && cat.budget > 0 && cat.type !== "income";
          const pct = hasBudget
            ? Math.min(100, (stats.spent / cat.budget!) * 100)
            : 0;
          const overBudget = hasBudget && stats.spent > cat.budget!;
          return (
            <div
              key={cat.id}
              className="bg-surface border border-app-border hover:border-app-border-strong rounded-2xl p-5 transition-all group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <CategoryIcon
                    icon={cat.icon}
                    color={cat.color}
                    size="md"
                    name={cat.name}
                  />
                  <div>
                    <h3 className="text-sm font-bold text-content-1">{cat.name}</h3>
                    <span
                      className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md ${cat.type === "income" ? "text-emerald-500 bg-emerald-500/10" : cat.type === "expense" ? "text-red-500 bg-red-500/10" : "text-content-3 bg-surface-raised"}`}
                    >
                      {cat.type === "income"
                        ? tc("income")
                        : cat.type === "expense"
                          ? tc("expense")
                          : tc("both")}
                    </span>
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => openEdit(cat)}
                    className="p-1.5 rounded-lg hover:bg-indigo-500/15 text-content-4 hover:text-indigo-400 transition-colors"
                  >
                    <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5">
                      <path d="m5.433 13.917 1.262-3.155A4 4 0 0 1 7.58 9.42l6.92-6.918a2.121 2.121 0 0 1 3 3l-6.92 6.918c-.383.383-.84.685-1.343.886l-3.154 1.262a.5.5 0 0 1-.65-.65z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => setDeleteId(cat.id)}
                    className="p-1.5 rounded-lg hover:bg-red-500/15 text-content-4 hover:text-red-400 transition-colors"
                  >
                    <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5">
                      <path
                        fillRule="evenodd"
                        d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 1 0 .23 1.482l.149-.022.841 10.518A2.75 2.75 0 0 0 7.596 19h4.807a2.75 2.75 0 0 0 2.742-2.53l.841-10.52.149.023a.75.75 0 0 0 .23-1.482A41.03 41.03 0 0 0 14 4.193V3.75A2.75 2.75 0 0 0 11.25 1h-2.5zM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4z"
                      />
                    </svg>
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <p className="text-[10px] text-content-4 mb-0.5">
                    {t("thisMonth")}
                  </p>
                  <p
                    className={`text-sm font-bold tabular-nums ${cat.type === "income" ? "text-emerald-400" : stats.spent > 0 ? "text-red-400" : "text-content-4"}`}
                  >
                    {stats.spent > 0 ? formatCurrency(stats.spent, sym) : "—"}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-content-4 mb-0.5">
                    {t("transactionCount")}
                  </p>
                  <p className="text-sm font-bold text-content-3">
                    {stats.count || "—"}
                  </p>
                </div>
              </div>
              {hasBudget && (
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] text-content-4">
                      {t("budget")}: {formatCurrency(cat.budget!, sym)}
                    </span>
                    <span
                      className={`text-[10px] font-bold ${overBudget ? "text-red-400" : "text-content-3"}`}
                    >
                      {overBudget
                        ? `+${formatCurrency(stats.spent - cat.budget!, sym)} ${t("over")}`
                        : `${(100 - pct).toFixed(0)}% ${t("left")}`}
                    </span>
                  </div>
                  <div className="h-1.5 bg-surface-raised rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${overBudget ? "bg-red-500" : pct > 80 ? "bg-amber-500" : "bg-emerald-500"}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )}
              <div className="mt-3 flex items-center gap-1.5">
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ background: cat.color }}
                />
                <span className="text-[10px] text-content-4 font-mono">
                  {cat.color}
                </span>
              </div>
            </div>
          );
        })}

        <button
          onClick={openNew}
          className="border-2 border-dashed border-app-border hover:border-indigo-500/40 rounded-2xl p-5 flex flex-col items-center justify-center gap-2 transition-all group min-h-[160px]"
        >
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 group-hover:bg-indigo-500/20 border border-indigo-500/20 flex items-center justify-center transition-colors">
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-indigo-500">
              <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5z" />
            </svg>
          </div>
          <span className="text-xs text-content-4 group-hover:text-content-3 font-medium transition-colors">
            {t("newCategory")}
          </span>
        </button>
      </div>

      {/* Create/Edit modal */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setShowForm(false)}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div
            className="relative bg-surface border border-app-border rounded-2xl p-6 w-full max-w-md shadow-2xl animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-sm font-bold text-content-1">
                {editId ? t("editCategory") : t("newCategory")}
              </h3>
              <button
                onClick={() => setShowForm(false)}
                className="text-content-4 hover:text-content-3"
              >
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                  <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22z" />
                </svg>
              </button>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-bg rounded-xl border border-app-border">
                <CategoryIcon
                  icon={form.icon}
                  color={form.color}
                  size="md"
                  name={form.name}
                />
                <div>
                  <p className="text-sm font-bold text-content-1">
                    {form.name || t("namePlaceholder")}
                  </p>
                  <p className="text-xs text-content-4">{form.type}</p>
                </div>
              </div>
              <div>
                <label className="text-[11px] text-content-4 mb-1.5 block font-medium">
                  {t("nameLabel")}
                </label>
                <input
                  type="text"
                  placeholder={t("namePlaceholder")}
                  value={form.name}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, name: e.target.value }))
                  }
                  className="w-full bg-bg border border-app-border focus:border-indigo-500/50 rounded-xl px-4 py-3 text-sm text-content-1 placeholder:text-content-4 outline-none transition-colors"
                />
              </div>
              <div>
                <label className="text-[11px] text-content-4 mb-1.5 block font-medium">
                  {t("typeLabel")}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["income", "expense", "both"] as const).map((tp) => (
                    <button
                      key={tp}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, type: tp }))}
                      className={`py-2.5 rounded-xl text-xs font-semibold capitalize border transition-all ${form.type === tp ? (tp === "income" ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" : tp === "expense" ? "bg-red-500/20 text-red-400 border-red-500/30" : "bg-indigo-500/20 text-indigo-400 border-indigo-500/30") : "bg-bg text-content-4 border-app-border hover:text-content-3"}`}
                    >
                      {tp === "income"
                        ? tc("income")
                        : tp === "expense"
                          ? tc("expense")
                          : tc("both")}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-[11px] text-content-4 mb-1.5 block font-medium">
                  {t("iconLabel")}
                </label>
                <div className="grid grid-cols-8 gap-1.5 p-3 bg-bg rounded-xl border border-app-border max-h-36 overflow-y-auto">
                  {ICON_KEYS.map((ic) => (
                    <button
                      key={ic}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, icon: ic }))}
                      className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${form.icon === ic ? "bg-indigo-500/25 ring-1 ring-indigo-500/50 scale-110" : "hover:bg-surface-raised"}`}
                    >
                      <CategoryIcon
                        icon={ic}
                        color={form.icon === ic ? form.color : "#64748b"}
                        size="xs"
                        name=""
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-[11px] text-content-4 mb-1.5 block font-medium">
                  {t("colorLabel")}
                </label>
                <div className="flex flex-wrap gap-2">
                  {COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, color: c }))}
                      className={`w-7 h-7 rounded-full transition-all hover:scale-110 ${form.color === c ? "ring-2 ring-white/40 scale-110" : ""}`}
                      style={{ background: c }}
                    />
                  ))}
                </div>
              </div>
              {(form.type === "expense" || form.type === "both") && (
                <div>
                  <label className="text-[11px] text-content-4 mb-1.5 block font-medium">
                    {t("monthlyBudget")}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-content-3 text-sm font-bold pointer-events-none">
                      {sym}
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      placeholder="0.00"
                      value={form.budget ?? ""}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          budget: e.target.value
                            ? parseFloat(e.target.value)
                            : undefined,
                        }))
                      }
                      className="w-full bg-bg border border-app-border focus:border-indigo-500/50 rounded-xl pl-8 pr-4 py-3 text-content-1 text-sm placeholder:text-content-4 outline-none transition-colors"
                    />
                  </div>
                </div>
              )}
              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 py-3 bg-surface-raised hover:bg-app-border text-content-3 text-sm rounded-xl transition-colors"
                >
                  {tc("cancel")}
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="flex-1 py-3 bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-indigo-500/20"
                >
                  {editId ? t("saveChanges") : t("createCategory")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setDeleteId(null)}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div
            className="relative bg-surface border border-app-border rounded-2xl p-6 w-full max-w-sm shadow-2xl animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-2xl bg-red-500/15 border border-red-500/20 flex items-center justify-center mx-auto mb-4">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5 text-red-400">
                <path d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              </svg>
            </div>
            <h3 className="text-sm font-bold text-content-1 text-center mb-2">
              {t("deleteTitle")}
            </h3>
            <p className="text-xs text-content-3 text-center mb-5">
              {t("deleteWarning")}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 py-2.5 bg-surface-raised hover:bg-app-border text-content-3 text-sm rounded-xl transition-colors"
              >
                {tc("cancel")}
              </button>
              <button
                onClick={() => handleDelete(deleteId)}
                className="flex-1 py-2.5 bg-red-500/15 hover:bg-red-500/25 text-red-400 border border-red-500/20 text-sm font-semibold rounded-xl transition-colors"
              >
                {tc("delete")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
