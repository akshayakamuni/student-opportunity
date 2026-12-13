const cron = require("node-cron");
const mongoose = require("mongoose");
const path = require("path");
const dotenv = require("dotenv");

dotenv.config({
    path: path.join(__dirname, "..", ".env")
});

const {
    generateDeadlineNotifications
} = require("./notificationService");

async function runNotificationJob() {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error(
                "MONGO_URI is missing from server/.env"
            );
        }

        if (mongoose.connection.readyState !== 1) {
            await mongoose.connect(
                process.env.MONGODB_URI
            );

            console.log(
                "MongoDB connected for notification job."
            );
        }

        const createdCount =
            await generateDeadlineNotifications();

        console.log(
            `Deadline notification job completed. Notifications created: ${createdCount}`
        );
    } catch (error) {
        console.error(
            "Notification job failed:",
            error.message
        );
    }
}

cron.schedule(
    "30 9 * * *",
    async () => {
        console.log(
            "\nRunning scheduled deadline notification job..."
        );

        await runNotificationJob();
    },
    {
        timezone: "Asia/Kolkata"
    }
);

console.log(
    "Notification scheduler is running."
);

runNotificationJob();