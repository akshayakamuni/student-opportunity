
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("node:path");
const fs = require("node:fs");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const opportunityRoutes = require("./routes/opportunityRoutes");
const recommendationRoutes = require("./routes/recommendationRoutes");
const preparationRoutes = require("./routes/preparationRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const mockTestRoutes = require("./routes/mockTestRoutes");
const questionRoutes = require("./routes/questionRoutes");
const resourceRoutes = require("./routes/resourceRoutes");

const app = express();

const CLIENT_URL =
    process.env.CLIENT_URL || "http://localhost:5173";

const uploadsDirectory = path.join(__dirname, "uploads");
const resumesDirectory = path.join(uploadsDirectory, "resumes");

fs.mkdirSync(resumesDirectory, { recursive: true });

app.use(
    cors({
        origin: CLIENT_URL,
        credentials: true
    })
);

app.use(express.json({ limit: "5mb" }));

app.use(
    express.urlencoded({
        extended: true,
        limit: "5mb"
    })
);

app.get("/", (req, res) => {
    res.status(200).json({
        message: "Oppora API is running",
        status: "ok"
    });
});

app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "ok",
        database:
            mongoose.connection.readyState === 1
                ? "connected"
                : "disconnected"
    });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/opportunities", opportunityRoutes);
app.use("/api/recommendations", recommendationRoutes);
app.use("/api/preparation", preparationRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/mock-tests", mockTestRoutes);
app.use("/api/questions", questionRoutes);
app.use("/api/resources", resourceRoutes);

app.use((req, res) => {
    console.error(
        `404 - API route not found: ${req.method} ${req.originalUrl}`
    );

    res.status(404).json({
        message: "API route not found",
        method: req.method,
        path: req.originalUrl
    });
});

app.use((error, req, res, next) => {
    console.error("Unhandled server error:", error);

    if (res.headersSent) {
        return next(error);
    }

    if (error.code === "LIMIT_FILE_SIZE") {
        return res.status(413).json({
            message: "Resume must be 5 MB or smaller."
        });
    }

    if (error.code === "INVALID_RESUME_TYPE") {
        return res.status(400).json({
            message:
                "Only valid PDF, DOC and DOCX resume files are allowed."
        });
    }

    if (error.name === "MulterError") {
        return res.status(400).json({
            message: "The uploaded file could not be processed."
        });
    }

    const statusCode =
        error.status && error.status < 500
            ? error.status
            : 500;

    return res.status(statusCode).json({
        message:
            statusCode === 413
                ? "Request payload is too large."
                : statusCode === 400
                    ? "Invalid request."
                    : "Internal server error."
    });
});

module.exports = app;
