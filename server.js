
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
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/mobile", mobileRoutes);
app.use("/api/conflict", conflictRoutes);
// Temporary conflict route test
app.get("/api/conflict/test", (req, res) => {
    res.json({
        success: true,
        message: "Conflict route is registered!"
    });
});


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
