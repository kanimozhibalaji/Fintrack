import { createSlice, nanoid } from "@reduxjs/toolkit";

const initialState = {
  items: [
    {
      id: 1,
      title: "Salary",
      category: "Income",
      date: "2026-11-25",
      amount: 75000,
      type: "income",
    },
    {
      id: 2,
      title: "Food & Dining",
      category: "Food",
      date: "2026-11-26",
      amount: 450,
      type: "expense",
    },
    {
      id: 3,
      title: "Shopping",
      category: "Shopping",
      date: "2026-11-26",
      amount: 1200,
      type: "expense",
    },
    {
      id: 4,
      title: "Freelance Project",
      category: "Income",
      date: "2026-11-27",
      amount: 5000,
      type: "income",
    },
    {
      id: 5,
      title: "Transportation",
      category: "Travel",
      date: "2026-11-28",
      amount: 300,
      type: "expense",
    },
    {
      id: 6,
      title: "Healthcare",
      category: "Health",
      date: "2026-11-29",
      amount: 650,
      type: "expense",
    },
  ],
};

const transactionsSlice = createSlice({
  name: "transactions",
  initialState,
  reducers: {
    addTransaction: (state, action) => {
      state.items.unshift({
        id: nanoid(),
        ...action.payload,
      });
    },

    updateTransaction: (state, action) => {
      const { id, ...updates } = action.payload;

      const transaction = state.items.find(
        (item) => String(item.id) === String(id)
      );

      if (transaction) {
        Object.assign(transaction, updates);
      }
    },

    deleteTransaction: (state, action) => {
      state.items = state.items.filter(
        (item) => String(item.id) !== String(action.payload)
      );
    },

    setTransactions: (state, action) => {
      state.items = action.payload;
    },
  },
});

export const {
  addTransaction,
  updateTransaction,
  deleteTransaction,
  setTransactions,
} = transactionsSlice.actions;

export default transactionsSlice.reducer;