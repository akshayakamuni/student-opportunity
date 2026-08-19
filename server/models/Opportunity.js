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

        resources: {
            type: [String]
        },

        source: {
            type: String
        },

        status: {
            type: String,
            enum: ["Active", "Expired", "Closed"],
            default: "Active"
        }
    },
    {
        timestamps: true
    }
);

module.exports =
    mongoose.model("Opportunity", opportunitySchema);