import { Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./pages/Dashboard/Dashboard";
import Transactions from "./pages/Transactions/Transactions";
import Budgets from "./pages/Budgets/Budgets";
import Analytics from "./pages/Analatics/Analytics";
import Recurring from "./pages/Recurring/Recurring";
import MainLayout from "./Components/Layout/MainLayout";
import Profile from "./pages/Profile/Profile";
import Settings from "./pages/Settings/Settings";
import ThemeManager from "./Components/ThemeManager";
import Upgrade from "./pages/Upgrade/Upgrade";
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import Notifications from "./pages/Notification/Notification";
import Chatbot from "./pages/Chatbot/Chatbot";
import ProtectedRoute from "./Components/ProtectedRoutes";


function App() {
  return (
    <>
      <ThemeManager />

      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected application routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<MainLayout />}>
          <Route path="notifications" element={<Notifications />} />
            <Route path="ai-assistant" element={<Chatbot />} />
            <Route index element={<Dashboard />} />
            <Route path="transactions" element={<Transactions />} />
            <Route path="budgets" element={<Budgets />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="recurring" element={<Recurring />} />
            <Route path="profile" element={<Profile />} />
            <Route path="upgrade" element={<Upgrade />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Route>

        {/* Unknown routes */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  );
}


export default App;
