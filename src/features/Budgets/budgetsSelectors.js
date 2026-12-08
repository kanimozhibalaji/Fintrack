import { createSelector } from "@reduxjs/toolkit";
import { getBudgetSpent, getBudgetTotals } from "./BudgetsUtils";

export const selectBudgets = (state) => state.budgets.items;

export const selectTransactions = (state) =>
  state.transactions.items;

export const selectCurrentMonth = () => {
  const now = new Date();

  return `${now.getFullYear()}-${String(
    now.getMonth() + 1
  ).padStart(2, "0")}`;
};

export const selectBudgetsWithSpending = createSelector(
  [selectBudgets, selectTransactions],
  (budgets, transactions) => {
    const month = selectCurrentMonth();

    return budgets.map((budget) => {
      const spent = getBudgetSpent(budget, transactions, month);

      return {
        ...budget,
        spent,
        remaining: budget.limit - spent,
        percentage:
          budget.limit > 0 ? (spent / budget.limit) * 100 : 0,
      };
    });
  }
);

export const selectBudgetOverview = createSelector(
  [selectBudgets, selectTransactions],
  (budgets, transactions) =>
    getBudgetTotals(budgets, transactions, selectCurrentMonth())
);