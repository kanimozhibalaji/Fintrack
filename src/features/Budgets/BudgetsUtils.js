export function getBudgetSpent(budget, transactions, month) {
  return transactions
    .filter((transaction) => {
      const isExpense = transaction.type === "expense";

      const sameCategory =
        transaction.category?.trim().toLowerCase() ===
        budget.category.trim().toLowerCase();

      const sameMonth = transaction.date?.slice(0, 7) === month;

      return isExpense && sameCategory && sameMonth;
    })
    .reduce(
      (total, transaction) => total + Number(transaction.amount || 0),
      0
    );
}

export function getBudgetTotals(budgets, transactions, month) {
  const totalBudget = budgets.reduce(
    (total, budget) => total + Number(budget.limit || 0),
    0
  );

  const totalSpent = budgets.reduce(
    (total, budget) =>
      total + getBudgetSpent(budget, transactions, month),
    0
  );

  return {
    totalBudget,
    totalSpent,
    remaining: totalBudget - totalSpent,
    percentage:
      totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0,
  };
}