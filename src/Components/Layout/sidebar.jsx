import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  ChartNoAxesCombined,
  Repeat,
  Settings,
  Bot,
} from "lucide-react";
import "./sidebar.css";

function Sidebar() {
  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/" },
    { icon: ArrowLeftRight, label: "Transactions", path: "/transactions" },
    { icon: Wallet, label: "Budgets", path: "/budgets" },
    { icon: ChartNoAxesCombined, label: "Analytics", path: "/analytics" },
    { icon: Repeat, label: "Recurring", path: "/recurring" },
    { icon: Bot, label: "FinTrack AI", path: "/ai-assistant" },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">F</div>
        <h2>FinTrack</h2>
      </div>

      <p className="sidebar-label">MENU</p>

      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.label}
              to={item.path}
              className={({ isActive }) =>
                `sidebar-item ${isActive ? "active" : ""}`
              }
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
       <NavLink
              key={"Settings"}
              to={"/settings" }
              className={({ isActive }) =>
                `sidebar-item ${isActive ? "active" : ""}`
              }
            >
              <Settings size={20} />
              <span>Settings</span>
            </NavLink>

        <div className="sidebar-upgrade">
          <div className="upgrade-icon">✦</div>
          <strong>Manage your money better</strong>
          <p>Keep track of your financial goals.</p>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;