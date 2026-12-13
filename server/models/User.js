const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    username: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        minlength: 3,
        maxlength: 30
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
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

    /*
    ==================================================
    PASSWORD RESET
    ==================================================
    */

    passwordResetToken: {
        type: String,
        select: false
    },

    passwordResetExpires: {
        type: Date,
        select: false
    },

    password: {
        type: String,
        required: true
    },

    branch: {
        type: String,
        trim: true
    },

    year: {
        type: Number
    },

    skills: {
        type: [String],
        default: []
    },

    interests: {
        type: [String],
        default: []
    },

    preferredRoles: {
        type: [String],
        default: []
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


module.exports =
    mongoose.model(
        "User",
        userSchema
    );