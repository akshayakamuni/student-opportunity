const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const dns = require("node:dns").promises;
const crypto = require("node:crypto");

const User =
    require("../models/User");

const router =
    express.Router();

const {
    normalizeSkills
} = require("../utils/skillNormalizer");

const {
    sendVerificationEmail
} = require("../services/emailService");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function hasMailDomain(email) {
    const domain = email.split("@")[1];

    try {
        const records = await dns.resolveMx(domain);
        return records.length > 0;
    } catch {
        try {
            await dns.resolve4(domain);
            return true;
        } catch {
            return false;
        }
    }
}

/*
====================================================
REGISTER
POST /api/auth/register
====================================================
*/

router.post(
    "/register",
    async (req, res) => {
        try {
            const {
                name,
                email,
                password,
                branch,
                year,
                skills,
                interests,
                preferredRoles
            } = req.body;

            if (
                !name ||
                !email ||
                !password
            ) {
                return res.status(400).json({
                    message:
                        "Name, email and password are required"
                });
            }

            const normalizedEmail = email.trim().toLowerCase();

            if (!EMAIL_PATTERN.test(normalizedEmail)) {
                return res.status(400).json({
                    message: "Please enter a valid email address"
                });
            }

            if (!(await hasMailDomain(normalizedEmail))) {
                return res.status(400).json({
                    message: "This email domain does not exist or cannot receive email"
                });
            }

            const existingUser =
                await User.findOne({
                    email:
                        normalizedEmail
                });

            if (existingUser) {
                return res.status(400).json({
                    message:
                        "User already exists"
                });
            }

            const hashedPassword =
                await bcrypt.hash(
                    password,
                    10
                );

            const verificationToken =
                crypto.randomBytes(32).toString("hex");

            const user =
                await User.create({
                    name,

                    email:
                        normalizedEmail,

                    password:
                        hashedPassword,

                    emailVerificationToken:
                        verificationToken,

                    emailVerificationExpires:
                        new Date(Date.now() + 24 * 60 * 60 * 1000),

                    branch:
                        branch || "",

                    year:
                        year || null,

                    skills:
                        Array.isArray(skills)
                            ? normalizeSkills(skills)
                            : [],

                    interests:
                        Array.isArray(
                            interests
                        )
                            ? normalizeSkills(interests)
                            : [],

                    preferredRoles:
                        Array.isArray(
                            preferredRoles
                        )
                            ? normalizeSkills(preferredRoles)
                            : [],

                    role:
                        "student"
                });

            try {
                await sendVerificationEmail({
                    to: user.email,
                    token: verificationToken
                });
            } catch (emailError) {
                await User.deleteOne({ _id: user._id });
                return res.status(503).json({
                    message: "Registration is temporarily unavailable because verification email cannot be sent"
                });
            }

            res.status(201).json({
                message:
                    "User registered successfully",

                user: {
                    id:
                        user._id,

                    name:
                        user.name,

                    email:
                        user.email,

                    branch:
                        user.branch,

                    year:
                        user.year,

                    skills: normalizeSkills(
                        user.skills
                    ),
                    interests: 
                        normalizeSkills(user.interests)
                    ,
                    preferredRoles:
                        normalizeSkills(user.preferredRoles)
                    ,

                    role:
                        user.role,

                    emailVerified:
                        user.emailVerified
                }
            });

        } catch (error) {
            console.error(
                "Registration error:",
                error
            );

            res.status(500).json({
                message:
                    "Registration failed",

                error:
                    error.message
            });
        }
    }
);


/*
====================================================
LOGIN
POST /api/auth/login
====================================================
*/

router.post(
    "/login",
    async (req, res) => {
        try {
            const {
                email,
                password
            } = req.body;

            if (
                !email ||
                !password
            ) {
                return res.status(400).json({
                    message:
                        "Email and password are required"
                });
            }

            const user =
                await User.findOne({
                    email:
                        email.toLowerCase()
                });

            if (!user) {
                return res.status(401).json({
                    message:
                        "Invalid email or password"
                });
            }

            if (!user.emailVerified) {
                return res.status(403).json({
                    message: "Please verify your email before signing in"
                });
            }

            const passwordMatch =
                await bcrypt.compare(
                    password,
                    user.password
                );

            if (!passwordMatch) {
                return res.status(401).json({
                    message:
                        "Invalid email or password"
                });
            }

            const secret =
                process.env.JWT_SECRET;

            if (!secret) {
                console.error(
                    "JWT_SECRET is missing from server/.env"
                );

                return res.status(500).json({
                    message:
                        "Server authentication configuration error"
                });
            }

            /*
            ========================================
            IMPORTANT
            ========================================
            Include both userId and role in token.
            */

            const token =
                jwt.sign(
                    {
                        userId:
                            user._id.toString(),

                        role:
                            user.role
                    },

                    secret,

                    {
                        expiresIn:
                            "7d"
                    }
                );

            res.status(200).json({
                message:
                    "Login successful",

                token,

                user: {
                    id:
                        user._id,

                    name:
                        user.name,

                    email:
                        user.email,

                    branch:
                        user.branch,

                    year:
                        user.year,

                    skills:
                        user.skills,

                    interests:
                        user.interests,

                    preferredRoles:
                        user.preferredRoles,

                    role:
                        user.role
                }
            });

        } catch (error) {
            console.error(
                "Login error:",
                error
            );

            res.status(500).json({
                message:
                    "Login failed",

                error:
                    error.message
            });
        }
    }
);

router.get("/verify-email", async (req, res) => {
    try {
        const { token } = req.query;

        if (!token || typeof token !== "string") {
            return res.status(400).json({ message: "Verification token is required" });
        }

        const user = await User.findOne({
            emailVerificationToken: token,
            emailVerificationExpires: { $gt: new Date() }
        }).select("+emailVerificationToken +emailVerificationExpires");

        if (!user) {
            return res.status(400).json({ message: "This verification link is invalid or expired" });
        }

        user.emailVerified = true;
        user.emailVerificationToken = undefined;
        user.emailVerificationExpires = undefined;
        await user.save();

        return res.json({ message: "Email verified successfully. You can now sign in." });
    } catch (error) {
        return res.status(500).json({ message: "Email verification failed" });
    }
});

module.exports =
    router;