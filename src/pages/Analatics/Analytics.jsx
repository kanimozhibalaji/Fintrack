import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from "recharts";

import "./Analytics.css";
import useAppSettings from "../../hooks/useAppSettings";

const COLORS = [
  "#6366f1",
  "#f59e0b",
  "#10b981",
  "#ec4899",
  "#8b5cf6",
  "#06b6d4",
  "#ef4444",
  "#84cc16",
];

function Analytics() {
  const transactions = useSelector(
    (state) => state.transactions.items || []
  );

  const [selectedPeriod, setSelectedPeriod] = useState("1");

  // 1. Generate months based on dropdown selection
  const monthlyData = useMemo(() => {
    const count = Number(selectedPeriod);
    const today = new Date();

    return Array.from({ length: count }, (_, index) => {
      const date = new Date(
        today.getFullYear(),
        today.getMonth() - (count - 1 - index),
        1
      );

      const monthKey = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`;

      const monthTransactions = transactions.filter(
        (transaction) =>
          transaction.date?.slice(0, 7) === monthKey
      );

      const income = monthTransactions
        .filter(
          (transaction) =>
            transaction.type?.toLowerCase() === "income"
        )
        .reduce(
          (total, transaction) =>
            total + Number(transaction.amount || 0),
          0
        );

      const expense = monthTransactions
        .filter(
          (transaction) =>
            transaction.type?.toLowerCase() === "expense"
        )
        .reduce(
          (total, transaction) =>
            total + Number(transaction.amount || 0),
          0
        );

      return {
        month: date.toLocaleDateString("en-IN", {
          month: "short",
          year: "2-digit",
        }),
        monthKey,
        income,
        expense,
        savings: income - expense,
      };
    });
  }, [transactions, selectedPeriod]);

  // 2. Shared filtered transactions for all Analytics sections
  const filteredTransactions = useMemo(() => {
    const selectedMonths = new Set(
      monthlyData.map((month) => month.monthKey)
    );

    return transactions.filter((transaction) =>
      selectedMonths.has(transaction.date?.slice(0, 7))
    );
  }, [transactions, monthlyData]);

  // 3. Calculate summary values
  const totalIncome = filteredTransactions
    .filter(
      (transaction) =>
        transaction.type?.toLowerCase() === "income"
    )
    .reduce(
      (total, transaction) =>
        total + Number(transaction.amount || 0),
      0
    );

  const totalExpenses = filteredTransactions
    .filter(
      (transaction) =>
        transaction.type?.toLowerCase() === "expense"
    )
    .reduce(
      (total, transaction) =>
        total + Number(transaction.amount || 0),
      0
    );

  const totalSavings = totalIncome - totalExpenses;

  const savingsRate =
    totalIncome > 0
      ? ((totalSavings / totalIncome) * 100).toFixed(1)
      : "0.0";

  const averageExpenses =
    totalExpenses / Number(selectedPeriod);

  // 4. Calculate category-wise expenses
  const categoryData = useMemo(() => {
    const categoryTotals = {};

    filteredTransactions
      .filter(
        (transaction) =>
          transaction.type?.toLowerCase() === "expense"
      )
      .forEach((transaction) => {
        const category = transaction.category || "Other";

        categoryTotals[category] =
          (categoryTotals[category] || 0) +
          Number(transaction.amount || 0);
      });

    return Object.entries(categoryTotals).map(
      ([name, value]) => ({
        name,
        value,
      })
    );
  }, [filteredTransactions]);

  // 5. Currency formatting
   const { formatCurrency, formatDate } = useAppSettings();


  const periodLabel =
    selectedPeriod === "1"
      ? "Present Month"
      : `Last ${selectedPeriod} Months`;

  // 6. Financial insights
  const highestExpenseCategory = [...categoryData].sort(
    (a, b) => b.value - a.value
  )[0];

  const highestExpenseMonth = [...monthlyData].sort(
    (a, b) => b.expense - a.expense
  )[0];

  return (
    <div className="analytics-page">

      {/* PAGE HEADING */}
      <div className="analytics-heading">
        <div>
          <h1>Analytics</h1>
          <p>Understand your financial performance</p>
        </div>

        <select
          className="analytics-period"
          value={selectedPeriod}
          onChange={(event) =>
            setSelectedPeriod(event.target.value)
          }
        >
          <option value="1">Present Month</option>
          <option value="3">Last 3 Months</option>
          <option value="6">Last 6 Months</option>
        </select>
      </div>

      {/* SUMMARY CARDS */}
      <div className="analytics-summary">

        <div className="analytics-card analytics-income">
          <span>Total Income</span>
          <h2>{formatCurrency(totalIncome)}</h2>
          <p>{periodLabel}</p>
        </div>

        <div className="analytics-card analytics-expense">
          <span>Total Expenses</span>
          <h2>{formatCurrency(totalExpenses)}</h2>
          <p>{periodLabel}</p>
        </div>

        <div className="analytics-card analytics-savings">
          <span>Total Savings</span>
          <h2>{formatCurrency(totalSavings)}</h2>
          <p>{periodLabel}</p>
        </div>

        <div className="analytics-card">
          <span>Savings Rate</span>
          <h2>{savingsRate}%</h2>
          <p>Of total income</p>
        </div>

      </div>

      {/* INCOME VS EXPENSE CHART */}
      <div className="analytics-chart-card">
        <h3>Income vs Expenses</h3>
        <p>{periodLabel}</p>

        <div className="analytics-chart">
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />

              <Tooltip
                formatter={(value) => formatCurrency(value)}
              />

              <Legend />

              <Area
                type="monotone"
                dataKey="income"
                name="Income"
                stroke="#10b981"
                fill="#10b981"
                fillOpacity={0.15}
              />

              <Area
                type="monotone"
                dataKey="expense"
                name="Expenses"
                stroke="#ef4444"
                fill="#ef4444"
                fillOpacity={0.15}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* CATEGORY AND MONTHLY CHARTS */}
      <div className="analytics-charts-grid">

        {/* PIE CHART */}
        <div className="analytics-chart-card analytics-pie-chart">
          <h3>Expenses by Category</h3>
          <p>{periodLabel}</p>

          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label
                >
                  {categoryData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>

                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                />

                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p>No expense data for this period.</p>
          )}
        </div>

        {/* BAR CHART */}
        <div className="analytics-chart-card analytics-bar-chart">
          <h3>Monthly Comparison</h3>
          <p>{periodLabel}</p>

          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />

              <Tooltip
                formatter={(value) => formatCurrency(value)}
              />

              <Legend />

              <Bar
                dataKey="income"
                name="Income"
                fill="#10b981"
              />

              <Bar
                dataKey="expense"
                name="Expenses"
                fill="#ef4444"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

      </div>

      {/* FINANCIAL INSIGHTS */}
      <div className="analytics-insights">
        <h3>Financial Insights</h3>

        <div className="analytics-insight-grid">

          <div className="analytics-insight">
            <span className="insight-icon">💰</span>
            <div>
              <h4>Average Monthly Expenses</h4>
              <p>{formatCurrency(averageExpenses)}</p>
            </div>
          </div>

          <div className="analytics-insight">
            <span className="insight-icon">📊</span>
            <div>
              <h4>Highest Expense Month</h4>
              <p>
                {highestExpenseMonth
                  ? `${highestExpenseMonth.month} - ${formatCurrency(
                      highestExpenseMonth.expense
                    )}`
                  : "No data"}
              </p>
            </div>
          </div>

          <div className="analytics-insight">
            <span className="insight-icon">🛍️</span>
            <div>
              <h4>Top Spending Category</h4>
              <p>
                {highestExpenseCategory
                  ? `${highestExpenseCategory.name} - ${formatCurrency(
                      highestExpenseCategory.value
                    )}`
                  : "No expense data"}
              </p>
            </div>
          </div>

          <div className="analytics-insight">
            <span className="insight-icon">💹</span>
            <div>
              <h4>Net Savings</h4>
              <p>{formatCurrency(totalSavings)}</p>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}

export default Analytics;