const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        opportunity: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Opportunity"
        },

        type: {
            type: String,
            enum: [
                "Deadline",
                "Opportunity",
                "Application",
                "Preparation",
                "MockTest",
                "System"
            ],
            required: true
        },

        title: {
            type: String,
            required: true
        },

        message: {
            type: String,
            required: true
        },

        read: {
            type: Boolean,
            default: false
        },

        scheduledFor: {
            type: Date
        }
    },
    {
        timestamps: true
    }
);

notificationSchema.index({
    user: 1,
    createdAt: -1
});

module.exports =
    mongoose.model(
        "Notification",
        notificationSchema
    );