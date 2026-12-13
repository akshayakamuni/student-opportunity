const mongoose = require("mongoose");
const path = require("node:path");
const dotenv = require("dotenv");

dotenv.config({
    path: path.resolve(__dirname, "..", ".env")
});

async function auditApplicationDuplicates() {
    const mongoUri = process.env.MONGODB_URI;

    if (!mongoUri) {
        throw new Error("MONGODB_URI is missing from server/.env");
    }

    // Connect without compiling the Application model so this audit can run
    // before Mongoose attempts to build the new unique index.
    await mongoose.connect(mongoUri, {
        autoIndex: false
    });

    const applications =
        mongoose.connection.collection("applications");

    const duplicates = await applications.aggregate([
        {
            $group: {
                _id: {
                    user: "$user",
                    opportunity: "$opportunity"
                },
                count: { $sum: 1 },
                applicationIds: { $push: "$_id" }
            }
        },
        {
            $match: {
                count: { $gt: 1 }
            }
        }
    ]).toArray();

    if (duplicates.length > 0) {
        console.error(
            `Found ${duplicates.length} duplicate student/opportunity group(s):`
        );

        for (const duplicate of duplicates) {
            console.error({
                user: String(duplicate._id.user),
                opportunity: String(duplicate._id.opportunity),
                count: duplicate.count,
                applicationIds: duplicate.applicationIds.map(String)
            });
        }

        console.error(
            "Resolve these duplicate test records before starting the server and creating the unique index. No records were changed."
        );
        process.exitCode = 1;
        return;
    }

    console.log(
        "No duplicate applications found. It is safe to start the server and let Mongoose create the unique compound index."
    );
}

auditApplicationDuplicates()
    .catch(error => {
        console.error("Application duplicate audit failed:", error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await mongoose.disconnect();
    });
