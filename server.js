
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const historyRoutes = require("./routes/history");
const verificationRoutes = require("./routes/verification");
const bulkScanRoutes = require("./routes/BulkScan");
const helpRoutes = require("./routes/help");
const mlRoutes = require("./routes/ml");
const mobileRoutes = require("./routes/mobile");
const conflictRoutes = require("./routes/conflict");
const authRoutes = require("./routes/auth");
const complaintRoutes = require("./routes/complaint");
const notificationRoutes = require("./routes/notification");
const riskRoutes = require("./routes/risk");
const auditRoutes = require("./routes/audit");
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/complaint", complaintRoutes);
app.use("/api/notification", notificationRoutes);
app.use("/api/risk", riskRoutes);
app.use("/api/audit", auditRoutes);
app.use("/api/mobile", mobileRoutes);
app.use("/api/conflict", conflictRoutes);

// Existing routes
app.use("/api/history", historyRoutes);
app.use("/api/verification", verificationRoutes);
app.use("/api/bulk-scan", bulkScanRoutes);
app.use("/api/help", helpRoutes);

// ML prediction route
app.use("/api/ml", mlRoutes);

// Backend test route
app.get("/", (req, res) => {
    res.send("UPI ReLink Backend is Running! - updated server 123");
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
