const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
    {
        question: {
            type: String,
            required: true
        },

        type: {
            type: String,
            enum: [
                "MCQ",
                "Coding",
                "Technical",
                "HR"
            ],
            required: true
        },

        skill: {
            type: String,
            required: true
        },

        topic: {
            type: String,
            required: true
        },

        difficulty: {
            type: String,
            enum: [
                "Easy",
                "Medium",
                "Hard"
            ],
            default: "Medium"
        },

        options: {
            type: [String],
            default: []
        },

        correctAnswer: {
            type: String
        },

        explanation: {
            type: String
        },

        tags: {
            type: [String],
            default: []
        },

        source: {
            type: String
        },

        points: {
            type: Number,
            default: 1
        }
    },
    {
        timestamps: true
    }
);

module.exports =
    mongoose.model(
        "Question",
        questionSchema
    );