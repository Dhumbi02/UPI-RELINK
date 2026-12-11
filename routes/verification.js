const express = require("express");
const router = express.Router();

// Verify mobile number identity
router.post("/check", (req, res) => {
    res.json({
        success: true,
        message: "Verification API is working",
        receivedData: req.body
    });
});

module.exports = router;