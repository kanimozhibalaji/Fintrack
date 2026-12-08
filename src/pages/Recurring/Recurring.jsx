import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Repeat,
  Plus,
  Search,
  Pencil,
  Trash2,
  Pause,
  Play,
  CalendarDays,
  Wallet,
} from "lucide-react";

import {
  addRecurring,
  updateRecurring,
  deleteRecurring,
  toggleRecurring,
} from "../../features/Recurring/RecurringSlice";

import {
  selectRecurringItems,
  selectActiveRecurringItems,
  selectMonthlyRecurringExpenses,
  selectMonthlyRecurringIncome,
} from "../../features/Recurring/RecurringSelectors";

import { selectCategories } from "../../features/Categories/CategoriesSelectors";
import { addCategory } from "../../features/Categories/CategoriesSlice";

import "./Recurring.css";
import useAppSettings from "../../hooks/useAppSettings";

const emptyForm = {
  title: "",
  category: "",
  amount: "",
  type: "Expense",
  frequency: "Monthly",
  nextDate: "",
  durationType: "ongoing",
  totalPayments: "",
  endDate: "",
  active: true,
};

function Recurring() {
  const dispatch = useDispatch();
  const { formatCurrency, formatDate } = useAppSettings();

  function getDurationLabel(item) {
    if (item.durationType === "installments") {
      return `${item.totalPayments} payments`;
    }

    if (item.durationType === "date") {
      return `Until ${formatDate(item.endDate)}`;
    }

    return "Ongoing";
  }

  // Redux data
  const items = useSelector(selectRecurringItems);
  const activeItems = useSelector(selectActiveRecurringItems);
  const monthlyExpenses = useSelector(selectMonthlyRecurringExpenses);
  const monthlyIncome = useSelector(selectMonthlyRecurringIncome);
  const categories = useSelector(selectCategories);

  // Local UI state
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  // Search and filter
  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType =
      typeFilter === "All" || item.type === typeFilter;

    return matchesSearch && matchesType;
  });

  // Open add modal
  function handleAdd() {
    setEditingItem(null);
    setFormData({ ...emptyForm });
    setModalOpen(true);
  }

  // Open edit modal
  function handleEdit(item) {
    setEditingItem(item);

    setFormData({
      ...emptyForm,
      ...item,
      amount: String(item.amount),
      totalPayments: item.totalPayments
        ? String(item.totalPayments)
        : "",
    });

    setModalOpen(true);
  }

  // Form changes
  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // Add or update recurring transaction
  function handleSubmit(event) {
    event.preventDefault();

    const cleanedTitle = formData.title.trim();
    const cleanedCategory = formData.category.trim();
    const amount = Number(formData.amount);

    if (
      !cleanedTitle ||
      !cleanedCategory ||
      !formData.amount ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !formData.nextDate
    ) {
      alert("Please enter valid transaction details.");
      return;
    }

    if (
      formData.durationType === "installments" &&
      (!formData.totalPayments ||
        Number(formData.totalPayments) < 1 ||
        !Number.isInteger(Number(formData.totalPayments)))
    ) {
      alert("Enter a valid whole number of payments.");
      return;
    }

    if (
      formData.durationType === "date" &&
      (!formData.endDate || formData.endDate < formData.nextDate)
    ) {
      alert("Please select a valid end date.");
      return;
    }

    const recurringData = {
      title: cleanedTitle,
      category: cleanedCategory,
      amount,
      type: formData.type,
      frequency: formData.frequency,
      nextDate: formData.nextDate,
      durationType: formData.durationType,
      totalPayments:
        formData.durationType === "installments"
          ? Number(formData.totalPayments)
          : "",
      endDate:
        formData.durationType === "date"
          ? formData.endDate
          : "",
      active: Boolean(formData.active),
    };

    // Add category to shared Categories Redux store
    dispatch(addCategory(cleanedCategory));

    if (editingItem) {
      dispatch(
        updateRecurring({
          id: editingItem.id,
          ...recurringData,
        })
      );
    } else {
      dispatch(addRecurring(recurringData));
    }

    closeModal();
  }

  // Delete recurring item
  function handleDelete(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this recurring transaction?"
    );

    if (!confirmed) return;

    dispatch(deleteRecurring(id));
  }

  // Pause or resume
  function handleToggleActive(id) {
    dispatch(toggleRecurring(id));
  }

  // Clear filters
  function clearFilters() {
    setSearchTerm("");
    setTypeFilter("All");
  }

  // Close modal
  function closeModal() {
    setModalOpen(false);
    setEditingItem(null);
    setFormData({ ...emptyForm });
  }

  return (
    <div className="recurring-page">
      {/* Heading */}
      <div className="recurring-heading">
        <div>
          <h1>Recurring Transactions</h1>
          <p>Manage regular income, payments and their time periods.</p>
        </div>

        <button
          className="recurring-primary-btn"
          onClick={handleAdd}
        >
          <Plus size={18} />
          Add Recurring
        </button>
      </div>

      {/* Summary cards */}
      <div className="recurring-summary">
        <div className="recurring-summary-card">
          <div className="recurring-summary-icon expense-icon">
            <Wallet size={20} />
          </div>

          <div>
            <span>Monthly Recurring Expenses</span>
            <h2>{formatCurrency(monthlyExpenses)}</h2>
          </div>
        </div>

        <div className="recurring-summary-card">
          <div className="recurring-summary-icon income-icon">
            <Wallet size={20} />
          </div>

          <div>
            <span>Monthly Recurring Income</span>
            <h2>{formatCurrency(monthlyIncome)}</h2>
          </div>
        </div>

        <div className="recurring-summary-card">
          <div className="recurring-summary-icon total-icon">
            <Repeat size={20} />
          </div>

          <div>
            <span>Active Recurring Items</span>
            <h2>{activeItems.length}</h2>
          </div>
        </div>
      </div>

      {/* Search and filter */}
      <div className="recurring-toolbar">
        <div className="recurring-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search recurring transactions..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <select
          value={typeFilter}
          onChange={(event) => setTypeFilter(event.target.value)}
        >
          <option value="All">All Types</option>
          <option value="Income">Income</option>
          <option value="Expense">Expense</option>
        </select>

        <button
          type="button"
          className="recurring-clear-btn"
          onClick={clearFilters}
        >
          Clear Filters
        </button>
      </div>

      {/* Table */}
      <div className="recurring-table-card">
        <div className="recurring-table-header">
          <div>
            <h3>Your Recurring Items</h3>
            <p>Regular payments, duration and upcoming dates</p>
          </div>

          <span className="recurring-count">
            {filteredItems.length} items
          </span>
        </div>

        {filteredItems.length === 0 ? (
          <div className="recurring-empty">
            <Repeat size={36} />
            <h3>No recurring transactions found</h3>
            <p>Try another search or add a recurring item.</p>
          </div>
        ) : (
          <div className="recurring-table-wrapper">
            <table className="recurring-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Frequency</th>
                  <th>Duration</th>
                  <th>Next Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredItems.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="recurring-name-cell">
                        <div className="recurring-item-icon">
                          {item.title.slice(0, 1).toUpperCase()}
                        </div>
                        <strong>{item.title}</strong>
                      </div>
                    </td>

                    <td>{item.category}</td>
                    <td>{item.frequency}</td>

                    <td>
                      <strong>{getDurationLabel(item)}</strong>
                    </td>

                    <td>
                      <div className="recurring-date">
                        <CalendarDays size={15} />
                        {formatDate(item.nextDate)}
                      </div>
                    </td>

                    <td>
                      <strong
                        className={
                          item.type === "Income"
                            ? "recurring-income-amount"
                            : "recurring-expense-amount"
                        }
                      >
                        {item.type === "Income" ? "+" : "-"}
                        {formatCurrency(item.amount)}
                      </strong>
                    </td>

                    <td>
                      <span
                        className={`recurring-status ${
                          item.active
                            ? "status-active"
                            : "status-paused"
                        }`}
                      >
                        {item.active ? "Active" : "Paused"}
                      </span>
                    </td>

                    <td>
                      <div className="recurring-actions">
                        <button
                          type="button"
                          title={item.active ? "Pause" : "Resume"}
                          onClick={() => handleToggleActive(item.id)}
                        >
                          {item.active ? (
                            <Pause size={16} />
                          ) : (
                            <Play size={16} />
                          )}
                        </button>

                        <button
                          type="button"
                          title="Edit"
                          onClick={() => handleEdit(item)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          title="Delete"
                          className="recurring-delete-btn"
                          onClick={() => handleDelete(item.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div
          className="recurring-modal-overlay"
          onClick={closeModal}
        >
          <div
            className="recurring-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="recurring-modal-header">
              <div>
                <h2>
                  {editingItem
                    ? "Edit Recurring Transaction"
                    : "Add Recurring Transaction"}
                </h2>
                <p>Specify how often and how long this occurs.</p>
              </div>

              <button type="button" onClick={closeModal}>
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Transaction Name</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. House Rent, Salary, Netflix"
                required
              />

              <label>Category</label>
              <input
                type="text"
                name="category"
                value={formData.category}
                onChange={handleChange}
                placeholder="Choose or enter a category"
                list="recurring-categories"
                required
              />

              <datalist id="recurring-categories">
                {categories.map((category) => (
                  <option key={category} value={category} />
                ))}
              </datalist>

              <label>Amount ({formatCurrency(0).replace(/[\d.,\s]/g, "")})</label>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                placeholder="Enter amount"
                min="1"
                required
              />

              <label>Type</label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
              >
                <option value="Expense">Expense</option>
                <option value="Income">Income</option>
              </select>

              <label>Frequency</label>
              <select
                name="frequency"
                value={formData.frequency}
                onChange={handleChange}
              >
                <option value="Daily">Daily</option>
                <option value="Weekly">Weekly</option>
                <option value="Monthly">Monthly</option>
                <option value="Quarterly">Quarterly</option>
                <option value="Yearly">Yearly</option>
              </select>

              <label>Next Payment Date</label>
              <input
                type="date"
                name="nextDate"
                value={formData.nextDate}
                onChange={handleChange}
                required
              />

              <label>Duration / End Period</label>
              <select
                name="durationType"
                value={formData.durationType}
                onChange={handleChange}
              >
                <option value="ongoing">
                  Ongoing (until I stop it)
                </option>
                <option value="installments">
                  Fixed number of payments
                </option>
                <option value="date">
                  Until a specific date
                </option>
              </select>

              {formData.durationType === "installments" && (
                <>
                  <label>Total Number of Payments</label>
                  <input
                    type="number"
                    name="totalPayments"
                    value={formData.totalPayments}
                    onChange={handleChange}
                    placeholder="e.g. 5"
                    min="1"
                    step="1"
                    required
                  />
                </>
              )}

              {formData.durationType === "date" && (
                <>
                  <label>End Date</label>
                  <input
                    type="date"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleChange}
                    min={formData.nextDate || undefined}
                    required
                  />
                </>
              )}

              <label>Status</label>
              <select
                name="active"
                value={String(formData.active)}
                onChange={(event) =>
                  setFormData((previous) => ({
                    ...previous,
                    active: event.target.value === "true",
                  }))
                }
              >
                <option value="true">Active</option>
                <option value="false">Paused</option>
              </select>

              <div className="recurring-modal-actions">
                <button
                  type="button"
                  className="recurring-cancel-btn"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="recurring-primary-btn"
                >
                  {editingItem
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

export default Recurring;