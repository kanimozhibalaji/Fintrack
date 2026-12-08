
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  User,
  Settings,
  LogOut,
  ChevronDown,
  CheckCheck,
  ExternalLink,
  Crown,
} from "lucide-react";

import {
  fetchNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from "../../features/Notification/NotificationSlice";

import "./Header.css";

function Header() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const profile = useSelector((state) => state.profile);
  const authUser = useSelector((state) => state.auth.user);

  // Shared notification data from Redux
  const notifications = useSelector(
    (state) => state.notifications.items || []
  );

  const [showMenu, setShowMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const name = authUser?.name || profile?.name || "User";
  const email = authUser?.email || profile?.email || "Personal Account";

  const unread = notifications.filter(
    (item) => !item.is_read
  ).length;

  // Load notifications when the header mounts
  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  const getInitials = (value) => {
    return value
      .trim()
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0].toUpperCase())
      .join("");
  };

  const handleNotificationClick = async (item) => {
    if (!item.is_read) {
      dispatch(markNotificationRead(item.id));
    }
  };

  const handleMarkAllRead = () => {
    if (unread > 0) {
      dispatch(markAllNotificationsRead());
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("fintrack_token");
    localStorage.removeItem("persist:fintrack");
    window.location.replace("/login");
  };

  const handleProfileNavigation = (path) => {
    setShowMenu(false);
    setShowNotifications(false);
    navigate(path);
  };

  return (
    <header className="header">
      {/* Header welcome section */}
      <div className="header-left">
        <h2>Welcome back 👋</h2>
        <p>Here's what's happening with your finances today.</p>
      </div>

      <div className="header-right">

        {/* Notification section */}
        <div className="header-profile-wrapper">
          <button
            type="button"
            className="notification-button"
            onClick={() => {
              setShowNotifications((value) => !value);
              setShowMenu(false);
            }}
            aria-label={`Notifications, ${unread} unread`}
            aria-expanded={showNotifications}
          >
            <Bell size={21} strokeWidth={1.8} />

            {unread > 0 && (
              <span className="notification-count">
                {unread > 99 ? "99+" : unread}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="header-dropdown notification-dropdown">

              <div className="notification-heading">
                <div>
                  <strong>Notifications</strong>
                  <span>
                    {unread > 0
                      ? `${unread} unread`
                      : "You're all caught up"}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  disabled={unread === 0}
                  title="Mark all as read"
                >
                  <CheckCheck size={17} />
                  <span>Mark all read</span>
                </button>
              </div>

              <div className="notification-list">
                {notifications.length === 0 ? (
                  <div className="notification-empty">
                    <Bell size={25} />
                    <strong>No notifications yet</strong>
                    <p>You're all caught up!</p>
                  </div>
                ) : (
                  notifications.slice(0, 5).map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      className={`notification-item ${
                        item.is_read ? "read" : "unread"
                      }`}
                      onClick={() => handleNotificationClick(item)}
                    >
                      <div className="notification-item-content">
                        <div className="notification-item-title">
                          <strong>{item.title}</strong>

                          {!item.is_read && (
                            <span className="notification-unread-dot" />
                          )}
                        </div>

                        <span className="notification-message">
                          {item.message}
                        </span>

                        <small>
                          {item.created_at
                            ? new Date(item.created_at).toLocaleString()
                            : ""}
                        </small>
                      </div>
                    </button>
                  ))
                )}
              </div>

              <button
                type="button"
                className="view-all-notifications"
                onClick={() =>
                  handleProfileNavigation("/notifications")
                }
              >
                View all notifications
                <ExternalLink size={15} />
              </button>
            </div>
          )}
        </div>

        {/* Profile section */}
        <div className="header-profile-wrapper">
          <button
            type="button"
            className="header-profile"
            onClick={() => {
              setShowMenu((value) => !value);
              setShowNotifications(false);
            }}
            aria-expanded={showMenu}
            aria-label="Open profile menu"
          >
            <div className="header-profile-avatar">
              {profile?.profileImage ? (
                <img src={profile.profileImage} alt="Profile" />
              ) : (
                getInitials(name)
              )}
            </div>

            <div className="profile-info">
              <strong>{name}</strong>
              <span>{email}</span>
            </div>

            <ChevronDown
              size={17}
              className={`profile-arrow ${showMenu ? "open" : ""}`}
            />
          </button>

          {showMenu && (
            <div className="header-dropdown profile-dropdown">
              <button
                type="button"
                onClick={() => handleProfileNavigation("/profile")}
              >
                <User size={17} />
                <span>My Profile</span>
              </button>

              <button
                type="button"
                onClick={() => handleProfileNavigation("/settings")}
              >
                <Settings size={17} />
                <span>Settings</span>
              </button>

              <button
                type="button"
                onClick={() => handleProfileNavigation("/upgrade")}
              >
                <Crown size={17} />
                <span>Upgrade Plan</span>
              </button>

              <div className="dropdown-divider" />

              <button
                type="button"
                className="logout-button"
                onClick={handleLogout}
              >
                <LogOut size={17} />
                <span>Log out</span>
              </button>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}

export default Header;
