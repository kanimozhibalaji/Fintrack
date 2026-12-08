export const selectRecurringItems = (state) =>
  state.recurring.items;

export const selectActiveRecurringItems = (state) =>
  state.recurring.items.filter((item) => item.active);

export const selectMonthlyRecurringExpenses = (state) =>
  state.recurring.items
    .filter(
      (item) =>
        item.active &&
        item.type === "Expense" &&
        item.frequency === "Monthly"
    )
    .reduce((total, item) => total + Number(item.amount || 0), 0);

export const selectMonthlyRecurringIncome = (state) =>
  state.recurring.items
    .filter(
      (item) =>
        item.active &&
        item.type === "Income" &&
        item.frequency === "Monthly"
    )
    .reduce((total, item) => total + Number(item.amount || 0), 0);