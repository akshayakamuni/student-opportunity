const express = require("express");

const Resource = require("../models/Resource");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const router = express.Router();

// Create a resource - Admin only
router.post(
    "/",
    authMiddleware,
    adminMiddleware,
    async (req, res) => {
        try {
            const resource = new Resource(req.body);

            await resource.save();

            res.status(201).json({
                message: "Resource created successfully",
                resource
            });
        } catch (error) {
            res.status(500).json({
                message: "Failed to create resource",
                error: error.message
            });
        }
    }
);

// Get all resources
router.get("/", async (req, res) => {
    try {
        const resources = await Resource.find();

        res.status(200).json({
            resources
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch resources",
            error: error.message
        });
    }
});

// Get one resource
router.get("/:id", async (req, res) => {
    try {
        const resource = await Resource.findById(req.params.id);

        if (!resource) {
            return res.status(404).json({
                message: "Resource not found"
            });
        }

        res.status(200).json({
            resource
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch resource",
            error: error.message
        });
    }
});

module.exports = router;