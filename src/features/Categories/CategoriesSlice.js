import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  items: [
    "Food",
    "Shopping",
    "Travel",
    "Health",
    "Bills",
    "Entertainment",
    "Education",
    "Income",
    "Other",
  ],
};

const categoriesSlice = createSlice({
  name: "categories",
  initialState,

  reducers: {
    addCategory: (state, action) => {
      const category = action.payload?.trim();

      if (!category) return;

      const exists = state.items.some(
        (item) => item.toLowerCase() === category.toLowerCase()
      );

      if (!exists) {
        state.items.push(category);
      }
    },

    deleteCategory: (state, action) => {
      state.items = state.items.filter(
        (item) =>
          item.toLowerCase() !== action.payload.toLowerCase()
      );
    },

    setCategories: (state, action) => {
      state.items = action.payload;
    },
  },
});

export const {
  addCategory,
  deleteCategory,
  setCategories,
} = categoriesSlice.actions;

export default categoriesSlice.reducer;