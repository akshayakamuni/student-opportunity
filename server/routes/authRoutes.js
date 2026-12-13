const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("node:crypto");

const User =
    require("../models/User");

const {
    normalizeSkills
} = require("../utils/skillNormalizer");

const {
    sendVerificationEmail,
    sendPasswordResetEmail
} = require("../services/emailService");

const router = express.Router();

const EMAIL_PATTERN =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const USERNAME_PATTERN =
    /^[a-zA-Z0-9._-]+$/;

const PASSWORD_MIN_LENGTH = 6;

const VERIFICATION_TTL_MS =
    24 * 60 * 60 * 1000;

const RESET_TTL_MS =
    15 * 60 * 1000;

function normalizeEmail(value) {
    return String(value || "")
        .trim()
        .toLowerCase();
}

function normalizeUsername(value) {
    return String(value || "")
        .trim()
        .toLowerCase();
}

function buildUserResponse(user) {
    return {
        id: user._id,
        name: user.name,
        username: user.username || "",
        email: user.email,
        branch: user.branch || "",
        year: user.year ?? null,
        skills: normalizeSkills(user.skills || []),
        interests: normalizeSkills(user.interests || []),
        preferredRoles: normalizeSkills(
            user.preferredRoles || []
        ),
        resume: user.resume || "",
        role: user.role || "student",
        emailVerified: Boolean(
            user.emailVerified
        )
    };
}

function signToken(user) {
    const secret =
        process.env.JWT_SECRET;

    if (!secret) {
        throw new Error(
            "JWT_SECRET is missing from server/.env"
        );
    }

    return jwt.sign(
        {
            userId:
                user._id.toString(),
            role:
                user.role || "student"
        },
        secret,
        {
            expiresIn: "7d"
        }
    );
}

/*
====================================================
CHECK USERNAME
GET /api/auth/check-username
====================================================
*/

router.get(
    "/check-username",
    async (req, res) => {
        try {
            const username =
                normalizeUsername(
                    req.query.username
                );

            if (!username) {
                return res.status(200).json({
                    available: false,
                    message:
                        "Username is required."
                });
            }

            if (
                username.length < 3 ||
                username.length > 30
            ) {
                return res.status(200).json({
                    available: false,
                    message:
                        "Username must be between 3 and 30 characters."
                });
            }

            if (
                !USERNAME_PATTERN.test(
                    username
                )
            ) {
                return res.status(200).json({
                    available: false,
                    message:
                        "Username can contain only letters, numbers, dots, underscores and hyphens."
                });
            }

            const existingUser =
                await User.findOne({
                    username
                });

            if (existingUser) {
                return res.status(200).json({
                    available: false,
                    message:
                        "Username is already taken."
                });
            }

            return res.status(200).json({
                available: true,
                message:
                    "Username is available."
            });
        } catch (error) {
            console.error(
                "Username availability error:",
                error
            );

            return res.status(500).json({
                available: false,
                message:
                    "Unable to check username."
            });
        }
    }
);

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
                username,
                email,
                password,
                branch,
                year,
                skills,
                interests,
                preferredRoles
            } = req.body;

            const cleanName =
                String(name || "").trim();

            const normalizedUsername =
                normalizeUsername(username);

            const normalizedEmail =
                normalizeEmail(email);

            if (
                !cleanName ||
                !normalizedUsername ||
                !normalizedEmail ||
                !password
            ) {
                return res.status(400).json({
                    message:
                        "Name, username, email and password are required."
                });
            }

            if (
                normalizedUsername.length < 3 ||
                normalizedUsername.length > 30
            ) {
                return res.status(400).json({
                    message:
                        "Username must be between 3 and 30 characters."
                });
            }

            if (
                !USERNAME_PATTERN.test(
                    normalizedUsername
                )
            ) {
                return res.status(400).json({
                    message:
                        "Username can contain only letters, numbers, dots, underscores and hyphens."
                });
            }

            if (
                !EMAIL_PATTERN.test(
                    normalizedEmail
                )
            ) {
                return res.status(400).json({
                    message:
                        "Please enter a valid email address."
                });
            }

            if (
                String(password).length <
                PASSWORD_MIN_LENGTH
            ) {
                return res.status(400).json({
                    message:
                        "Password must be at least 6 characters long."
                });
            }

            const [existingEmail, existingUsername] =
                await Promise.all([
                    User.findOne({
                        email: normalizedEmail
                    }),
                    User.findOne({
                        username:
                            normalizedUsername
                    })
                ]);

            if (existingEmail) {
                return res.status(400).json({
                    message:
                        "An account with this email already exists."
                });
            }

            if (existingUsername) {
                return res.status(400).json({
                    message:
                        "Username is already taken."
                });
            }

            const hashedPassword =
                await bcrypt.hash(
                    String(password),
                    10
                );

            const verificationToken =
                crypto
                    .randomBytes(32)
                    .toString("hex");

            const user =
                await User.create({
                    name: cleanName,
                    username:
                        normalizedUsername,
                    email:
                        normalizedEmail,
                    password:
                        hashedPassword,
                    emailVerified: false,
                    emailVerificationToken:
                        verificationToken,
                    emailVerificationExpires:
                        new Date(
                            Date.now() +
                            VERIFICATION_TTL_MS
                        ),
                    branch:
                        String(branch || "").trim(),
                    year:
                        Number.isInteger(
                            Number(year)
                        )
                            ? Number(year)
                            : null,
                    skills:
                        normalizeSkills(
                            Array.isArray(skills)
                                ? skills
                                : []
                        ),
                    interests:
                        normalizeSkills(
                            Array.isArray(interests)
                                ? interests
                                : []
                        ),
                    preferredRoles:
                        normalizeSkills(
                            Array.isArray(
                                preferredRoles
                            )
                                ? preferredRoles
                                : []
                        ),
                    role: "student"
                });

            try {
                await sendVerificationEmail({
                    to: user.email,
                    token: verificationToken
                });
            } catch (emailError) {
                console.error(
                    "Verification email failed:",
                    emailError
                );

                await User.deleteOne({
                    _id: user._id
                });

                return res.status(503).json({
                    message:
                        "Registration is temporarily unavailable because the verification email could not be sent."
                });
            }

            return res.status(201).json({
                message:
                    "User registered successfully. Please verify your email.",
                user:
                    buildUserResponse(user)
            });
        } catch (error) {
            console.error(
                "Registration error:",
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
                    "Registration failed."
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
            const email =
                normalizeEmail(
                    req.body.email
                );

            const password =
                String(
                    req.body.password || ""
                );

            if (!email || !password) {
                return res.status(400).json({
                    message:
                        "Email and password are required."
                });
            }

            const user =
                await User.findOne({
                    email
                });

            if (!user) {
                return res.status(401).json({
                    message:
                        "Invalid email or password."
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
                        "Invalid email or password."
                });
            }

            if (!user.emailVerified) {
                return res.status(403).json({
                    message:
                        "Please verify your email before signing in."
                });
            }

            const token =
                signToken(user);

            return res.status(200).json({
                message:
                    "Login successful",
                token,
                user:
                    buildUserResponse(user)
            });
        } catch (error) {
            console.error(
                "Login error:",
                error
            );

            return res.status(500).json({
                message:
                    "Login failed."
            });
        }
    }
);

/*
====================================================
VERIFY EMAIL
GET /api/auth/verify-email?token=...
====================================================
*/

router.get(
    "/verify-email",
    async (req, res) => {
        try {
            const token =
                String(
                    req.query.token || ""
                ).trim();

            if (!token) {
                return res.status(400).json({
                    message:
                        "Verification token is required."
                });
            }

            const user =
                await User.findOne({
                    emailVerificationToken:
                        token,
                    emailVerificationExpires: {
                        $gt: new Date()
                    }
                }).select(
                    "+emailVerificationToken +emailVerificationExpires"
                );

            if (!user) {
                return res.status(400).json({
                    message:
                        "This verification link is invalid or expired."
                });
            }

            await User.updateOne(
                {
                    _id: user._id
                },
                {
                    $set: {
                        emailVerified: true
                    },
                    $unset: {
                        emailVerificationToken: "",
                        emailVerificationExpires: ""
                    }
                }
            );

            return res.status(200).json({
                message:
                    "Email verified successfully. You can now sign in."
            });
        } catch (error) {
            console.error(
                "Email verification error:",
                error
            );

            return res.status(500).json({
                message:
                    "Email verification failed."
            });
        }
    }
);

/*
====================================================
RESEND VERIFICATION EMAIL
POST /api/auth/resend-verification
====================================================
*/

router.post(
    "/resend-verification",
    async (req, res) => {
        try {
            const email =
                normalizeEmail(
                    req.body.email
                );

            if (
                !EMAIL_PATTERN.test(email)
            ) {
                return res.status(400).json({
                    message:
                        "Please enter a valid email address."
                });
            }

            const user =
                await User.findOne({
                    email
                });

            if (!user) {
                return res.status(200).json({
                    message:
                        "If an account exists for this email, a verification email has been sent."
                });
            }

            if (user.emailVerified) {
                return res.status(400).json({
                    message:
                        "This email is already verified. You can sign in."
                });
            }

            const token =
                crypto
                    .randomBytes(32)
                    .toString("hex");

            const expires =
                new Date(
                    Date.now() +
                    VERIFICATION_TTL_MS
                );

            await User.updateOne(
                {
                    _id: user._id
                },
                {
                    $set: {
                        emailVerificationToken:
                            token,
                        emailVerificationExpires:
                            expires
                    }
                }
            );

            try {
                await sendVerificationEmail({
                    to: user.email,
                    token
                });
            } catch (emailError) {
                console.error(
                    "Resend verification email failed:",
                    emailError
                );

                await User.updateOne(
                    {
                        _id: user._id
                    },
                    {
                        $unset: {
                            emailVerificationToken:
                                "",
                            emailVerificationExpires:
                                ""
                        }
                    }
                );

                return res.status(503).json({
                    message:
                        "Unable to send the verification email. Please try again later."
                });
            }

            return res.status(200).json({
                message:
                    "A new verification email has been sent."
            });
        } catch (error) {
            console.error(
                "Resend verification error:",
                error
            );

            return res.status(500).json({
                message:
                    "Unable to resend verification email."
            });
        }
    }
);

/*
====================================================
GET CURRENT USER
GET /api/auth/me
====================================================
*/

router.get(
    "/me",
    async (req, res) => {
        try {
            const authHeader =
                req.headers.authorization;

            if (
                !authHeader ||
                !authHeader.startsWith(
                    "Bearer "
                )
            ) {
                return res.status(401).json({
                    message:
                        "Authentication token is required."
                });
            }

            const token =
                authHeader.split(" ")[1];

            const secret =
                process.env.JWT_SECRET;

            if (!secret) {
                return res.status(500).json({
                    message:
                        "Server authentication configuration error."
                });
            }

            const decoded =
                jwt.verify(
                    token,
                    secret
                );

            const user =
                await User.findById(
                    decoded.userId ||
                    decoded.id ||
                    decoded._id
                );

            if (!user) {
                return res.status(404).json({
                    message:
                        "User not found."
                });
            }

            if (!user.emailVerified) {
                return res.status(403).json({
                    message:
                        "Please verify your email before continuing."
                });
            }

            return res.status(200).json({
                user:
                    buildUserResponse(user)
            });
        } catch (error) {
            console.error(
                "Get current user error:",
                error
            );

            if (
                error.name ===
                "TokenExpiredError"
            ) {
                return res.status(401).json({
                    message:
                        "Authentication token has expired."
                });
            }

            return res.status(401).json({
                message:
                    "Invalid or expired authentication token."
            });
        }
    }
);

/*
====================================================
FORGOT PASSWORD
POST /api/auth/forgot-password
====================================================
*/

router.post(
    "/forgot-password",
    async (req, res) => {
        try {
            const email =
                normalizeEmail(
                    req.body.email
                );

            if (
                !EMAIL_PATTERN.test(email)
            ) {
                return res.status(400).json({
                    message:
                        "Please enter a valid email address."
                });
            }

            const user =
                await User.findOne({
                    email
                });

            if (!user) {
                return res.status(200).json({
                    message:
                        "If an account exists with this email, a password reset link has been sent."
                });
            }

            if (!user.emailVerified) {
                return res.status(400).json({
                    message:
                        "Please verify your email before resetting your password."
                });
            }

            const token =
                crypto
                    .randomBytes(32)
                    .toString("hex");

            const expires =
                new Date(
                    Date.now() +
                    RESET_TTL_MS
                );

            await User.updateOne(
                {
                    _id: user._id
                },
                {
                    $set: {
                        passwordResetToken:
                            token,
                        passwordResetExpires:
                            expires
                    }
                }
            );

            try {
                await sendPasswordResetEmail({
                    to: user.email,
                    token
                });
            } catch (emailError) {
                console.error(
                    "Password reset email failed:",
                    emailError
                );

                await User.updateOne(
                    {
                        _id: user._id
                    },
                    {
                        $unset: {
                            passwordResetToken:
                                "",
                            passwordResetExpires:
                                ""
                        }
                    }
                );

                return res.status(503).json({
                    message:
                        "Unable to send password reset email. Please try again later."
                });
            }

            return res.status(200).json({
                message:
                    "If an account exists with this email, a password reset link has been sent."
            });
        } catch (error) {
            console.error(
                "Forgot password error:",
                error
            );

            return res.status(500).json({
                message:
                    "Unable to process password reset request."
            });
        }
    }
);

/*
====================================================
RESET PASSWORD
POST /api/auth/reset-password
====================================================
*/

router.post(
    "/reset-password",
    async (req, res) => {
        try {
            const token =
                String(
                    req.body.token || ""
                ).trim();

            const password =
                String(
                    req.body.password || ""
                );

            if (!token) {
                return res.status(400).json({
                    message:
                        "Password reset token is required."
                });
            }

            if (
                password.length <
                PASSWORD_MIN_LENGTH
            ) {
                return res.status(400).json({
                    message:
                        "Password must be at least 6 characters long."
                });
            }

            const user =
                await User.findOne({
                    passwordResetToken:
                        token,
                    passwordResetExpires: {
                        $gt: new Date()
                    }
                }).select(
                    "+passwordResetToken +passwordResetExpires"
                );

            if (!user) {
                return res.status(400).json({
                    message:
                        "This password reset link is invalid or expired."
                });
            }

            const hashedPassword =
                await bcrypt.hash(
                    password,
                    10
                );

            await User.updateOne(
                {
                    _id: user._id
                },
                {
                    $set: {
                        password:
                            hashedPassword
                    },
                    $unset: {
                        passwordResetToken: "",
                        passwordResetExpires: ""
                    }
                }
            );

            return res.status(200).json({
                message:
                    "Password reset successfully. You can now sign in."
            });
        } catch (error) {
            console.error(
                "Reset password error:",
                error
            );

            return res.status(500).json({
                message:
                    "Unable to reset your password."
            });
        }
    }
);

module.exports = router;
