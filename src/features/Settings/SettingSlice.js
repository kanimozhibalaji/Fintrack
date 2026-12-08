import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  theme: "light",
  currency: "INR",
  currencySymbol: "₹",
  notifications: true,
  dateFormat: "DD/MM/YYYY",
};

const settingsSlice = createSlice({
  name: "settings",
  initialState,
  reducers: {
    updateSetting: (state, action) => {
      const { key, value } = action.payload;

      if (key in state) {
        state[key] = value;
      }
    },

    updateSettings: (state, action) => {
      return {
        ...state,
        ...action.payload,
      };
    },

    resetSettings: () => initialState,
  },
});

export const {
  updateSetting,
  updateSettings,
  resetSettings,
} = settingsSlice.actions;

export default settingsSlice.reducer;