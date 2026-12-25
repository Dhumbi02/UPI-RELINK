const express = require("express");
const router = express.Router();
const db = require("../firebase");
const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../config");

// Register API
router.post("/register", async (req, res) => {
    try {
        const { name, mobile, email } = req.body;

        if (!name || !email || !/^[6-9]\d{9}$/.test(String(mobile || ""))) {
            return res.status(400).json({
                success: false,
                message: "Name, email and a valid 10-digit mobile number are required."
            });
        }

        const existing = (await db.ref("users").once("value")).val() || {};

        if (Object.values(existing).some(user => user.mobile === mobile)) {
            return res.status(409).json({
                success: false,
                message: "This mobile number is already registered. Please log in."
            });
        }

        const newUser = db.ref("users").push();

        await newUser.set({
            name,
            mobile,
            email
        });

        res.json({
            success: true,
            message: "User Registered Successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error saving user"
        });
    }
});

// Login API
router.post("/login", async (req, res) => {
    try {
        const { mobile } = req.body;

        const snapshot = await db.ref("users").once("value");
        const users = snapshot.val();

        let foundUser = null;

        if (users) {
            for (let key in users) {
                if (users[key].mobile === mobile) {
                    foundUser = users[key];
                    break;
                }
            }
        }

      if (foundUser) {

    const token = jwt.sign(
        {
            mobile: foundUser.mobile
        },
        JWT_SECRET,
        {
            expiresIn: "1h"
        }
    );

    return res.json({
        success: true,
        message: "Login Successful",
        token: token,
        user: foundUser
    });
}
        res.status(404).json({
            success: false,
            message: "User Not Found"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;