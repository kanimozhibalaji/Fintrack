export const selectTransactions = (state) =>
  state.transactions.items;

export const selectTotalIncome = (state) =>
  state.transactions.items
    .filter((item) => item.type === "income")
    .reduce((total, item) => total + Number(item.amount || 0), 0);

export const selectTotalExpenses = (state) =>
  state.transactions.items
    .filter((item) => item.type === "expense")
    .reduce((total, item) => total + Number(item.amount || 0), 0);

export const selectBalance = (state) =>
  selectTotalIncome(state) - selectTotalExpenses(state);

export const selectTransactionCount = (state) =>
  state.transactions.items.length;