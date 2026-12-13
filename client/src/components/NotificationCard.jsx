import { Link } from "react-router-dom";

function NotificationCard({
    notification,
    onRead
}) {
    function formatDate(date) {
        if (!date) {
            return "";
        }

        const parsedDate =
            new Date(date);

        if (
            Number.isNaN(
                parsedDate.getTime()
            )
        ) {
            return "";
        }

        return parsedDate.toLocaleString();
    }

    return (
        <article
            className={
                notification.read
                    ? "notification-card"
                    : "notification-card unread"
            }
        >
            <div className="notification-content">

                <div className="notification-header">
                    <span className="notification-type">
                        {notification.type}
                    </span>

                    {!notification.read && (
                        <span className="unread-indicator">
                            New
                        </span>
                    )}
                </div>

                <h3>
                    {notification.title}
                </h3>

                <p>
                    {notification.message}
                </p>

                <small>
                    {formatDate(
                        notification.createdAt
                    )}
                </small>

                {notification.opportunity && (
                    <Link
                        to={`/opportunities/${notification.opportunity._id}`}
                        className="notification-opportunity-link"
                    >
                        View Opportunity
                    </Link>
                )}

            </div>

            {!notification.read && (
                <button
                    type="button"
                    onClick={() =>
                        onRead(
                            notification._id
                        )
                    }
                >
                    Mark as read
                </button>
            )}
        </article>
    );
}

export default NotificationCard;