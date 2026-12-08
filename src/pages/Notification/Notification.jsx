
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Bell,
  CheckCheck,
  Check,
  Circle,
  Inbox,
  RefreshCw,
} from "lucide-react";

import {
  fetchNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from "../../features/Notification/NotificationSlice";

import "./Notification.css";

function Notification() {
  const dispatch = useDispatch();

  const { items = [], loading, error } = useSelector(
    (state) => state.notifications
  );

  const unreadCount = items.filter(
    (item) => !item.is_read
  ).length;

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  const handleMarkRead = (notification) => {
    if (!notification.is_read) {
      dispatch(markNotificationRead(notification.id));
    }
  };

  const handleMarkAllRead = () => {
    if (unreadCount > 0) {
      dispatch(markAllNotificationsRead());
    }
  };

  const handleRefresh = () => {
    dispatch(fetchNotifications());
  };

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="notifications-page">

      {/* Page heading */}
      <div className="notifications-page-header">
        <div>
          <h1>Notifications</h1>
          <p>Stay updated with your financial activities.</p>
        </div>

        <div className="notification-header-actions">
          <button
            type="button"
            className="notification-refresh-button"
            onClick={handleRefresh}
            disabled={loading}
            title="Refresh notifications"
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            type="button"
            className="mark-all-button"
            onClick={handleMarkAllRead}
            disabled={unreadCount === 0 || loading}
          >
            <CheckCheck size={17} />
            Mark all as read
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="notification-summary">

        <div className="notification-summary-card">
          <div className="notification-summary-icon total">
            <Bell size={21} />
          </div>
          <div>
            <span>Total notifications</span>
            <h2>{items.length}</h2>
          </div>
        </div>

        <div className="notification-summary-card">
          <div className="notification-summary-icon unread">
            <Circle size={21} />
          </div>
          <div>
            <span>Unread notifications</span>
            <h2>{unreadCount}</h2>
          </div>
        </div>

        <div className="notification-summary-card">
          <div className="notification-summary-icon read">
            <Check size={21} />
          </div>
          <div>
            <span>Read notifications</span>
            <h2>{items.length - unreadCount}</h2>
          </div>
        </div>

      </div>

      {/* Notification list */}
      <div className="notifications-container">

        <div className="notifications-list-heading">
          <div>
            <h2>All notifications</h2>
            <p>Your recent account activity and updates</p>
          </div>

          <span className="notification-total-count">
            {items.length} notifications
          </span>
        </div>

        {loading && items.length === 0 ? (
          <div className="notification-state">
            <RefreshCw size={25} />
            <p>Loading notifications...</p>
          </div>
        ) : error ? (
          <div className="notification-state error">
            <p>{error}</p>
            <button type="button" onClick={handleRefresh}>
              Try again
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="notification-state">
            <Inbox size={38} />
            <h3>No notifications yet</h3>
            <p>
              When there are updates about your finances,
              they will appear here.
            </p>
          </div>
        ) : (
          <div className="notifications-list">

            {items.map((notification) => (
              <div
                key={notification.id}
                className={`notification-card ${
                  notification.is_read ? "read" : "unread"
                }`}
              >
                <div className="notification-card-icon">
                  <Bell size={19} />
                </div>

                <div className="notification-card-content">
                  <div className="notification-card-title">
                    <h3>{notification.title}</h3>

                    {!notification.is_read && (
                      <span className="unread-label">
                        Unread
                      </span>
                    )}
                  </div>

                  <p>{notification.message}</p>

                  <span className="notification-date">
                    {formatDate(notification.created_at)}
                  </span>
                </div>

                {!notification.is_read && (
                  <button
                    type="button"
                    className="mark-read-button"
                    onClick={() => handleMarkRead(notification)}
                    title="Mark as read"
                  >
                    <Check size={17} />
                    <span>Mark as read</span>
                  </button>
                )}
              </div>
            ))}

          </div>
        )}

      </div>
    </div>
  );
}

export default Notification;
