const mongoose = require("mongoose");

const preparationItemSchema = new mongoose.Schema({
    skill: {
        type: String,
        required: true
    },

    topics: {
        type: [String],
        default: []
    },

    estimatedDays: {
        type: Number,
        default: 1
    },

    status: {
        type: String,
        enum: [
            "Not Started",
            "In Progress",
            "Completed"
        ],
        default: "Not Started"
    },

    progress: {
        type: Number,
        min: 0,
        max: 100,
        default: 0
    },

    resources: [
        {
            id: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Resource"
            },

            title: String,

            topic: String,

            skill: String,

            type: String,

            url: String,

            description: String
        }
    ]
});

const preparationSchema = new mongoose.Schema(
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

        matchedSkills: {
            type: [String],
            default: []
        },

        missingSkills: {
            type: [String],
            default: []
        },

        skillCoverage: {
            type: Number,
            min: 0,
            max: 100,
            default: 0
        },

        plan: {
            type: [preparationItemSchema],
            default: []
        },

        totalPreparationDays: {
            type: Number,
            default: 0
        },

        overallProgress: {
            type: Number,
            min: 0,
            max: 100,
            default: 0
        },

        readinessScore: {
            type: Number,
            min: 0,
            max: 100,
            default: 0
        },

        daysRemaining: {
            type: Number,
            default: null
        },

        timeRatio: {
            type: Number,
            default: null
        },

        urgency: {
            type: String,
            enum: [
                "Unknown",
                "Low",
                "Medium",
                "High",
                "Critical",
                "Expired"
            ],
            default: "Unknown"
        },

        feasibility: {
            type: String,
            enum: [
                "Unknown",
                "Ready",
                "Good",
                "Tight",
                "Not Feasible"
            ],
            default: "Unknown"
        },

        deadlineMessage: {
            type: String
        }
    },
    {
        timestamps: true
    }
);

preparationSchema.index(
    {
        user: 1,
        opportunity: 1
    },
    {
        unique: true
    }
);

module.exports =
    mongoose.model(
        "Preparation",
        preparationSchema
    );