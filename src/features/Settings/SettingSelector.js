export const selectSettings = (state) => state.settings;

export const selectTheme = (state) => state.settings.theme;

export const selectCurrency = (state) => state.settings.currency;

export const selectCurrencySymbol = (state) =>
  state.settings.currencySymbol;

export const selectNotifications = (state) =>
  state.settings.notifications;

export const selectDateFormat = (state) =>
  state.settings.dateFormat;