const express = require("express");
const router = express.Router();

// Help chatbot
router.post("/chat", (req, res) => {
    res.json({
        success: true,
        message: "Help Chat API is working"
    });
});

module.exports = router;