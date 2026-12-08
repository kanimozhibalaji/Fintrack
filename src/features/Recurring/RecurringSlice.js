import { createSlice, nanoid } from "@reduxjs/toolkit";

const initialState = {
  items: [
    {
      id: "1",
      title: "House Rent",
      category: "Rent",
      amount: 12000,
      type: "Expense",
      frequency: "Monthly",
      nextDate: "2026-12-05",
      durationType: "ongoing",
      totalPayments: "",
      endDate: "",
      active: true,
    },
    {
      id: "2",
      title: "Netflix",
      category: "Entertainment",
      amount: 649,
      type: "Expense",
      frequency: "Monthly",
      nextDate: "2026-12-10",
      durationType: "ongoing",
      totalPayments: "",
      endDate: "",
      active: true,
    },
    {
      id: "3",
      title: "Electricity Bill",
      category: "Bills",
      amount: 1800,
      type: "Expense",
      frequency: "Monthly",
      nextDate: "2026-12-15",
      durationType: "ongoing",
      totalPayments: "",
      endDate: "",
      active: true,
    },
    {
      id: "4",
      title: "Salary",
      category: "Salary",
      amount: 45000,
      type: "Income",
      frequency: "Monthly",
      nextDate: "2026-12-01",
      durationType: "ongoing",
      totalPayments: "",
      endDate: "",
      active: true,
    },
    {
      id: "5",
      title: "Laptop EMI",
      category: "EMI",
      amount: 3500,
      type: "Expense",
      frequency: "Monthly",
      nextDate: "2026-12-20",
      durationType: "installments",
      totalPayments: 5,
      endDate: "",
      active: true,
    },
  ],
};

const recurringSlice = createSlice({
  name: "recurring",
  initialState,
  reducers: {
    addRecurring: {
      reducer: (state, action) => {
        state.items.push(action.payload);
      },
      prepare: (item) => ({
        payload: {
          id: nanoid(),
          ...item,
        },
      }),
    },

    updateRecurring: (state, action) => {
      const index = state.items.findIndex(
        (item) => String(item.id) === String(action.payload.id)
      );

      if (index !== -1) {
        state.items[index] = {
          ...state.items[index],
          ...action.payload,
        };
      }
    },

    deleteRecurring: (state, action) => {
      state.items = state.items.filter(
        (item) => String(item.id) !== String(action.payload)
      );
    },

    toggleRecurring: (state, action) => {
      const item = state.items.find(
        (item) => String(item.id) === String(action.payload)
      );

      if (item) {
        item.active = !item.active;
      }
    },
  },
});

export const {
  addRecurring,
  updateRecurring,
  deleteRecurring,
  toggleRecurring,
} = recurringSlice.actions;

export default recurringSlice.reducer;