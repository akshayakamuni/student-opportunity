const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true
    },

    password: {
        type: String,
        required: true
    },

    branch: {
        type: String
    },

    year: {
        type: Number
    },

    skills: {
        type: [String]
    },

    interests: {
        type: [String]
    },

    preferredRoles: {
        type: [String]
    },

    resume: {
        type: String
    }
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);

