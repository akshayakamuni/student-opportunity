const express = require("express");

const authMiddleware =
    require("../middleware/authMiddleware");

const {
    getUserNotifications,
    markNotificationAsRead
} = require("../services/notificationService");

const router = express.Router();

/*
====================================================
GET USER NOTIFICATIONS

GET /api/notifications
====================================================
*/

router.get(
    "/",
    authMiddleware,
    async (req, res) => {
        try {
            const notifications =
                await getUserNotifications(
                    req.userId
                );

            const unreadCount =
                notifications.filter(
                    notification =>
                        !notification.read
                ).length;

            res.status(200).json({
                unreadCount,
                notifications
            });
        } catch (error) {
            res.status(500).json({
                message:
                    "Failed to fetch notifications",
                error: error.message
            });
        }
    }
);

/*
====================================================
MARK NOTIFICATION AS READ

PATCH /api/notifications/:id/read
====================================================
*/

router.patch(
    "/:id/read",
    authMiddleware,
    async (req, res) => {
        try {
            const notification =
                await markNotificationAsRead(
                    req.userId,
                    req.params.id
                );

            if (!notification) {
                return res.status(404).json({
                    message:
                        "Notification not found"
                });
            }

            res.status(200).json({
                message:
                    "Notification marked as read",
                notification
            });
        } catch (error) {
            res.status(500).json({
                message:
                    "Failed to update notification",
                error: error.message
            });
        }
    }
);

module.exports = router;