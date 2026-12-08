import { configureStore, combineReducers } from "@reduxjs/toolkit";
import {
  persistReducer,
  persistStore,
} from "redux-persist";
import notificationReducer from "../features/Notification/NotificationSlice";
import transactionsReducer from "../features/Transaction/TransactionSlice";
import budgetsReducer from "../features/Budgets/BudgetsSlice";
import recurringReducer from "../features/Recurring/RecurringSlice";
import categoriesReducer from "../features/Categories/CategoriesSlice";
import profileReducer from "../features/Profile/ProfileSlice";
import settingReducer from "../features/Settings/SettingSlice";
import subscriptionReducer from "../features/Subscription/SubscriptionSlice";
import authReducer from "../features/Auth/AuthSlice";
// Browser storage adapter
const storage = {
  getItem: (key) => Promise.resolve(window.localStorage.getItem(key)),
  setItem: (key, value) => Promise.resolve(window.localStorage.setItem(key, value)),
  removeItem: (key) => Promise.resolve(window.localStorage.removeItem(key)),
};

// Combine feature reducers
const rootReducer = combineReducers({
    auth: authReducer,
  transactions: transactionsReducer,
  budgets: budgetsReducer,
  recurring: recurringReducer,
  categories: categoriesReducer,
  profile:profileReducer,
  subscription: subscriptionReducer,
  settings: settingReducer,
  notifications: notificationReducer,
});

// Persistence configuration
const persistConfig = {
  key: "fintrack",
  storage,
  whitelist: ["transactions", "budgets", "recurring", "categories","profile","settings","subscription","notifications"],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

// Configure Redux Store
export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          "persist/PERSIST",
          "persist/REHYDRATE",
          "persist/REGISTER",
          "persist/FLUSH",
          "persist/PAUSE",
          "persist/PURGE",
        ],
      },
    }),
});

export const persistor = persistStore(store);