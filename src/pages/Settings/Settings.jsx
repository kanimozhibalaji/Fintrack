
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import {
  Palette,
  Bell,
  CalendarDays,
  IndianRupee,
  ShieldCheck,
  UserRound,
  ChevronRight,
  Moon,
  Sun,
  Check,
} from "lucide-react";

import {
  updateSetting,
  updateSettings,
} from "../../features/Settings/SettingSlice";

import "./Settings.css";

function Settings() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const settings = useSelector((state) => state.settings);

  const isDarkMode = settings.theme === "dark";

  // Theme
  const handleThemeChange = (value) => {
    dispatch(updateSetting({ key: "theme", value }));
  };

  // Currency and currency symbol
  const handleCurrencyChange = (value) => {
    const symbols = {
      INR: "₹",
      USD: "$",
      EUR: "€",
      GBP: "£",
    };

    dispatch(
      updateSettings({
        currency: value,
        currencySymbol: symbols[value],
      })
    );
  };

  // Date format
  const handleDateFormatChange = (value) => {
    dispatch(updateSetting({ key: "dateFormat", value }));
  };

  // Notification preference
  const handleNotificationChange = (value) => {
    dispatch(updateSetting({ key: "notifications", value }));
  };

  return (
    <div className="settings-page">

      {/* Page heading */}
      <div className="settings-page-header">
        <h1>Settings</h1>
        <p>Customize your FinTrack experience and preferences.</p>
      </div>

      {/* Appearance */}
      <section className="settings-section">
        <div className="settings-section-heading">
          <div className="settings-section-icon">
            <Palette size={21} />
          </div>

          <div>
            <h2>Appearance</h2>
            <p>Customize how FinTrack looks on your device.</p>
          </div>
        </div>

        <div className="settings-option">
          <div className="settings-option-info">
            <div className="settings-option-title">
              {isDarkMode ? (
                <Moon size={18} />
              ) : (
                <Sun size={18} />
              )}
              <strong>Theme</strong>
            </div>

            <span>Choose your preferred application theme.</span>
          </div>

          <div className="settings-theme-options">
            <button
              type="button"
              className={`settings-theme-button ${
                settings.theme === "light" ? "active" : ""
              }`}
              onClick={() => handleThemeChange("light")}
            >
              <Sun size={16} />
              Light
              {settings.theme === "light" && <Check size={15} />}
            </button>

            <button
              type="button"
              className={`settings-theme-button ${
                settings.theme === "dark" ? "active" : ""
              }`}
              onClick={() => handleThemeChange("dark")}
            >
              <Moon size={16} />
              Dark
              {settings.theme === "dark" && <Check size={15} />}
            </button>
          </div>
        </div>
      </section>

      {/* Currency */}
      <section className="settings-section">
        <div className="settings-section-heading">
          <div className="settings-section-icon">
            <IndianRupee size={21} />
          </div>

          <div>
            <h2>Currency</h2>
            <p>Choose the currency used throughout your account.</p>
          </div>
        </div>

        <div className="settings-option">
          <div className="settings-option-info">
            <strong>Default Currency</strong>
            <span>
              Used for displaying your transactions and budgets.
            </span>
          </div>

          <select
            className="settings-select"
            value={settings.currency || "INR"}
            onChange={(e) => handleCurrencyChange(e.target.value)}
          >
            <option value="INR">INR - Indian Rupee (₹)</option>
            <option value="USD">USD - US Dollar ($)</option>
            <option value="EUR">EUR - Euro (€)</option>
            <option value="GBP">GBP - British Pound (£)</option>
          </select>
        </div>
      </section>

      {/* Notifications */}
      <section className="settings-section">
        <div className="settings-section-heading">
          <div className="settings-section-icon">
            <Bell size={21} />
          </div>

          <div>
            <h2>Notifications</h2>
            <p>Manage your notification preferences.</p>
          </div>
        </div>

        <div className="settings-option">
          <div className="settings-option-info">
            <strong>Enable Notifications</strong>
            <span>
              Allow FinTrack to display financial activity notifications.
            </span>
          </div>

          <label className="settings-toggle">
            <input
              type="checkbox"
              checked={settings.notifications ?? true}
              onChange={(e) =>
                handleNotificationChange(e.target.checked)
              }
            />
            <span className="settings-toggle-slider" />
          </label>
        </div>
      </section>

      {/* Date and Time */}
      <section className="settings-section">
        <div className="settings-section-heading">
          <div className="settings-section-icon">
            <CalendarDays size={21} />
          </div>

          <div>
            <h2>Date & Time</h2>
            <p>Customize how dates appear throughout FinTrack.</p>
          </div>
        </div>

        <div className="settings-option">
          <div className="settings-option-info">
            <strong>Date Format</strong>
            <span>Choose your preferred date display format.</span>
          </div>

          <select
            className="settings-select"
            value={settings.dateFormat || "DD/MM/YYYY"}
            onChange={(e) =>
              handleDateFormatChange(e.target.value)
            }
          >
            <option value="DD/MM/YYYY">DD/MM/YYYY</option>
            <option value="MM/DD/YYYY">MM/DD/YYYY</option>
            <option value="YYYY-MM-DD">YYYY-MM-DD</option>
          </select>
        </div>
      </section>

      {/* Security */}
      <section className="settings-section">
        <div className="settings-section-heading">
          <div className="settings-section-icon security-icon">
            <ShieldCheck size={21} />
          </div>

          <div>
            <h2>Security & Account Protection</h2>
            <p>Manage your account security and password settings.</p>
          </div>
        </div>

        <div className="settings-option security-option">
          <div className="settings-option-info">
            <div className="settings-option-title">
              <UserRound size={18} />
              <strong>Password & Login</strong>
            </div>

            <span>
              Update your password and manage your account credentials
              from your profile.
            </span>
          </div>

          <button
            type="button"
            className="settings-profile-button"
            onClick={() => navigate("/profile")}
          >
            Go to Profile
            <ChevronRight size={17} />
          </button>
        </div>
      </section>

    </div>
  );
}

export default Settings;
