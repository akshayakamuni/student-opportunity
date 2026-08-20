const mongoose = require("mongoose");

const opportunitySchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true
        },

        organization: {
            type: String,
            required: true
        },

        type: {
            type: String,
            required: true,
            enum: [
                "Hackathon",
                "Internship",
                "Coding Contest",
                "Research",
                "Scholarship"
            ]
        },

        description: {
            type: String
        },

        requiredSkills: {
            type: [String]
        },

        eligibility: {
            type: String
        },

        deadline: {
            type: Date
        },

        applicationLink: {
            type: String
        },

        location: {
            type: String
        },

        teamSize: {
            type: String
        },

        participationMode: {
            type: String
        },

        resources: {
            type: [String]
        },

        resourceIds: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Resource"
            }
        ],

        source: {
            type: String,
            required: true
        },

        sourceUrl: {
            type: String,
            required: true
        },

        status: {
            type: String,
            enum: [
                "Active",
                "Expired",
                "Closed"
            ],
            default: "Active"
        },

        lastCollectedAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

opportunitySchema.index(
    {
        source: 1,
        sourceUrl: 1
    },
    {
        unique: true
    }
);

module.exports =
    mongoose.model(
        "Opportunity",
        opportunitySchema
    );