const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
    {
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
            enum: [
                "Saved",
                "Applied",
                "OA",
                "Interview",
                "Selected",
                "Rejected"
            ],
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
    },
    {
        timestamps: true
    }
);

/*
 * A student can save or apply to a particular opportunity only once.
 * This compound unique index also protects against simultaneous requests,
 * which an application-level findOne() check cannot prevent on its own.
 */
applicationSchema.index(
    {
        user: 1,
        opportunity: 1
    },
    {
        unique: true,
        name: "unique_user_opportunity_application"
    }
);

module.exports =
    mongoose.model("Application", applicationSchema);