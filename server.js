
const express = require("express");
const cors = require("cors");
require("dotenv").config();
const authenticate = require("./middleware/authMiddleware");
const authorizeRole = require("./middleware/roleMiddleware");
const clubRoutes = require("./routes/clubRoutes");
const announcementRoutes = require("./routes/announcementRoutes");
const eventRoutes = require("./routes/eventRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const applicationRoutes = require("./routes/applicationRoutes");
const budgetRoutes = require("./routes/budgetRoutes");
const reportRoutes = require("./routes/reportRoutes");
const profileRoutes = require("./routes/profileRoutes");
const path = require("path");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");


const db = require("./config/database");
const authRoutes = require("./routes/authRoutes");

const app = express();

if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
}

app.disable("x-powered-by");

app.use(helmet({
    contentSecurityPolicy: false
}));

if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is missing");
    process.exit(1);
}

app.use(express.json({ limit: "100kb" }));
app.use(express.static(path.join(__dirname, "frontend")));

const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 500,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many requests. Try again later."
    }
});

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many attempts. Try again later."
    }
});

app.use("/api", apiLimiter);

app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);


// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/clubs", clubRoutes);
app.use(
    "/api/clubs/:clubId/announcements",
    announcementRoutes
);
app.use("/api/clubs/:clubId/events", eventRoutes);
app.use("/api/auth", authRoutes);

app.use("/api/clubs/:clubId/announcements", announcementRoutes);

app.use("/api/clubs/:clubId/events", eventRoutes);

app.use("/api/clubs/:clubId/attendance", attendanceRoutes);

app.use("/api/clubs", clubRoutes);
app.use("/api/auth", authRoutes);

app.use("/api/clubs/:clubId/announcements", announcementRoutes);

app.use("/api/clubs/:clubId/events", eventRoutes);

app.use("/api/clubs/:clubId/attendance", attendanceRoutes);

app.use("/api/clubs/:clubId/applications", applicationRoutes);

app.use("/api/clubs", clubRoutes);
app.use("/api/auth", authRoutes);

app.use("/api/clubs/:clubId/announcements", announcementRoutes);

app.use("/api/clubs/:clubId/events", eventRoutes);

app.use("/api/clubs/:clubId/attendance", attendanceRoutes);

app.use("/api/clubs/:clubId/applications", applicationRoutes);

app.use("/api/clubs/:clubId/budget", budgetRoutes);

app.use("/api/clubs", clubRoutes);

app.use("/api/auth", authRoutes);

app.use("/api/clubs/:clubId/announcements", announcementRoutes);

app.use("/api/clubs/:clubId/events", eventRoutes);

app.use("/api/clubs/:clubId/attendance", attendanceRoutes);

app.use("/api/clubs/:clubId/applications", applicationRoutes);

app.use("/api/clubs/:clubId/budget", budgetRoutes);

app.use("/api/clubs/:clubId/reports", reportRoutes);

app.use("/api/clubs", clubRoutes);


app.use("/api/auth", authRoutes);

app.use("/api/profile", profileRoutes);

app.use("/api/clubs/:clubId/announcements", announcementRoutes);

app.use("/api/clubs/:clubId/events", eventRoutes);

app.use("/api/clubs/:clubId/attendance", attendanceRoutes);

app.use("/api/clubs/:clubId/applications", applicationRoutes);

app.use("/api/clubs/:clubId/budget", budgetRoutes);

app.use("/api/clubs/:clubId/reports", reportRoutes);

app.use("/api/clubs", clubRoutes);


// Main route
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Club System Backend is working!"
    });
});

// Database test
app.get("/api/test-db", async (req, res) => {
    try {
        await db.query("SELECT 1");

        res.json({
            success: true,
            message: "Database connected successfully!"
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            success: false,
            message: "Database connection failed!"
        });
    }
});


// API 404 Error
app.use("/api", (req, res) => {
    res.status(404).json({
        success: false,
        message: "API endpoint not found"
    });
});

// Global Error Handler
app.use((error, req, res, next) => {
    console.error(error.message);

    if (res.headersSent) {
        return next(error);
    }

    const status = error.status || 500;

    res.status(status).json({
        success: false,
        message: status === 500
            ? "Internal server error"
            : "Invalid request"
    });
});

const PORT = Number(process.env.PORT) || 8080;

// Member болон Leader эрх шалгах
app.get(
    "/api/clubs/:clubId/member-test",
    authenticate,
    authorizeRole("member", "leader"),
    (req, res) => {
        res.json({
            success: true,
            role: req.membership.role,
            message: "Member access granted"
        });
    }
);

// Зөвхөн Leader эрх шалгах
app.get(
    "/api/clubs/:clubId/leader-test",
    authenticate,
    authorizeRole("leader"),
    (req, res) => {
        res.json({
            success: true,
            role: req.membership.role,
            message: "Leader access granted"
        });
    }
);


const server = app.listen(PORT, "0.0.0.0");
server.on("listening", () => {
    console.log(`Server running on port ${PORT}`);
});

server.on("error", (error) => {
    console.error("Server error:", error.message);
    process.exit(1);
});
