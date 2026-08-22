const mongoose = require("mongoose");

const mockTestQuestionSchema =
    new mongoose.Schema(
        {
            question: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Question",
                required: true
            },

            selectedAnswer: {
                type: String
            },

            isCorrect: {
                type: Boolean,
                default: false
            },

            pointsEarned: {
                type: Number,
                default: 0
            }
        },
        {
            _id: false
        }
    );

const mockTestSchema = new mongoose.Schema(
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

        title: {
            type: String,
            required: true
        },

        role: {
            type: String
        },

        questions: {
            type: [mockTestQuestionSchema],
            default: []
        },

        totalQuestions: {
            type: Number,
            default: 0
        },

        totalPoints: {
            type: Number,
            default: 0
        },

        score: {
            type: Number,
            default: 0
        },

        percentage: {
            type: Number,
            default: 0
        },

        timeLimitMinutes: {
            type: Number,
            default: 30
        },

        startedAt: {
            type: Date
        },

        submittedAt: {
            type: Date
        },

        status: {
            type: String,
            enum: [
                "Not Started",
                "In Progress",
                "Completed"
            ],
            default: "Not Started"
        }
    },
    {
        timestamps: true
    }
);

module.exports =
    mongoose.model(
        "MockTest",
        mockTestSchema
    );