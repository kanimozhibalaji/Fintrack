import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import BalanceCard from "../../Components/common/BalancedCard";
import SummaryCard from "../../Components/common/SummaryCard";
import "./Dashboard.css";
import useAppSettings from "../../hooks/useAppSettings";

function getTransactionIcon(category = "") {
  const icons = {
    food: "🍔",
    "food & dining": "🍔",
    shopping: "🛍️",
    travel: "🚗",
    transportation: "🚗",
    health: "💊",
    healthcare: "💊",
    bills: "🧾",
    entertainment: "🎬",
    education: "📚",
    income: "💰",
    salary: "💰",
    rent: "🏠",
    emi: "💳",
  };

  return icons[category.toLowerCase()] || "💳";
}

function Dashboard() {
  const { formatCurrency, formatDate } = useAppSettings();

  const transactions = useSelector(
    (state) => state.transactions.items
  );

  const budgets = useSelector(
    (state) => state.budgets.items
  );

  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();

    return `${now.getFullYear()}-${String(
      now.getMonth() + 1
    ).padStart(2, "0")}`;
  });

  const monthlyTransactions = useMemo(() => {
    return transactions.filter(
      (transaction) =>
        transaction.date?.slice(0, 7) === selectedMonth
    );
  }, [transactions, selectedMonth]);

  const totalIncome = monthlyTransactions
    .filter((transaction) => transaction.type === "income")
    .reduce(
      (total, transaction) =>
        total + Number(transaction.amount || 0),
      0
    );

  const totalExpenses = monthlyTransactions
    .filter((transaction) => transaction.type === "expense")
    .reduce(
      (total, transaction) =>
        total + Number(transaction.amount || 0),
      0
    );

  const recentTransactions = [...monthlyTransactions]
    .sort((a, b) => {
      return new Date(b.date) - new Date(a.date);
    })
    .slice(0, 5);

  // Calculate budget spending for the selected month
  const totalBudget = budgets.reduce(
    (total, budget) =>
      total + Number(budget.limit || 0),
    0
  );

  const budgetSpent = budgets.reduce((total, budget) => {
    const categoryExpenses = monthlyTransactions
      .filter(
        (transaction) =>
          transaction.type === "expense" &&
          transaction.category?.toLowerCase() ===
            budget.category?.toLowerCase()
      )
      .reduce(
        (sum, transaction) =>
          sum + Number(transaction.amount || 0),
        0
      );

    return total + categoryExpenses;
  }, 0);

  const budgetRemaining = totalBudget - budgetSpent;

  const budgetPercentage =
    totalBudget > 0
      ? (budgetSpent / totalBudget) * 100
      : 0;

  const monthLabel = selectedMonth
    ? new Date(`${selectedMonth}-01T00:00:00`).toLocaleDateString(
        "en-IN",
        {
          month: "long",
          year: "numeric",
        }
      )
    : "";

  return (
    <div className="dashboard-page">
      {/* Heading */}
      <div className="dashboard-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Here's your financial overview.</p>
        </div>

        <input
          type="month"
          className="date-button"
          value={selectedMonth}
          onChange={(event) =>
            setSelectedMonth(event.target.value)
          }
          aria-label="Select dashboard month"
        />
      </div>

      {/* Overview cards */}
      <div className="overview-grid">
        <BalanceCard />

        <SummaryCard
          title="Total Income"
          amount={formatCurrency(totalIncome)}
          type="income"
          subtitle={monthLabel}
        />

        <SummaryCard
          title="Total Expenses"
          amount={formatCurrency(totalExpenses)}
          type="expense"
          subtitle={monthLabel}
        />
      </div>

      {/* Dashboard content */}
      <div className="dashboard-content-grid">
        {/* Recent transactions */}
        <div className="dashboard-panel">
          <h3>Recent Transactions</h3>

          <p className="panel-subtitle">
            Your latest financial activities
          </p>

          {recentTransactions.length === 0 ? (
            <div className="transaction-empty">
              <p>No transactions found for {monthLabel}.</p>
            </div>
          ) : (
            recentTransactions.map((transaction) => (
              <div
                className="transaction-row"
                key={transaction.id}
              >
                <div className="transaction-info">
                  <div className="transaction-icon">
                    {getTransactionIcon(transaction.category)}
                  </div>

                  <div>
                    <strong>
                      {transaction.title ||
                        transaction.category}
                    </strong>

                    <span>
                      {formatDate(transaction.date)}
                    </span>
                  </div>
                </div>

                <strong
                  className={
                    transaction.type === "income"
                      ? "income-amount"
                      : "expense-amount"
                  }
                >
                  {transaction.type === "income" ? "+" : "-"}
                  {formatCurrency(transaction.amount)}
                </strong>
              </div>
            ))
          )}
        </div>

        {/* Monthly budget */}
        <div className="dashboard-panel budget-panel">
          <h3>Monthly Budget</h3>

          <p className="panel-subtitle">
            Your spending this month
          </p>

          <div className="budget-amount">
            <strong>{formatCurrency(budgetSpent)}</strong>
            <span>of {formatCurrency(totalBudget)}</span>
          </div>

          <div className="budget-progress">
            <div
              className="budget-progress-fill"
              style={{
                width: `${Math.min(budgetPercentage, 100)}%`,
              }}
            ></div>
          </div>

          <p className="budget-remaining">
            {formatCurrency(budgetRemaining)}{" "}
            {budgetRemaining >= 0 ? "remaining" : "over budget"}
          </p>

          <div className="budget-status">
            <span>{budgetPercentage.toFixed(1)}% used</span>
            <span>Monthly limit</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;