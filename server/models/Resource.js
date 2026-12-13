const mongoose = require("mongoose");

const resourceSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },

    topic: {
        type: String,
        required: true
    },

    skill: {
        type: String,
        required: true
    },

    type: {
        type: String,
        required: true
    },

    url: {
        type: String,
        required: true
    },

    description: {
        type: String
    }
});

module.exports = mongoose.model("Resource", resourceSchema);