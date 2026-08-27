require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const {
    verifyEmailTransport
} = require("./services/emailService");

const authRoutes =
    require("./routes/authRoutes");


// ==================================================
// APP
// ==================================================

const app = express();


// ==================================================
// CONFIG
// ==================================================

const PORT =
    Number(process.env.PORT) || 5000;

const CLIENT_URL =
    process.env.CLIENT_URL ||
    "http://localhost:5173";

const MONGODB_URI =
    process.env.MONGODB_URI;


// ==================================================
// BASIC ENV CHECKS
// ==================================================

if (!MONGODB_URI) {
    console.error(
        "ERROR: MONGODB_URI is missing in server/.env"
    );

    process.exit(1);
}

if (!process.env.JWT_SECRET) {
    console.error(
        "ERROR: JWT_SECRET is missing in server/.env"
    );

    process.exit(1);
}


// ==================================================
// MIDDLEWARE
// ==================================================

app.use(
    cors({
        origin: CLIENT_URL,
        credentials: true
    })
);

app.use(
    express.json({
        limit: "2mb"
    })
);

app.use(
    express.urlencoded({
        extended: true,
        limit: "2mb"
    })
);


// ==================================================
// HEALTH CHECK
// ==================================================

app.get(
    "/",
    (req, res) => {
        res.status(200).json({
            message:
                "Oppora API is running",
            status:
                "ok"
        });
    }
);


app.get(
    "/api/health",
    (req, res) => {
        res.status(200).json({
            status:
                "ok",

            database:
                mongoose.connection.readyState === 1
                    ? "connected"
                    : "disconnected"
        });
    }
);


// ==================================================
// ROUTES
// ==================================================

app.use(
    "/api/auth",
    authRoutes
);


// ==================================================
// 404 HANDLER
// ==================================================

app.use(
    (req, res) => {
        res.status(404).json({
            message:
                "API route not found"
        });
    }
);


// ==================================================
// ERROR HANDLER
// ==================================================

app.use(
    (error, req, res, next) => {

        console.error(
            "Unhandled server error:",
            error
        );

        if (res.headersSent) {
            return next(error);
        }

        res.status(
            error.status || 500
        ).json({
            message:
                error.message ||
                "Internal server error"
        });
    }
);


// ==================================================
// START SERVER
// ==================================================

async function startServer() {

    try {

        // ------------------------------------------
        // CONNECT MONGODB
        // ------------------------------------------

        await mongoose.connect(
            MONGODB_URI
        );

        console.log(
            "MongoDB connected successfully."
        );


        // ------------------------------------------
        // START HTTP SERVER
        // ------------------------------------------

        app.listen(
            PORT,
            async () => {

                console.log(
                    `Oppora server running on port ${PORT}`
                );

                console.log(
                    `Client URL: ${CLIENT_URL}`
                );


                // --------------------------------------
                // VERIFY SMTP
                // --------------------------------------

                await verifyEmailTransport();

            }
        );

    } catch (error) {

        console.error(
            "Failed to start server:",
            error
        );

        process.exit(1);
    }
}


// ==================================================
// PROCESS ERROR HANDLERS
// ==================================================

process.on(
    "unhandledRejection",
    error => {

        console.error(
            "Unhandled promise rejection:",
            error
        );
    }
);


process.on(
    "uncaughtException",
    error => {

        console.error(
            "Uncaught exception:",
            error
        );

        process.exit(1);
    }
);


// ==================================================
// START
// ==================================================

startServer();