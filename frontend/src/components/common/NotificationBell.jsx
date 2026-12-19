import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Bell,
  CheckCheck,
  Trash2,
  Loader2,
  BellRing,
  X,
} from "lucide-react";

import toast from "react-hot-toast";

import {
  getNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} from "../../services/notificationsService.js";

const formatDate = (date) => {
  if (!date) return "";

  const notificationDate = new Date(date);

  if (Number.isNaN(notificationDate.getTime())) return "";

  return notificationDate.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const NotificationBell = () => {
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [loading, setLoading] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  // Fetch notifications and unread count
  const fetchNotifications = useCallback(async (showLoader = false) => {
    if (showLoader) setLoading(true);

    try {
      const [notificationResponse, countResponse] = await Promise.all([
        getNotifications(),
        getUnreadNotificationCount(),
      ]);

      setNotifications(notificationResponse.notifications || []);
      setUnreadCount(countResponse.count || 0);
    } catch (error) {
      console.error("Notification fetch error:", error);

      if (showLoader) {
        toast.error("Could not load notifications");
      }
    } finally {
      if (showLoader) setLoading(false);
    }
  }, []);

  // Initial fetch and automatic refresh
  useEffect(() => {
    fetchNotifications(true);

    const interval = setInterval(() => {
      fetchNotifications();
    }, 30000);

    return () => clearInterval(interval);
  }, [fetchNotifications]);

  // Mark individual notification as read
  const handleMarkAsRead = async (notificationId) => {
    if (updatingId) return;

    setUpdatingId(notificationId);

    try {
      await markNotificationAsRead(notificationId);

      setNotifications((prev) =>
        prev.map((notification) =>
          notification._id === notificationId
            ? { ...notification, isRead: true }
            : notification
        )
      );

      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error("Mark as read error:", error);
      toast.error("Could not update notification");
    } finally {
      setUpdatingId(null);
    }
  };

  // Mark all notifications as read
  const handleMarkAllAsRead = async () => {
    if (markingAll || unreadCount === 0) return;

    setMarkingAll(true);

    try {
      await markAllNotificationsAsRead();

      setNotifications((prev) =>
        prev.map((notification) => ({
          ...notification,
          isRead: true,
        }))
      );

      setUnreadCount(0);

      toast.success("All notifications marked as read");
    } catch (error) {
      console.error("Mark all as read error:", error);
      toast.error("Could not update notifications");
    } finally {
      setMarkingAll(false);
    }
  };

  // Delete notification
  const handleDelete = async (event, notificationId) => {
    event.stopPropagation();

    if (updatingId) return;

    setUpdatingId(notificationId);

    try {
      await deleteNotification(notificationId);

      const deletedNotification = notifications.find(
        (notification) => notification._id === notificationId
      );

      setNotifications((prev) =>
        prev.filter(
          (notification) => notification._id !== notificationId
        )
      );

      if (deletedNotification && !deletedNotification.isRead) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }

      toast.success("Notification deleted");
    } catch (error) {
      console.error("Delete notification error:", error);
      toast.error("Could not delete notification");
    } finally {
      setUpdatingId(null);
    }
  };

  // Open notification and navigate to its associated page
  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      await handleMarkAsRead(notification._id);
    }

    setIsOpen(false);

    if (notification.link) {
      navigate(notification.link);
    }
  };

  return (
    <div className="relative">
      {/* Notification button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-expanded={isOpen}
        className="relative rounded-full p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
      >
        <Bell size={22} />

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-yellow-400 px-1 text-[10px] font-bold text-slate-950">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {isOpen && (
        <>
          {/* Mobile backdrop */}
          <div
            className="fixed inset-0 z-40 bg-black/30 sm:hidden"
            onClick={() => setIsOpen(false)}
          />

          <div className="absolute right-0 z-50 mt-3 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-800 bg-[#111A2E] shadow-2xl sm:w-96">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-4">
              <div>
                <h3 className="font-semibold text-white">
                  Notifications
                </h3>

                <p className="mt-0.5 text-xs text-slate-400">
                  {unreadCount} unread notifications
                </p>
              </div>

              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllAsRead}
                    disabled={markingAll}
                    title="Mark all as read"
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-yellow-400 disabled:opacity-50"
                  >
                    {markingAll ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <CheckCheck size={18} />
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close notifications"
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Notification list */}
            <div className="max-h-105 overflow-y-auto">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <Loader2
                    size={28}
                    className="animate-spin text-yellow-400"
                  />

                  <p className="mt-3 text-sm text-slate-400">
                    Loading notifications...
                  </p>
                </div>
              ) : notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-800">
                    <BellRing size={25} className="text-slate-500" />
                  </div>

                  <h4 className="mt-4 font-semibold text-white">
                    No notifications yet
                  </h4>

                  <p className="mt-1 text-sm text-slate-500">
                    We'll notify you when something important happens.
                  </p>
                </div>
              ) : (
                notifications.map((notification) => (
                  <div
                    key={notification._id}
                    onClick={() =>
                      handleNotificationClick(notification)
                    }
                    className={`group relative cursor-pointer border-b border-slate-800/70 px-4 py-4 transition hover:bg-slate-800/60 ${
                      !notification.isRead ? "bg-yellow-400/4" : ""
                    }`}
                  >
                    <div className="flex gap-3">
                      {/* Unread indicator */}
                      <div className="pt-1.5">
                        <span
                          className={`block h-2.5 w-2.5 rounded-full ${
                            notification.isRead
                              ? "bg-slate-700"
                              : "bg-yellow-400"
                          }`}
                        />
                      </div>

                      {/* Content */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-sm font-semibold text-white">
                            {notification.title}
                          </h4>

                          <button
                            type="button"
                            onClick={(event) =>
                              handleDelete(event, notification._id)
                            }
                            disabled={updatingId === notification._id}
                            aria-label="Delete notification"
                            className="shrink-0 rounded-lg p-1 text-slate-500 opacity-100 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50 sm:opacity-0 sm:group-hover:opacity-100"
                          >
                            {updatingId === notification._id ? (
                              <Loader2
                                size={15}
                                className="animate-spin"
                              />
                            ) : (
                              <Trash2 size={15} />
                            )}
                          </button>
                        </div>

                        <p className="mt-1 text-sm leading-relaxed text-slate-400">
                          {notification.message}
                        </p>

                        <div className="mt-2 flex items-center justify-between gap-2">
                          <span className="text-[11px] text-slate-500">
                            {formatDate(notification.createdAt)}
                          </span>

                          {notification.type && (
                            <span className="rounded-md bg-slate-800 px-2 py-1 text-[10px] font-medium text-yellow-400">
                              {notification.type.replaceAll("_", " ")}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {notifications.length > 0 && (
              <div className="border-t border-slate-800 px-4 py-3">
                <p className="text-center text-xs text-slate-500">
                  Showing your latest {notifications.length} notifications
                </p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationBell;