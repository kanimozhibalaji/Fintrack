import { useState } from "react";
import useAppSettings from "../../hooks/useAppSettings";
import { useDispatch, useSelector } from "react-redux";

import TransactionTable from "./Components/TransactionTable";
import {
  addTransaction,
  updateTransaction,
  deleteTransaction,
} from "../../features/Transaction/TransactionSlice";

import {
  selectTransactions,
  selectTotalIncome,
  selectTotalExpenses,
} from "../../features/Transaction/TransactionSelector";

import { filterTransactions } from "../../features/Transaction/TransactionUtils";

import { selectCategories } from "../../features/Categories/categoriesSelectors";
import { addCategory } from "../../features/Categories/CategoriesSlice";

import "./Transactions.css";

function Transactions() {
  const dispatch = useDispatch();
  const { formatCurrency } = useAppSettings();

  // Read shared Redux data
  const transactions = useSelector(selectTransactions);
  const totalIncome = useSelector(selectTotalIncome);
  const totalExpenses = useSelector(selectTotalExpenses);
  const categories = useSelector(selectCategories);

  // Local UI state
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    category: "Food",
    date: new Date().toISOString().slice(0, 10),
    amount: "",
    type: "expense",
  });

  // Search and filter
  const filteredTransactions = filterTransactions(
    transactions,
    searchTerm,
    typeFilter,
    categoryFilter
  );

  // Reset form
  function resetForm() {
    setFormData({
      title: "",
      category: "Food",
      date: new Date().toISOString().slice(0, 10),
      amount: "",
      type: "expense",
    });
  }
 
 const handleChange = (e) => {
  const { name, value } = e.target;

  setFormData((prev) => ({
    ...prev,
    [name]: value,
  }));
};
  // Add transaction
  function handleAdd() {
    setEditingTransaction(null);
    resetForm();
    setIsModalOpen(true);
  }

  // Edit transaction
  function handleEdit(transaction) {
    setEditingTransaction(transaction);

    setFormData({
      title: transaction.title,
      category: transaction.category,
      date: transaction.date,
      amount: String(transaction.amount),
      type: transaction.type,
    });

    setIsModalOpen(true);
  }

  // Form changes
  function handleFormChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // Save transaction
  function handleSubmit(event) {
    event.preventDefault();

    const categoryName = formData.category.trim();

    if (!categoryName) {
      alert("Please enter a category.");
      return;
    }

    if (!formData.title.trim()) {
      alert("Please enter a transaction name.");
      return;
    }

    const amount = Number(formData.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      alert("Please enter a valid amount.");
      return;
    }

    // Add category to shared categories if it is new
    dispatch(addCategory(categoryName));

    const transactionData = {
      ...formData,
      title: formData.title.trim(),
      category: categoryName,
      amount,
    };

    if (editingTransaction) {
      dispatch(
        updateTransaction({
          id: editingTransaction.id,
          ...transactionData,
        })
      );
    } else {
      dispatch(addTransaction(transactionData));
    }

    handleCloseModal();
  }

  // Delete transaction
  function handleDelete(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this transaction?"
    );

    if (!confirmed) return;

    dispatch(deleteTransaction(id));
  }

  // Close modal
  function handleCloseModal() {
    setIsModalOpen(false);
    setEditingTransaction(null);
    resetForm();
  }

  // Clear filters
  function handleClearFilters() {
    setSearchTerm("");
    setTypeFilter("all");
    setCategoryFilter("all");
  }

  return (
    <div className="transactions-page">
      <div className="transactions-heading">
        <div>
          <h1>Transactions</h1>
          <p>Manage your income and expenses.</p>
        </div>

        <button className="add-transaction-btn" onClick={handleAdd}>
          + Add Transaction
        </button>
      </div>

      {/* Summary */}
      <div className="transactions-summary">
        <div className="transaction-summary-card">
          <span>Total Transactions</span>
          <h2>{transactions.length}</h2>
        </div>

        <div className="transaction-summary-card">
          <span>Total Income</span>
          <h2 className="income-text">
            {formatCurrency(totalIncome)}
          </h2>
        </div>

        <div className="transaction-summary-card">
          <span>Total Expenses</span>
          <h2 className="expense-text">
            {formatCurrency(totalExpenses)}
          </h2>
        </div>
      </div>

      {/* Transactions table */}
      <div className="transactions-panel">
        <div className="transactions-panel-header">
          <h3>All Transactions</h3>
          <p>View and manage all your financial activities.</p>
        </div>

        {/* Search and filters */}
        <div className="transaction-toolbar">
          <input
            type="text"
            placeholder="Search transaction or category..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />

          <select
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
          >
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
          >
            <option value="all">All Categories</option>

            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <button
            className="clear-filters-btn"
            onClick={handleClearFilters}
          >
            Clear Filters
          </button>
        </div>

        <p className="transaction-count">
          Showing {filteredTransactions.length} of {transactions.length}{" "}
          transactions
        </p>

        <TransactionTable
          transactions={filteredTransactions}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div
          className="transaction-modal-overlay"
          onClick={handleCloseModal}
        >
          <div
            className="transaction-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="transaction-modal-header">
              <h2>
                {editingTransaction
                  ? "Edit Transaction"
                  : "Add Transaction"}
              </h2>

              <button
                type="button"
                className="modal-close"
                onClick={handleCloseModal}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Transaction Name</label>
              <input
                name="title"
                value={formData.title}
                onChange={handleFormChange}
                placeholder="e.g. Grocery shopping"
                required
              />

              <label>Type</label>
              <select
                name="type"
                value={formData.type}
                onChange={handleFormChange}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>

              <label>Category</label>
            <input
  type="text"
  name="category"
  list="transaction-categories"
  value={formData.category}
  onChange={handleChange}
  placeholder="Select or enter category"
  required
/>

<datalist id="transaction-categories">
  {categories.map((category) => (
    <option key={category} value={category} />
  ))}
</datalist>

              <label>Amount ({formatCurrency(0).replace(/[\d.,\s]/g, "")})</label>
              <input
                name="amount"
                type="number"
                min="0.01"
                step="0.01"
                value={formData.amount}
                onChange={handleFormChange}
                placeholder="Enter amount"
                required
              />

              <label>Date</label>
              <input
                name="date"
                type="date"
                value={formData.date}
                onChange={handleFormChange}
                required
              />

              <div className="transaction-modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={handleCloseModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-transaction-btn"
                >
                  {editingTransaction
                    ? "Update Transaction"
                    : "Save Transaction"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Transactions;