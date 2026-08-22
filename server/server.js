const express = require("express");
const cors = require("cors");
require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const opportunityRoutes = require("./routes/opportunityRoutes");
const resourceRoutes = require("./routes/resourceRoutes");
const recommendationRoutes = require("./routes/recommendationRoutes");
const preparationRoutes =
    require("./routes/preparationRoutes");
const questionRoutes =
    require("./routes/questionRoutes");
const mockTestRoutes =
    require("./routes/mockTestRoutes");


const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/opportunities", opportunityRoutes);
app.use("/api/resources", resourceRoutes);
app.use("/api/recommendations",recommendationRoutes);
app.use(
    "/api/preparation",
    preparationRoutes
);
app.use(
    "/api/questions",
    questionRoutes
);
app.use(
    "/api/mock-tests",
    mockTestRoutes
);



mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected successfully");
    })
    .catch((error) => {
        console.log("MongoDB connection failed", error);
    });


// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        status: "error",
        message: err.message || "Internal Server Error"
    });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port: ${PORT}`);
});


app.get("/", (req, res) => {
    res.send("Student Opportunity Platform API is running!");
});

app.post("/", async (req, res) => {
    console.log(req.body);
    const user = new User(req.body);
    await user.save();
    res.json({
    status: "success",
    message: "User saved successfully"
    });
});