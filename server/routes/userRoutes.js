const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const User = require("../models/User");
const upload = require("../middleware/uploadMiddleware");
const { normalizeSkills } = require("../utils/skillNormalizer");

const router = express.Router();

// Get logged-in user's profile
router.get("/profile", authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                branch: user.branch,
                year: user.year,
                skills: user.skills,
                interests: user.interests,
                preferredRoles: user.preferredRoles,
                resume: user.resume
            }
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch profile",
            error: error.message
        });
    }
});

// Update logged-in user's profile
router.put("/profile", authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (req.body.name !== undefined) {
            user.name = req.body.name;
        }

        if (req.body.branch !== undefined) {
            user.branch = req.body.branch;
        }

        if (req.body.year !== undefined) {
            user.year = req.body.year;
        }

        if (req.body.skills !== undefined) {
            user.skills = normalizeSkills(req.body.skills);
        }

        if (req.body.interests !== undefined) {
            user.interests = normalizeSkills(req.body.interests);
        }

        if (req.body.preferredRoles !== undefined) {
            user.preferredRoles = normalizeSkills(req.body.preferredRoles);
        }

        await user.save();

        res.status(200).json({
            message: "Profile updated successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                branch: user.branch,
                year: user.year,
                skills: user.skills,
                interests: user.interests,
                preferredRoles: user.preferredRoles,
                resume: user.resume
            }
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to update profile",
            error: error.message
        });
    }
});

// Upload resume
router.post(
    "/resume",
    authMiddleware,
    upload.single("resume"),
    async (req, res) => {
        try {
            if (!req.file) {
                return res.status(400).json({
                    message: "Please upload a resume"
                });
            }

            const user = await User.findById(req.userId);

            if (!user) {
                return res.status(404).json({
                    message: "User not found"
                });
            }

            user.resume = req.file.path;

            await user.save();

            res.status(200).json({
                message: "Resume uploaded successfully",
                resume: user.resume
            });
        } catch (error) {
            res.status(500).json({
                message: "Resume upload failed",
                error: error.message
            });
        }
    }
);

module.exports = router;