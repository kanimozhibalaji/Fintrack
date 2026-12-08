import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import useAppSettings from "../../hooks/useAppSettings";

import {
  addBudget,
  updateBudget,
  deleteBudget,
} from "../../features/Budgets/BudgetsSlice";

import {
  selectBudgetsWithSpending,
  selectBudgetOverview,
} from "../../features/Budgets/BudgetsSelectors";

import {
  selectCategories,
} from "../../features/Categories/CategoriesSelectors";

import {
  addCategory,
} from "../../features/Categories/CategoriesSlice";

import "./Budgets.css";

function Budgets() {
  const dispatch = useDispatch();
  const { formatCurrency } = useAppSettings();

  const budgets = useSelector(selectBudgetsWithSpending);
  const overview = useSelector(selectBudgetOverview);
  const categories = useSelector(selectCategories);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);

  const [formData, setFormData] = useState({
    category: "",
    limit: "",
  });

  const {
    totalBudget,
    totalSpent,
    remaining,
    percentage,
  } = overview;

  function handleAdd() {
    setEditingBudget(null);
    setFormData({ category: "", limit: "" });
    setIsModalOpen(true);
  }

  function handleEdit(budget) {
    setEditingBudget(budget);

    setFormData({
      category: budget.category,
      limit: String(budget.limit),
    });

    setIsModalOpen(true);
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const cleanedCategory = formData.category.trim();
    const amount = Number(formData.limit);

    if (!cleanedCategory) {
      alert("Please enter a category.");
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      alert("Please enter a valid budget amount.");
      return;
    }

    const categoryExists = budgets.some(
      (budget) =>
        budget.category.toLowerCase() ===
          cleanedCategory.toLowerCase() &&
        String(budget.id) !== String(editingBudget?.id)
    );

    if (categoryExists) {
      alert("This category already has a budget.");
      return;
    }

    if (editingBudget) {
      dispatch(
        updateBudget({
          id: editingBudget.id,
          category: cleanedCategory,
          limit: amount,
        })
      );
    } else {
      dispatch(
        addBudget({
          category: cleanedCategory,
          limit: amount,
        })
      );
    }

    const categoryAlreadyExists = categories.some(
      (category) =>
        category.toLowerCase() === cleanedCategory.toLowerCase()
    );

    if (!categoryAlreadyExists) {
      dispatch(addCategory(cleanedCategory));
    }

    handleCloseModal();
  }

  function handleDelete(id) {
    const confirmed = window.confirm("Delete this budget?");

    if (!confirmed) return;

    dispatch(deleteBudget(id));
  }

  function handleCloseModal() {
    setIsModalOpen(false);
    setEditingBudget(null);
    setFormData({ category: "", limit: "" });
  }

  return (
    <div className="budgets-page">
      <div className="budgets-heading">
        <div>
          <h1>Budgets</h1>
          <p>Plan your spending and stay within your limits.</p>
        </div>

        <button className="budget-add-btn" onClick={handleAdd}>
          + Create Budget
        </button>
      </div>

      {/* Summary cards */}
      <div className="budget-summary">
        <div className="budget-summary-card">
          <span>Total Monthly Budget</span>
          <h2>{formatCurrency(totalBudget)}</h2>
          <p>Across {budgets.length} categories</p>
        </div>

        <div className="budget-summary-card">
          <span>Total Spent</span>
          <h2 className="budget-spent">
            {formatCurrency(totalSpent)}
          </h2>
          <p>{percentage.toFixed(1)}% of total budget used</p>
        </div>

        <div className="budget-summary-card">
          <span>Remaining</span>
          <h2 className={remaining < 0 ? "budget-over" : "budget-remaining"}>
            {formatCurrency(remaining)}
          </h2>
          <p>{remaining < 0 ? "Over budget" : "Available this month"}</p>
        </div>
      </div>

      {/* Overall progress */}
      <div className="budget-overview-panel">
        <div className="budget-overview-header">
          <div>
            <h3>Monthly Spending Overview</h3>
            <p>How much of your monthly budget you've used.</p>
          </div>

          <strong>{percentage.toFixed(0)}%</strong>
        </div>

        <div className="budget-progress-track overall-track">
          <div
            className={`budget-progress-fill ${
              percentage >= 100 ? "over-limit" : ""
            }`}
            style={{
              width: `${Math.min(percentage, 100)}%`,
            }}
          />
        </div>

        <div className="budget-overview-footer">
          <span>{formatCurrency(totalSpent)} spent</span>
          <span>{formatCurrency(totalBudget)} budgeted</span>
        </div>
      </div>

      {/* Category budgets */}
      <div className="budget-list-section">
        <div className="budget-list-header">
          <div>
            <h3>Category Budgets</h3>
            <p>Track spending for each category.</p>
          </div>
        </div>

        {budgets.length === 0 ? (
          <div className="budget-empty">
            <h3>No budgets yet</h3>
            <p>Create your first budget to start tracking spending.</p>

            <button className="budget-add-btn" onClick={handleAdd}>
              Create Your First Budget
            </button>
          </div>
        ) : (
          <div className="budget-grid">
            {budgets.map((budget) => {
              const isOver = budget.percentage >= 100;
              const isWarning =
                budget.percentage >= 80 && !isOver;

              return (
                <div className="budget-category-card" key={budget.id}>
                  <div className="budget-card-top">
                    <div
                      className="budget-category-icon"
                      style={{
                        background: `${budget.color}18`,
                        color: budget.color,
                      }}
                    >
                      {budget.category.slice(0, 1).toUpperCase()}
                    </div>

                    <div className="budget-card-actions">
                      <button
                        type="button"
                        onClick={() => handleEdit(budget)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="budget-delete-action"
                        onClick={() => handleDelete(budget.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  <h3>{budget.category}</h3>

                  <div className="budget-card-amount">
                    <strong>{formatCurrency(budget.spent)}</strong>
                    <span>of {formatCurrency(budget.limit)}</span>
                  </div>

                  <div className="budget-progress-track">
                    <div
                      className={`budget-progress-fill ${
                        isOver
                          ? "over-limit"
                          : isWarning
                            ? "warning-limit"
                            : ""
                      }`}
                      style={{
                        width: `${Math.min(budget.percentage, 100)}%`,
                        background:
                          isOver || isWarning
                            ? undefined
                            : budget.color,
                      }}
                    />
                  </div>

                  <div className="budget-card-footer">
                    <span>
                      {budget.percentage.toFixed(0)}% used
                    </span>

                    <span className={budget.remaining < 0 ? "budget-over" : ""}>
                      {budget.remaining >= 0
                        ? `${formatCurrency(budget.remaining)} left`
                        : `${formatCurrency(Math.abs(budget.remaining))} over`}
                    </span>
                  </div>

                  {isOver && (
                    <div className="budget-alert danger">
                      You've exceeded this budget!
                    </div>
                  )}

                  {isWarning && (
                    <div className="budget-alert warning">
                      You're close to your budget limit.
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add/Edit modal */}
      {isModalOpen && (
        <div
          className="budget-modal-overlay"
          onClick={handleCloseModal}
        >
          <div
            className="budget-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="budget-modal-header">
              <h2>{editingBudget ? "Edit Budget" : "Create Budget"}</h2>

              <button type="button" onClick={handleCloseModal}>
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Category</label>

              <input
                type="text"
                name="category"
                list="budget-categories"
                value={formData.category}
                onChange={handleChange}
                placeholder="e.g. Groceries, Rent, Pets..."
                required
              />

              <datalist id="budget-categories">
                {categories.map((category) => (
                  <option key={category} value={category} />
                ))}
              </datalist>

              <label>Monthly Limit ({formatCurrency(0).replace(/[\d.,\s]/g, "")})</label>

              <input
                type="number"
                name="limit"
                value={formData.limit}
                onChange={handleChange}
                placeholder="Enter monthly budget"
                min="1"
                required
              />

              <div className="budget-modal-actions">
                <button
                  type="button"
                  className="budget-cancel-btn"
                  onClick={handleCloseModal}
                >
                  Cancel
                </button>

                <button type="submit" className="budget-save-btn">
                  {editingBudget ? "Update Budget" : "Save Budget"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Budgets;