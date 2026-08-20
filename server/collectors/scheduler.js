const cron = require("node-cron");

const runCollectors =
    require("./index");

/*
====================================================
RUN COLLECTION ONCE WHEN SCHEDULER STARTS
====================================================
*/

async function runInitialCollection() {
    try {
        console.log(
            "Running initial opportunity collection..."
        );

        await runCollectors();

        console.log(
            "Initial collection completed."
        );
    } catch (error) {
        console.error(
            "Initial collection failed:",
            error.message
        );
    }
}

/*
====================================================
SCHEDULED COLLECTION
====================================================

This runs every day at 9:00 AM.

Cron format:
┌──────── minute
│ ┌────── hour
│ │ ┌──── day
│ │ │ ┌── month
│ │ │ │ ┌ day of week
│ │ │ │ │
│ │ │ │ │
0 9 * * *
====================================================
*/

cron.schedule(
    "0 9 * * *",
    async () => {
        console.log(
            "\nScheduled opportunity collection started."
        );

        try {
            await runCollectors();

            console.log(
                "Scheduled collection completed."
            );
        } catch (error) {
            console.error(
                "Scheduled collection failed:",
                error.message
            );
        }
    },
    {
        timezone: "Asia/Kolkata"
    }
);

console.log(
    "Opportunity collector scheduler is running."
);

/*
====================================================
INITIAL RUN
====================================================
*/

runInitialCollection();