const express = require("express");
const router = express.Router();

const db = require("../firebase");
const {
    detectReassignment
} = require("../services/reassignmentDetection");

// Validate Indian mobile number
function isValidMobile(number) {
    return /^[6-9]\d{9}$/.test(number);
}

// Add a mobile number record
router.post("/add", async (req, res) => {
    try {
        const mobileNumber =
            String(req.body.mobileNumber || req.body.MobileNumber || "");

        if (!isValidMobile(mobileNumber)) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid 10-digit Indian mobile number."
            });
        }

        const mobileRef = db.ref(`mobileNumbers/${mobileNumber}`);

        const record = {
            ...req.body,
            mobileNumber,
            createdAt: req.body.createdAt || new Date().toISOString()
        };

        // Never overwrite an existing record accidentally
        const result = await mobileRef.transaction(current => {
            if (current !== null) {
                return;
            }
            return record;
        });

        if (!result.committed) {
            return res.status(409).json({
                success: false,
                message: "A record already exists for this number."
            });
        }

        return res.status(201).json({
            success: true,
            message: "Mobile number record added successfully.",
            data: result.snapshot.val()
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// Check mobile number and detect reassignment
router.get("/check/:number", async (req, res) => {
    try {
        const number = req.params.number;
        console.log("Requested number:", number);
        console.log("Firebase path:", `mobileNumbers/${number}`);

        if (!isValidMobile(number)) {
            return res.status(400).json({
                success: false,
                message: "Invalid mobile number."
            });
        }

        // First check the existing database-key structure
        let snapshot = await db
            .ref(`mobileNumbers/${number}`)
            .once("value");
            console.log("Firebase snapshot exists:", snapshot.exists());
console.log("Firebase snapshot data:", snapshot.val());

        // Support older records that use mobileNumber as a field
        if (!snapshot.exists()) {
            for (const field of ["mobileNumber", "MobileNumber", "oldNumber"]) {
                const result = await db
                    .ref("mobileNumbers")
                    .orderByChild(field)
                    .equalTo(number)
                    .once("value");

                if (result.exists()) {
                    snapshot = result;
                    break;
                }
            }
        }

        if (!snapshot.exists()) {
            return res.json({
                success: true,
                found: false,
                message: "No previous mobile number record found."
            });
        }

        const records = snapshot.val();

        // A direct-key record is a single object.
        // Legacy query results may contain multiple records.
        const entries = records.currentOwnerId !== undefined ||
            records.previousOwnerId !== undefined
            ? [[number, records]]
            : Object.entries(records);

        const results = entries.map(([recordId, record]) => ({
            recordId,
            mobileNumber:
                record.mobileNumber ||
                record.MobileNumber ||
                number,
            record,
            detection: detectReassignment(record)
        }));

        return res.json({
            success: true,
            found: true,
            mobileNumber: number,
            results
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;