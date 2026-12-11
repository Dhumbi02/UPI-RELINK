const complaintRoutes = require("./routes/complaint");
const notificationRoutes = require("./routes/notification");
const authRoutes = require("./routes/auth");
const mobileRoutes = require("./routes/mobile");
const express = require("express");
const cors = require("cors");
const riskRoutes = require("./routes/risk");
const auditRoutes = require("./routes/audit");
require("dotenv").config();
const historyRoutes = require("./routes/history");
const verificationRoutes = require("./routes/verification");
const BulkScanRoutes = require("./routes/BulkScan");
const helpRoutes = require("./routes/help");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/notification", notificationRoutes);
app.use("/api/mobile",mobileRoutes);
app.use("/api/risk",riskRoutes);
app.use("/api/audit",auditRoutes);
app.use("/api/history", historyRoutes);
app.use("/api/verification", verificationRoutes);
app.use("/api/bulk-scan", BulkScanRoutes);
app.use("/api/help", helpRoutes);
// Test Route
app.get("/", (req, res) => {
    res.send("🚀 UPI ReLink Backend is Running!");
});

// Server
const PORT = process.env.PORT || 5000;
app.use("/api/auth", authRoutes);
app.use("/api/complaint",complaintRoutes);
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});