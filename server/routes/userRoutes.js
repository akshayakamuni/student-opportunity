const express = require("express");
const fsp = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");

const authMiddleware =
    require("../middleware/authMiddleware");

const User =
    require("../models/User");

const upload =
    require("../middleware/uploadMiddleware");

const {
    normalizeSkills
} = require("../utils/skillNormalizer");

const router =
    express.Router();

const uploadsDirectory =
    path.resolve(__dirname, "..", "uploads");

const resumesDirectory =
    path.join(uploadsDirectory, "resumes");

function hasValidResumeSignature(file) {
    if (!file || !Buffer.isBuffer(file.buffer)) {
        return false;
    }

    const extension =
        path.extname(file.originalname || "").toLowerCase();

    if (extension === ".pdf") {
        return file.buffer.subarray(0, 5).toString("ascii") === "%PDF-";
    }

    if (extension === ".doc") {
        return file.buffer.subarray(0, 8).equals(
            Buffer.from([0xD0, 0xCF, 0x11, 0xE0, 0xA1, 0xB1, 0x1A, 0xE1])
        );
    }

    if (extension === ".docx") {
        // DOCX files are ZIP containers. Check the ZIP local-file header.
        return file.buffer.subarray(0, 4).equals(
            Buffer.from([0x50, 0x4B, 0x03, 0x04])
        );
    }

    return false;
}

function resolveStoredResumePath(storedPath) {
    if (!storedPath) {
        return null;
    }

    const resolvedPath = path.isAbsolute(storedPath)
        ? path.resolve(storedPath)
        : path.resolve(__dirname, "..", storedPath);

    const relativePath = path.relative(uploadsDirectory, resolvedPath);

    if (
        !relativePath ||
        relativePath.startsWith("..") ||
        path.isAbsolute(relativePath)
    ) {
        return null;
    }

    return resolvedPath;
}

async function removeStoredResume(storedPath) {
    const resolvedPath = resolveStoredResumePath(storedPath);

    if (!resolvedPath) {
        return;
    }

    try {
        await fsp.unlink(resolvedPath);
    } catch (error) {
        if (error.code !== "ENOENT") {
            throw error;
        }
    }
}


/*
====================================================
HELPER
BUILD SAFE USER RESPONSE
====================================================
*/

function buildUserResponse(user) {

    const skills =
        normalizeSkills(
            user.skills || []
        );

    const interests =
        normalizeSkills(
            user.interests || []
        );

    const preferredRoles =
        normalizeSkills(
            user.preferredRoles || []
        );


    /*
    ----------------------------------------------
    PROFILE COMPLETION
    ----------------------------------------------
    */

    let completedFields = 0;

    const totalFields = 8;


    if (
        user.name &&
        user.name.trim()
    ) {
        completedFields++;
    }


    if (
        user.username &&
        user.username.trim()
    ) {
        completedFields++;
    }


    if (
        user.email &&
        user.email.trim()
    ) {
        completedFields++;
    }


    if (
        user.branch &&
        user.branch.trim()
    ) {
        completedFields++;
    }


    if (user.year) {
        completedFields++;
    }


    if (skills.length > 0) {
        completedFields++;
    }


    if (interests.length > 0) {
        completedFields++;
    }


    if (preferredRoles.length > 0) {
        completedFields++;
    }


    /*
    Resume is an additional completion signal.
    */

    const resumeBonus =
        user.resume ? 1 : 0;


    const completionTotal =
        totalFields + 1;


    const profileCompletion =
        Math.round(
            (
                completedFields +
                resumeBonus
            ) /
            completionTotal *
            100
        );


    return {

        id:
            user._id,

        name:
            user.name || "",

        username:
            user.username || "",

        email:
            user.email || "",

        emailVerified:
            Boolean(
                user.emailVerified
            ),

        branch:
            user.branch || "",

        year:
            user.year || null,

        skills,

        interests,

        preferredRoles,

        resume:
            user.resume || "",

        role:
            user.role || "student",

        profileCompletion

    };
}


/*
====================================================
GET PROFILE
GET /api/users/profile
====================================================
*/

router.get(
    "/profile",
    authMiddleware,
    async (req, res) => {

        try {

            const user =
                await User.findById(
                    req.userId
                );


            if (!user) {

                return res.status(404).json({
                    message:
                        "User not found"
                });
            }


            return res.status(200).json({

                user:
                    buildUserResponse(
                        user
                    )

            });

        } catch (error) {

            console.error(
                "Get profile error:",
                error
            );


            return res.status(500).json({
                message:
                    "Failed to fetch profile"
            });
        }
    }
);


/*
====================================================
CHECK USERNAME WHILE EDITING PROFILE
GET /api/users/check-username
====================================================
*/

router.get(
    "/check-username",
    authMiddleware,
    async (req, res) => {

        try {

            const username =
                String(
                    req.query.username || ""
                )
                    .trim()
                    .toLowerCase();


            if (!username) {

                return res.status(200).json({

                    available:
                        false,

                    message:
                        "Username is required."
                });
            }


            if (
                username.length < 3 ||
                username.length > 30
            ) {

                return res.status(200).json({

                    available:
                        false,

                    message:
                        "Username must be between 3 and 30 characters."
                });
            }


            const validUsername =
                /^[a-zA-Z0-9._-]+$/;


            if (
                !validUsername.test(
                    username
                )
            ) {

                return res.status(200).json({

                    available:
                        false,

                    message:
                        "Username can contain only letters, numbers, dots, underscores and hyphens."
                });
            }


            const existingUser =
                await User.findOne({
                    username
                });


            /*
            Current user's own username
            is considered available.
            */

            if (
                existingUser &&
                existingUser._id.toString() !==
                    String(req.userId)
            ) {

                return res.status(200).json({

                    available:
                        false,

                    message:
                        "Username is already taken."
                });
            }


            return res.status(200).json({

                available:
                    true,

                message:
                    "Username is available."
            });

        } catch (error) {

            console.error(
                "Profile username check error:",
                error
            );


            return res.status(500).json({

                available:
                    false,

                message:
                    "Unable to check username."
            });
        }
    }
);


/*
====================================================
UPDATE PROFILE
PUT /api/users/profile
====================================================
*/

router.put(
    "/profile",
    authMiddleware,
    async (req, res) => {

        try {

            const user =
                await User.findById(
                    req.userId
                );

            if (!user) {
                return res.status(404).json({
                    message:
                        "User not found"
                });
            }

            const updateFields = {};

            if (req.body.name !== undefined) {
                const name = String(
                    req.body.name
                ).trim();

                if (!name) {
                    return res.status(400).json({
                        message:
                            "Name is required."
                    });
                }

                updateFields.name = name;
            }

            if (req.body.username !== undefined) {
                const username = String(
                    req.body.username
                )
                    .trim()
                    .toLowerCase();

                if (
                    username.length < 3 ||
                    username.length > 30
                ) {
                    return res.status(400).json({
                        message:
                            "Username must be between 3 and 30 characters."
                    });
                }

                if (
                    !/^[a-zA-Z0-9._-]+$/.test(
                        username
                    )
                ) {
                    return res.status(400).json({
                        message:
                            "Username can contain only letters, numbers, dots, underscores and hyphens."
                    });
                }

                const existingUser =
                    await User.findOne({
                        username
                    });

                if (
                    existingUser &&
                    String(existingUser._id) !==
                        String(req.userId)
                ) {
                    return res.status(400).json({
                        message:
                            "Username is already taken."
                    });
                }

                updateFields.username =
                    username;
            }

            if (req.body.branch !== undefined) {
                updateFields.branch = String(
                    req.body.branch
                ).trim();
            }

            if (req.body.year !== undefined) {
                const year = Number(
                    req.body.year
                );

                updateFields.year =
                    Number.isInteger(year) &&
                    year >= 1 &&
                    year <= 4
                        ? year
                        : null;
            }

            if (req.body.skills !== undefined) {
                updateFields.skills =
                    normalizeSkills(
                        Array.isArray(
                            req.body.skills
                        )
                            ? req.body.skills
                            : []
                    );
            }

            if (req.body.interests !== undefined) {
                updateFields.interests =
                    normalizeSkills(
                        Array.isArray(
                            req.body.interests
                        )
                            ? req.body.interests
                            : []
                    );
            }

            if (
                req.body.preferredRoles !==
                undefined
            ) {
                updateFields.preferredRoles =
                    normalizeSkills(
                        Array.isArray(
                            req.body.preferredRoles
                        )
                            ? req.body.preferredRoles
                            : []
                    );
            }

            if (
                Object.keys(updateFields).length ===
                0
            ) {
                return res.status(400).json({
                    message:
                        "No profile changes were provided."
                });
            }

            const updatedUser =
                await User.findByIdAndUpdate(
                    req.userId,
                    {
                        $set: updateFields
                    },
                    {
                        new: true,
                        runValidators: true
                    }
                );

            return res.status(200).json({
                message:
                    "Profile updated successfully.",
                user:
                    buildUserResponse(
                        updatedUser
                    )
            });

        } catch (error) {

            console.error(
                "Update profile error:",
                error
            );

            if (error.code === 11000) {
                if (
                    error.keyPattern?.username
                ) {
                    return res.status(400).json({
                        message:
                            "Username is already taken."
                    });
                }

                if (
                    error.keyPattern?.email
                ) {
                    return res.status(400).json({
                        message:
                            "An account with this email already exists."
                    });
                }
            }

            return res.status(500).json({
                message:
                    "Failed to update profile"
            });
        }
    }
);


/*
====================================================
UPLOAD RESUME
POST /api/users/resume
====================================================
*/

router.post(
    "/resume",
    authMiddleware,
    upload.single("resume"),
    async (req, res) => {
        let savedFilePath = null;

        try {
            if (!req.file) {
                return res.status(400).json({
                    message: "Please upload a resume"
                });
            }

            if (!hasValidResumeSignature(req.file)) {
                return res.status(400).json({
                    message: "The uploaded file does not match a supported resume format."
                });
            }

            const user = await User.findById(req.userId);

            if (!user) {
                return res.status(404).json({
                    message: "User not found"
                });
            }

            const extension =
                path.extname(req.file.originalname).toLowerCase();

            await fsp.mkdir(resumesDirectory, { recursive: true });

            savedFilePath = path.join(
                resumesDirectory,
                `${crypto.randomUUID()}${extension}`
            );

            await fsp.writeFile(savedFilePath, req.file.buffer, {
                flag: "wx",
                mode: 0o600
            });

            const previousResume = user.resume;
            user.resume = savedFilePath;
            await user.save();

            if (previousResume && previousResume !== savedFilePath) {
                try {
                    await removeStoredResume(previousResume);
                } catch (cleanupError) {
                    console.error("Previous resume cleanup failed:", cleanupError);
                }
            }

            return res.status(200).json({
                message: "Resume uploaded successfully",
                user: buildUserResponse(user)
            });
        } catch (error) {
            if (savedFilePath) {
                try {
                    await fsp.unlink(savedFilePath);
                } catch (cleanupError) {
                    if (cleanupError.code !== "ENOENT") {
                        console.error("Failed to clean up incomplete resume upload:", cleanupError);
                    }
                }
            }

            console.error("Resume upload error:", error);

            return res.status(500).json({
                message: "Resume upload failed"
            });
        }
    }
);


/*
====================================================
DOWNLOAD / VIEW RESUME
GET /api/users/resume
====================================================
*/

router.get(
    "/resume",
    authMiddleware,
    async (req, res) => {

        try {

            const user =
                await User.findById(
                    req.userId
                );


            if (!user) {

                return res.status(404).json({
                    message:
                        "User not found"
                });
            }


            if (
                !user.resume
            ) {

                return res.status(404).json({
                    message:
                        "No resume uploaded"
                });
            }


            const resumePath =
                resolveStoredResumePath(user.resume);

            if (!resumePath) {
                return res.status(404).json({
                    message: "Resume file could not be found"
                });
            }

            return res.download(
                resumePath,
                error => {

                    if (error) {

                        console.error(
                            "Resume download error:",
                            error
                        );

                        if (
                            !res.headersSent
                        ) {

                            res.status(404).json({
                                message:
                                    "Resume file could not be found"
                            });
                        }
                    }
                }
            );

        } catch (error) {

            console.error(
                "Resume download error:",
                error
            );


            return res.status(500).json({
                message:
                    "Unable to download resume"
            });
        }
    }
);


/*
====================================================
DELETE RESUME
DELETE /api/users/resume
====================================================
*/

router.delete(
    "/resume",
    authMiddleware,
    async (req, res) => {

        try {

            const user =
                await User.findById(
                    req.userId
                );


            if (!user) {

                return res.status(404).json({
                    message:
                        "User not found"
                });
            }


            if (
                !user.resume
            ) {

                return res.status(404).json({
                    message:
                        "No resume uploaded"
                });
            }


            /*
            ------------------------------------------
            Try to delete the physical file.
            ------------------------------------------
            */

            const previousResume = user.resume;

            user.resume = undefined;
            await user.save();

            await removeStoredResume(previousResume);


            return res.status(200).json({

                message:
                    "Resume removed successfully.",

                user:
                    buildUserResponse(
                        user
                    )
            });

        } catch (error) {

            console.error(
                "Resume deletion error:",
                error
            );


            return res.status(500).json({
                message:
                    "Unable to remove resume"
            });
        }
    }
);


module.exports =
    router;