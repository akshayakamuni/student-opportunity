const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema({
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

    status: {
        type: String,
        default: "Saved"
    },

    appliedAt: {
        type: Date
    },

    oaDate: {
        type: Date
    },

    interviewDate: {
        type: Date
    }
}, { timestamps: true });

module.exports = mongoose.model("Application", applicationSchema);