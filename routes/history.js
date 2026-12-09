const express = require("express");
const router = express.Router();

// GET ownership history
router.get("/", (req, res) => {
    res.json({
        message: "Number history API working"
    });
});

module.exports = router;