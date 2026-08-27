const Notification =
    require("../models/Notification");

const Opportunity =
    require("../models/Opportunity");

const Application =
    require("../models/Application");

const User =
    require("../models/User");

const {
    sendNotificationEmail
} = require("./emailService");


/*
====================================================
CREATE NOTIFICATION
====================================================
*/

async function createNotification({
    userId,
    opportunityId = null,
    type,
    title,
    message,
    scheduledFor = null
}) {
    /*
    Prevent duplicate notifications.
    */

    const existing =
        await Notification.findOne({
            user: userId,
            opportunity: opportunityId,
            title,
            message
        });

    if (existing) {
        return existing;
    }

    const notification =
        await Notification.create({
            user: userId,
            opportunity: opportunityId,
            type,
            title,
            message,
            scheduledFor
        });

    /*
    Send email after creating the
    in-app notification.
    */

    try {
        const user =
            await User.findById(
                userId
            );

        if (user?.email && user.emailVerified) {
            await sendNotificationEmail({
                to: user.email,
                subject: title,
                message
            });
        }
    } catch (error) {
        /*
        Email failure should not prevent
        the in-app notification from existing.
        */

        console.error(
            "Notification email failed:",
            error.message
        );
    }

    return notification;
}


/*
====================================================
GENERATE DEADLINE NOTIFICATIONS
====================================================
*/

async function generateDeadlineNotifications() {
    const now = new Date();

    const opportunities =
        await Opportunity.find({
            status: "Active",
            deadline: {
                $gte: now
            }
        });

    let createdCount = 0;

    for (
        const opportunity
        of opportunities
    ) {
        const millisecondsRemaining =
            opportunity.deadline.getTime() -
            now.getTime();

        const daysRemaining =
            Math.ceil(
                millisecondsRemaining /
                (1000 * 60 * 60 * 24)
            );

        const reminderDays = [
            7,
            3,
            1
        ];

        if (
            !reminderDays.includes(
                daysRemaining
            )
        ) {
            continue;
        }

        /*
        Students who have saved or progressed
        with this opportunity.
        */

        const applications =
            await Application.find({
                opportunity:
                    opportunity._id,

                status: {
                    $in: [
                        "Saved",
                        "Applied",
                        "OA",
                        "Interview"
                    ]
                }
            });

        for (
            const application
            of applications
        ) {
            const notification =
                await createNotification({
                    userId:
                        application.user,

                    opportunityId:
                        opportunity._id,

                    type:
                        "Deadline",

                    title:
                        "Opportunity deadline approaching",

                    message:
                        `${opportunity.title} deadline is in ${daysRemaining} day${
                            daysRemaining === 1
                                ? ""
                                : "s"
                        }.`
                });

            /*
            If a new notification was created,
            count it.
            */

            if (
                notification &&
                notification.createdAt
            ) {
                createdCount++;
            }
        }
    }

    return createdCount;
}

async function notifyVerifiedUsersOfOpportunity(opportunity) {
    const users = await User.find({
        emailVerified: true,
        role: "student"
    }).select("_id");

    let createdCount = 0;

    for (const user of users) {
        const notification = await createNotification({
            userId: user._id,
            opportunityId: opportunity._id,
            type: "Opportunity",
            title: "New opportunity available",
            message: `${opportunity.title} from ${opportunity.organization} is now available.`
        });

        if (notification) {
            createdCount++;
        }
    }

    return createdCount;
}


/*
====================================================
GET USER NOTIFICATIONS
====================================================
*/

async function getUserNotifications(
    userId
) {
    return Notification.find({
        user: userId
    })
        .populate("opportunity")
        .sort({
            createdAt: -1
        });
}


/*
====================================================
MARK NOTIFICATION AS READ
====================================================
*/

async function markNotificationAsRead(
    userId,
    notificationId
) {
    return Notification.findOneAndUpdate(
        {
            _id: notificationId,
            user: userId
        },
        {
            read: true
        },
        {
            new: true
        }
    );
}


module.exports = {
    createNotification,
    notifyVerifiedUsersOfOpportunity,
    generateDeadlineNotifications,
    getUserNotifications,
    markNotificationAsRead
};