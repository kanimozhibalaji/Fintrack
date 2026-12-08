export const filterTransactions = (
  transactions = [],
  searchTerm = "",
  type = "all",
  category = "all"
) => {
  const search = searchTerm.trim().toLowerCase();

  return transactions.filter((item) => {
    const matchesSearch =
      item.title?.toLowerCase().includes(search) ||
      item.category?.toLowerCase().includes(search);

    const matchesType =
      type === "all" || item.type === type;

    const matchesCategory =
      category === "all" || item.category === category;

    return matchesSearch && matchesType && matchesCategory;
  });
};

export const getTransactionTotals = (transactions = []) => {
  return transactions.reduce(
    (totals, item) => {
      const amount = Number(item.amount || 0);

      if (item.type === "income") {
        totals.income += amount;
      } else if (item.type === "expense") {
        totals.expenses += amount;
      }

      totals.balance = totals.income - totals.expenses;

      return totals;
    },
    {
      income: 0,
      expenses: 0,
      balance: 0,
    }
  );
};