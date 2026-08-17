const mongoose = require("mongoose");

const preparationSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    opportunity: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Opportunity",
        required: true
    },

    topics: {
        type: [String]
    },

    completedTopics: {
        type: [String]
    },

    completionPercentage: {
        type: Number,
        default: 0
    },

    readinessScore: {
        type: Number,
        default: 0
    },

    startDate: {
        type: Date
    },

    targetDate: {
        type: Date
    }
}, { timestamps: true });

module.exports = mongoose.model("Preparation", preparationSchema);