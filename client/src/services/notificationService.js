import api from "./api";

/*
====================================================
GET NOTIFICATIONS
====================================================
*/

export async function getNotifications() {
    const response = await api.get(
        "/notifications"
    );

    return response.data;
}

/*
====================================================
MARK NOTIFICATION AS READ
====================================================
*/

export async function markNotificationAsRead(
    notificationId
) {
    const response = await api.patch(
        `/notifications/${notificationId}/read`
    );

    return response.data;
}