const mongoose = require("mongoose");


const opportunitySchema =
    new mongoose.Schema(

        {

            /*
            ==========================================
            BASIC INFORMATION
            ==========================================
            */

            title: {
                type: String,
                required: true,
                trim: true
            },

            organization: {
                type: String,
                required: true,
                trim: true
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
                type: String,
                default: "",
                trim: true
            },


            /*
            ==========================================
            REQUIREMENTS
            ==========================================
            */

            requiredSkills: {
                type: [String],
                default: []
            },

            eligibility: {
                type: String,
                default: "",
                trim: true
            },


            /*
            ==========================================
            DEADLINE / APPLICATION
            ==========================================
            */

            deadline: {
                type: Date,
                default: null
            },

            applicationLink: {
                type: String,
                default: "",
                trim: true
            },


            /*
            ==========================================
            LOCATION / PARTICIPATION
            ==========================================
            */

            location: {
                type: String,
                default: "",
                trim: true
            },

            teamSize: {
                type: String,
                default: "",
                trim: true
            },

            participationMode: {
                type: String,
                default: "",
                trim: true
            },


            /*
            ==========================================
            PREPARATION RESOURCES
            ==========================================
            */

            resources: {
                type: [String],
                default: []
            },

            resourceIds: [
                {
                    type:
                        mongoose.Schema.Types.ObjectId,

                    ref:
                        "Resource"
                }
            ],


            /*
            ==========================================
            SOURCE
            ==========================================
            */

            source: {
                type: String,
                required: true,
                trim: true
            },

            sourceUrl: {
                type: String,
                required: true,
                trim: true
            },


            /*
            ==========================================
            STATUS
            ==========================================
            */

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


/*
====================================================
PREVENT DUPLICATE OPPORTUNITIES
====================================================
*/

opportunitySchema.index(

    {
        source: 1,
        sourceUrl: 1
    },

    {
        unique: true
    }

);


/*
====================================================
SEARCH INDEXES
====================================================
*/

opportunitySchema.index({
    type: 1,
    status: 1
});

opportunitySchema.index({
    deadline: 1
});

opportunitySchema.index({
    location: 1
});

opportunitySchema.index({
    requiredSkills: 1
});


module.exports =
    mongoose.model(
        "Opportunity",
        opportunitySchema
    );