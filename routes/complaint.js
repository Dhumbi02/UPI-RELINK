
const express = require("express");
const router = express.Router();
const db = require("../firebase");
const authMiddleware = require("../middleware/authMiddleware");

// Report Complaint
router.post("/report", authMiddleware, async (req, res) => {
    try {
        const {
            name,
            mobile,
            upiId,
            transactionId,
            amount,
            description
        } = req.body;

        if (!name || !mobile || !description) {
            return res.status(400).json({
                success: false,
                message: "Name, mobile number and description are required."
            });
        }

        const complaintRef = db.ref("complaints").push();

        await complaintRef.set({
            name,
            mobile,
            upiId: upiId || "",
            transactionId: transactionId || "",
            amount: amount || "",
            description,
            reportedBy: req.user.mobile,
            status: "Pending",
            createdAt: new Date().toISOString()
        });

        res.json({
            success: true,
            message: "Complaint submitted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});
// Complaints filed by the logged-in user
router.get("/mine", authMiddleware, async (req, res) => {
    try {
        const snapshot = await db.ref("complaints").once("value");

        const complaints = Object.entries(snapshot.val() || {})
            .filter(([, c]) => (c.reportedBy || c.mobile) === req.user.mobile)
            .map(([id, c]) => ({ id, ...c }))
            .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));

        res.json({ success: true, complaints });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Get All Complaints
router.get("/list", authMiddleware, async (req, res) => {
    try {
        const snapshot = await db.ref("complaints").once("value");

        res.json({
            success: true,
            complaints: snapshot.val()
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});
// Update Complaint Status
router.put("/update/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        await db.ref(`complaints/${id}`).update({
            status
        });

        res.json({
            success: true,
            message: "Complaint status updated successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});
// Update ML Fraud Prediction
router.put("/ml-result/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { riskLevel, riskScore } = req.body;

        await db.ref(`complaints/${id}`).update({
            riskLevel,
            riskScore
        });

        res.json({
            success: true,
            message: "ML prediction updated successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});
// Admin Dashboard - Get All Complaints
router.get("/admin/all", async (req, res) => {
    try {
        const snapshot = await db.ref("complaints").once("value");

        const complaints = snapshot.val();

        res.json({
            success: true,
            totalComplaints: complaints ? Object.keys(complaints).length : 0,
            complaints: complaints || {}
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});
module.exports = router;