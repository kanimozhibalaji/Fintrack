import { useSelector } from "react-redux";
import useAppSettings from "../../hooks/useAppSettings";

function BalanceCard() {
  const { formatCurrency } = useAppSettings();

  const transactions = useSelector(
    (state) => state.transactions.items
  );

  // Calculate all-time income
  const totalIncome = transactions
    .filter((transaction) => transaction.type?.toLowerCase() === "income")
    .reduce(
      (total, transaction) =>
        total + Number(transaction.amount || 0),
      0
    );

  // Calculate all-time expenses
  const totalExpenses = transactions
    .filter((transaction) => transaction.type?.toLowerCase() === "expense")
    .reduce(
      (total, transaction) =>
        total + Number(transaction.amount || 0),
      0
    );

  // Available balance
  const balance = totalIncome - totalExpenses;

  return (
    <div className="balance-card">
      <div className="balance-card-top">
        <span>Total Balance</span>
        <span className="balance-icon">{formatCurrency(0).replace(/[\d.,\s]/g, '')}</span>
      </div>

      <h2>{formatCurrency(balance)}</h2>

      <p className="balance-caption">
        Your available balance
      </p>

      <div className="balance-footer">
        <span>{formatCurrency(totalIncome)}</span>
        <span>Total income received</span>
      </div>
    </div>
  );
}

export default BalanceCard;