import { createSlice, nanoid } from "@reduxjs/toolkit";

const initialState = {
  items: [
    { id: "1", category: "Food", limit: 8000, color: "#f59e0b" },
    { id: "2", category: "Shopping", limit: 5000, color: "#8b5cf6" },
    { id: "3", category: "Travel", limit: 3000, color: "#06b6d4" },
    { id: "4", category: "Bills", limit: 6000, color: "#ec4899" },
    { id: "5", category: "Entertainment", limit: 2500, color: "#6366f1" },
  ],
};

const budgetsSlice = createSlice({
  name: "budgets",
  initialState,
  reducers: {
    addBudget: {
      reducer: (state, action) => {
        state.items.push(action.payload);
      },
      prepare: (budget) => ({
        payload: {
          id: nanoid(),
          category: budget.category,
          limit: Number(budget.limit),
          color: "#6366f1",
        },
      }),
    },

    updateBudget: (state, action) => {
      const { id, category, limit } = action.payload;

      const budget = state.items.find(
        (item) => String(item.id) === String(id)
      );

      if (budget) {
        budget.category = category;
        budget.limit = Number(limit);
      }
    },

    deleteBudget: (state, action) => {
      state.items = state.items.filter(
        (budget) => String(budget.id) !== String(action.payload)
      );
    },
  },
});

export const {
  addBudget,
  updateBudget,
  deleteBudget,
} = budgetsSlice.actions;

export default budgetsSlice.reducer;