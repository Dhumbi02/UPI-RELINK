const express = require("express");
const router = express.Router();

// Bulk scan mobile numbers
router.post("/", (req, res) => {
    res.json({
        success: true,
        message: "Bulk Scan API is working"
    });
});

module.exports = router;