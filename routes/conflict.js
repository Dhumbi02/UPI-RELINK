
const express = require("express");
const router = express.Router();

const db = require("../firebase");

const {
    detectIdentityConflict
} = require("../services/conflictDetection");

function isValidMobile(number) {
    return /^[6-9]\d{9}$/.test(number);
}

// 1. Check identity conflict
router.post("/check", async (req, res) => {
    try {
        const mobileNumber = String(
            req.body.mobileNumber || ""
        ).trim();

        if (!isValidMobile(mobileNumber)) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid 10-digit Indian mobile number."
            });
        }

        const snapshot = await db
            .ref(`mobileNumbers/${mobileNumber}`)
            .once("value");

        if (!snapshot.exists()) {
            return res.status(404).json({
                success: false,
                message: "Mobile number record not found."
            });
        }

        const record = snapshot.val();

        const detection = detectIdentityConflict(record);

        if (!detection.conflictDetected) {
            return res.json({
                success: true,
                conflictFound: false,
                mobileNumber,
                detection
            });
        }

        // Reuse an open conflict instead of creating a duplicate on each check
        const existing = await db
            .ref("identityConflicts")
            .orderByChild("mobileNumber")
            .equalTo(mobileNumber)
            .once("value");

        const open = Object.entries(existing.val() || {})
            .find(([, item]) => item.status === "PENDING");

        if (open) {
            return res.json({
                success: true,
                conflictFound: true,
                message: "Identity conflict already under review.",
                conflictId: open[0],
                data: open[1]
            });
        }

        // Store the detected conflict in Firebase
        const conflictRef = db.ref("identityConflicts").push();

        const conflictRecord = {
            mobileNumber,
            detection,
            originalRecord: record,
            status: "PENDING",
            createdAt: new Date().toISOString(),
            resolvedAt: null
        };

        await conflictRef.set(conflictRecord);

        return res.status(201).json({
            success: true,
            conflictFound: true,
            message: "Identity conflict detected.",
            conflictId: conflictRef.key,
            data: conflictRecord
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// 2. Get conflicts for a mobile number
router.get("/:mobileNumber", async (req, res) => {
    try {
        const mobileNumber = req.params.mobileNumber;
        

        if (!isValidMobile(mobileNumber)) {
            return res.status(400).json({
                success: false,
                message: "Invalid mobile number."
            });
        }

        const snapshot = await db
            .ref("identityConflicts")
            .orderByChild("mobileNumber")
            .equalTo(mobileNumber)
            .once("value");

        return res.json({
            success: true,
            mobileNumber,
            conflicts: snapshot.exists()
                ? Object.entries(snapshot.val()).map(([id, data]) => ({
                    conflictId: id,
                    ...data
                }))
                : []
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// 3. Get conflict details by ID
router.get("/details/:conflictId", async (req, res) => {
    try {
        const { conflictId } = req.params;

        const snapshot = await db
            .ref(`identityConflicts/${conflictId}`)
            .once("value");

        if (!snapshot.exists()) {
            return res.status(404).json({
                success: false,
                message: "Conflict record not found."
            });
        }

        return res.json({
            success: true,
            conflictId,
            data: snapshot.val()
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// 4. Resolve an identity conflict
router.put("/resolve/:conflictId", async (req, res) => {
    try {
        const { conflictId } = req.params;

        const snapshot = await db
            .ref(`identityConflicts/${conflictId}`)
            .once("value");

        if (!snapshot.exists()) {
            return res.status(404).json({
                success: false,
                message: "Conflict record not found."
            });
        }

        const { resolutionNotes, resolvedBy } = req.body;

        if (!resolutionNotes || !resolvedBy) {
            return res.status(400).json({
                success: false,
                message: "resolutionNotes and resolvedBy are required."
            });
        }

        await db.ref(`identityConflicts/${conflictId}`).update({
            status: "RESOLVED",
            resolutionNotes,
            resolvedBy,
            resolvedAt: new Date().toISOString()
        });

        return res.json({
            success: true,
            message: "Identity conflict resolved successfully.",
            conflictId
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;