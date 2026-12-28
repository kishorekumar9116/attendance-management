const express = require("express");
const cors = require("cors");
require("dotenv").config();

const studentRoutes = require("./src/routes/studentRoutes");

const app = express();

// Middleware
app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());

// Health check
app.get("/", (req, res) => {
    res.json({
        message: "Attendance API is running"
    });
});

// Student API routes
app.use("/api/students", studentRoutes);

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});