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

    emailVerified: {
        type: Boolean,
        default: false
    },

    emailVerificationToken: {
        type: String,
        select: false
    },

    emailVerificationExpires: {
        type: Date,
        select: false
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
    },

    role: {
        type: String,
        enum: ["student", "admin"],
        default: "student"
    }
});

module.exports = mongoose.model("User", userSchema);