
const mongoose = require("mongoose");
const dotenv = require("dotenv");

dotenv.config();

const Application = require("./models/Application");
const app = require("./app");

const {
    verifyEmailTransport
} = require("./services/emailService");

const PORT = Number(process.env.PORT) || 5000;
const MONGODB_URI = process.env.MONGODB_URI;
const JWT_SECRET = process.env.JWT_SECRET;
const NODE_ENV = process.env.NODE_ENV || "development";

let server;
let isShuttingDown = false;

// Validate required environment variables
if (!MONGODB_URI) {
    console.error("ERROR: MONGODB_URI is missing from environment variables.");
    process.exit(1);
}

if (!JWT_SECRET) {
    console.error("ERROR: JWT_SECRET is missing from environment variables.");
    process.exit(1);
}

// Start the application
async function startServer() {
    try {
        // Connect to MongoDB
        await mongoose.connect(MONGODB_URI, {
            serverSelectionTimeoutMS: 10000
        });

        console.log("MongoDB connected successfully");

        // Verify application uniqueness indexes
        await Application.createIndexes();

        console.log("Application uniqueness indexes verified");

        // Start Express server
        server = app.listen(PORT);

        await new Promise((resolve, reject) => {
            server.once("listening", resolve);
            server.once("error", reject);
        });

        console.log("------------------------------------");
        console.log("       OPPORA SERVER STARTED");
        console.log("------------------------------------");
        console.log(`Port: ${PORT}`);
        console.log(`Environment: ${NODE_ENV}`);

        if (NODE_ENV !== "production") {
            console.log(
                `Client URL: ${
                    process.env.CLIENT_URL || "http://localhost:5173"
                }`
            );
        }

        console.log("------------------------------------");

        // Verify SMTP without preventing API startup
        try {
            await verifyEmailTransport();
            console.log("SMTP transport verified");
        } catch (error) {
            console.error(
                "SMTP verification failed:",
                error.message
            );
        }

    } catch (error) {
        console.error("Failed to start Oppora server:", error);

        if (server) {
            server.close();
        }

        await mongoose.disconnect().catch(() => {});

        process.exit(1);
    }
}

// Graceful shutdown
async function shutdown(signal, exitCode = 0) {
    if (isShuttingDown) {
        return;
    }

    isShuttingDown = true;

    console.log(`\n${signal} received. Shutting down Oppora...`);

    try {
        if (server) {
            await new Promise((resolve, reject) => {
                server.close(error => {
                    if (error) {
                        reject(error);
                    } else {
                        resolve();
                    }
                });
            });
        }

        await mongoose.disconnect();

        console.log("MongoDB disconnected successfully");
        console.log("Oppora shutdown completed");

    } catch (error) {
        console.error("Error during shutdown:", error);
        exitCode = 1;
    }

    process.exit(exitCode);
}

// Handle hosting-platform shutdown
process.on("SIGTERM", () => {
    shutdown("SIGTERM");
});

// Handle Ctrl+C
process.on("SIGINT", () => {
    shutdown("SIGINT");
});

// Handle unexpected promise rejections
process.on("unhandledRejection", error => {
    console.error("Unhandled promise rejection:", error);
    shutdown("unhandledRejection", 1);
});

// Handle uncaught exceptions
process.on("uncaughtException", error => {
    console.error("Uncaught exception:", error);
    shutdown("uncaughtException", 1);
});

// Start server
startServer();
