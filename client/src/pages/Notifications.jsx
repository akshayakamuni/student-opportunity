import {
    useEffect,
    useState
} from "react";

import {
    getNotifications,
    markNotificationAsRead
} from "../services/notificationService";

import NotificationCard
    from "../components/NotificationCard";

function Notifications() {
    const [
        notifications,
        setNotifications
    ] = useState([]);

    const [
        unreadCount,
        setUnreadCount
    ] = useState(0);

    const [
        loading,
        setLoading
    ] = useState(true);

    const [
        error,
        setError
    ] = useState("");

    useEffect(() => {
        let cancelled = false;

        async function fetchNotifications() {
            try {
                const data =
                    await getNotifications();

                if (cancelled) {
                    return;
                }

                setNotifications(
                    data.notifications || []
                );

                setUnreadCount(
                    data.unreadCount || 0
                );
            } catch (error) {
                if (cancelled) {
                    return;
                }

                console.error(
                    "Failed to load notifications:",
                    error
                );

                setError(
                    error.response?.data?.message ||
                    "Failed to load notifications."
                );
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        fetchNotifications();

        return () => {
            cancelled = true;
        };
    }, []);

    async function handleMarkAsRead(
        notificationId
    ) {
        try {
            await markNotificationAsRead(
                notificationId
            );

            setNotifications(
                current =>
                    current.map(
                        notification =>
                            notification._id ===
                            notificationId
                                ? {
                                    ...notification,
                                    read: true
                                }
                                : notification
                    )
            );

            setUnreadCount(
                current =>
                    Math.max(
                        current - 1,
                        0
                    )
            );
        } catch (error) {
            console.error(
                "Failed to mark notification as read:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Failed to update notification."
            );
        }
    }

    return (
        <div className="notifications-page">

            <div className="page-header">

                <span className="section-kicker">
                    UPDATES
                </span>

                <h1>
                    Notifications
                </h1>

                <p>
                    Stay updated on deadlines,
                    applications and preparation.
                </p>

            </div>

            <div className="notification-count">
                {unreadCount} unread
            </div>

            {loading && (
                <div className="loading-state">
                    Loading notifications...
                </div>
            )}

            {error && !loading && (
                <div className="error-message">
                    {error}
                </div>
            )}

            {!loading &&
                !error &&
                notifications.length === 0 && (
                    <div className="empty-state">
                        <h2>
                            You're all caught up
                        </h2>

                        <p>
                            No notifications right now.
                        </p>
                    </div>
                )}

            {!loading &&
                !error &&
                notifications.length > 0 && (
                    <div className="notification-list">

                        {notifications.map(
                            notification => (
                                <NotificationCard
                                    key={
                                        notification._id
                                    }
                                    notification={
                                        notification
                                    }
                                    onRead={
                                        handleMarkAsRead
                                    }
                                />
                            )
                        )}

                    </div>
                )}

        </div>
    );
}

export default Notifications;