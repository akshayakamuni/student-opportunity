const mongoose = require("mongoose");
require("dotenv").config();

const collectHackathons =
    require("./hackathonCollector");

const collectInternships =
    require("./internshipCollector");

async function runCollectors() {
    try {
        console.log(
            "Connecting to MongoDB..."
        );

        await mongoose.connect(
            process.env.MONGODB_URI
        );

        console.log(
            "MongoDB connected."
        );

        console.log(
            "\nStarting hackathon collection..."
        );

        await collectHackathons();

        console.log(
            "\nStarting internship collection..."
        );

        await collectInternships();

        console.log(
            "\nAll collectors completed successfully."
        );

    } catch (error) {
        console.error(
            "\nCollector runner failed:"
        );

        console.error(
            error.message
        );

        throw error;

    } finally {
        if (
            mongoose.connection.readyState !== 0
        ) {
            await mongoose.connection.close();

            console.log(
                "\nMongoDB connection closed."
            );
        }
    }
}

module.exports = runCollectors;