
const { test } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const jwt = require("jsonwebtoken");
const {
    connectTestDatabase,
    clearTestDatabase,
    closeTestDatabase
} = require("./testDatabase");


process.env.JWT_SECRET = "oppora-test-secret-do-not-use-in-production";

const emailService = require("../services/emailService");

// Mock verification email delivery for automated tests.
emailService.sendVerificationEmail = async () => ({
    messageId: "test-verification-email"
});

const app = require("../app");
const Application = require("../models/Application");
const User = require("../models/User");
const bcrypt = require("bcryptjs");

const JWT_SECRET = process.env.JWT_SECRET;

function createToken(payload) {
    return jwt.sign(payload, JWT_SECRET, {
        expiresIn: "1h"
    });
}

let studentToken;

test.before(async () => {
    await connectTestDatabase();

    studentToken = createToken({
        userId: "507f1f77bcf86cd799439011",
        role: "student"
    });
});

test.after(async () => {
    await clearTestDatabase();
    await closeTestDatabase();
});

test("GET / should return API running status", async () => {
    const response = await request(app).get("/");

    assert.equal(response.status, 200);
    assert.equal(response.body.status, "ok");
});

test("GET /api/health should return health status", async () => {
    const response = await request(app).get("/api/health");

    assert.equal(response.status, 200);
    assert.equal(response.body.status, "ok");
    assert.ok(["connected", "disconnected"].includes(response.body.database));
});

test("Protected applications route should reject missing token", async () => {
    const response = await request(app)
        .get("/api/opportunities/my-applications");

    assert.equal(response.status, 401);
    assert.match(response.body.message, /token/i);
});

test("Protected applications route should reject invalid token", async () => {
    const response = await request(app)
        .get("/api/opportunities/my-applications")
        .set("Authorization", "Bearer invalid-token");

    assert.equal(response.status, 401);
});

test("Admin-only route should reject a student account", async () => {
    const response = await request(app)
        .put("/api/opportunities/update-expired")
        .set("Authorization", `Bearer ${studentToken}`);

    assert.equal(response.status, 403);
    assert.equal(response.body.message, "Admin access required");
});

test("Admin-only route should reject requests without a token", async () => {
    const response = await request(app)
        .put("/api/opportunities/update-expired");

    assert.equal(response.status, 401);
});

test("Application model should have a unique user-opportunity index", () => {
    const indexes = Application.schema.indexes();

    const uniqueIndex = indexes.find(([fields, options]) =>
        fields.user === 1 &&
        fields.opportunity === 1 &&
        options.unique === true
    );

    assert.ok(
        uniqueIndex,
        "Expected a unique compound index on user and opportunity"
    );
});


test("Registration should reject missing required fields", async () => {
    const response = await request(app)
        .post("/api/auth/register")
        .send({});

    assert.equal(response.status, 400);
    assert.match(response.body.message, /required/i);
});

test("Registration should reject an invalid email", async () => {
    const response = await request(app)
        .post("/api/auth/register")
        .send({
            name: "Test User",
            username: "testuser",
            email: "invalid-email",
            password: "password123"
        });

    assert.equal(response.status, 400);
    assert.match(response.body.message, /valid email/i);
});

test("Registration should reject a username shorter than 3 characters", async () => {
    const response = await request(app)
        .post("/api/auth/register")
        .send({
            name: "Test User",
            username: "ab",
            email: "shortuser@example.com",
            password: "password123"
        });

    assert.equal(response.status, 400);
    assert.match(response.body.message, /username must be between 3 and 30/i);
});

test("Registration should reject invalid username characters", async () => {
    const response = await request(app)
        .post("/api/auth/register")
        .send({
            name: "Test User",
            username: "test user!",
            email: "invaliduser@example.com",
            password: "password123"
        });

    assert.equal(response.status, 400);
    assert.match(response.body.message, /letters, numbers/i);
});

test("Registration should reject passwords shorter than 6 characters", async () => {
    const response = await request(app)
        .post("/api/auth/register")
        .send({
            name: "Test User",
            username: "shortpass",
            email: "shortpass@example.com",
            password: "123"
        });

    assert.equal(response.status, 400);
    assert.match(response.body.message, /at least 6 characters/i);
});


test("Registration should create a user and hash the password", async () => {
    const response = await request(app)
        .post("/api/auth/register")
        .send({
            name: "Integration Test User",
            username: "integrationuser",
            email: "integration@example.com",
            password: "testpass123",
            branch: "Artificial Intelligence",
            year: 3,
            skills: ["Python", "Machine Learning"]
        });

    assert.equal(response.status, 201);
    assert.equal(response.body.user.email, "integration@example.com");
    assert.equal(response.body.user.emailVerified, false);

    const savedUser = await User.findOne({
        email: "integration@example.com"
    }).select("+password");

    assert.ok(savedUser);
    assert.notEqual(savedUser.password, "testpass123");
    assert.equal(
        await bcrypt.compare("testpass123", savedUser.password),
        true
    );
});

test("Registration should reject an existing email", async () => {
    const response = await request(app)
        .post("/api/auth/register")
        .send({
            name: "Another User",
            username: "anotheruser",
            email: "integration@example.com",
            password: "testpass123"
        });

    assert.equal(response.status, 400);
    assert.match(response.body.message, /email already exists/i);
});

test("Registration should reject an existing username", async () => {
    const response = await request(app)
        .post("/api/auth/register")
        .send({
            name: "Another User",
            username: "integrationuser",
            email: "another@example.com",
            password: "testpass123"
        });

    assert.equal(response.status, 400);
    assert.match(response.body.message, /username is already taken/i);
});


test("Unverified users should not be allowed to log in", async () => {
    const response = await request(app)
        .post("/api/auth/login")
        .send({
            email: "integration@example.com",
            password: "testpass123"
        });

    assert.equal(response.status, 403);
    assert.match(response.body.message, /verify your email/i);
});

test("Login should reject an incorrect password", async () => {
    const response = await request(app)
        .post("/api/auth/login")
        .send({
            email: "integration@example.com",
            password: "wrongpassword"
        });

    assert.equal(response.status, 401);
    assert.match(response.body.message, /invalid email or password/i);
});

test("Email verification should activate the registered account", async () => {
    const user = await User.findOne({
        email: "integration@example.com"
    }).select("+emailVerificationToken +emailVerificationExpires");

    assert.ok(user);
    assert.ok(user.emailVerificationToken);

    const response = await request(app)
        .get("/api/auth/verify-email")
        .query({ token: user.emailVerificationToken });

    assert.equal(response.status, 200);
    assert.match(response.body.message, /verified successfully/i);

    const updatedUser = await User.findById(user._id)
        .select("+emailVerificationToken +emailVerificationExpires");

    assert.equal(updatedUser.emailVerified, true);
    assert.equal(updatedUser.emailVerificationToken, undefined);
    assert.equal(updatedUser.emailVerificationExpires, undefined);
});

test("Verified users should be able to log in", async () => {
    const response = await request(app)
        .post("/api/auth/login")
        .send({
            email: "integration@example.com",
            password: "testpass123"
        });

    assert.equal(response.status, 200);
    assert.ok(response.body.token);
    assert.equal(response.body.user.email, "integration@example.com");
    assert.equal(response.body.user.emailVerified, true);
});


test("Unknown API routes should return 404", async () => {
    const response = await request(app)
        .get("/api/this-route-does-not-exist");

    assert.equal(response.status, 404);
    assert.equal(response.body.message, "API route not found");
});
