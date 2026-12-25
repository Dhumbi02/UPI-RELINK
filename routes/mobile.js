const express = require("express");
const router = express.Router();

const db = require("../firebase");

const { detectReassignment } =
    require("../services/reassignmentDetection");


// ADD MOBILE NUMBER RECORD

router.post("/add", async (req, res) => {

    try {

        const {
            mobileNumber,
            previousOwnerId,
            currentOwnerId,
            previousActivationDate,
            previousDeactivationDate,
            currentActivationDate,
            reassigned,
            previousUPIMapping,
            mappingStatus
        } = req.body;


        // Validate mobile number
        if (!/^[6-9]\d{9}$/.test(mobileNumber || "")) {

            return res.status(400).json({
                success: false,
                message: "Enter a valid 10-digit Indian mobile number"
            });

        }


        // Validate required fields
        if (
            !previousOwnerId ||
            !currentOwnerId ||
            !previousActivationDate ||
            !previousDeactivationDate ||
            !currentActivationDate ||
            typeof reassigned !== "boolean" ||
            typeof previousUPIMapping !== "boolean" ||
            !mappingStatus
        ) {

            return res.status(400).json({
                success: false,
                message: "Required ownership information is missing"
            });

        }


        // Store record in Firebase
        const mobileRef = db.ref("mobileNumbers").push();

        await mobileRef.set({

            // Keep oldNumber for compatibility
            // with the existing mobile lookup
            oldNumber: mobileNumber,
            mobileNumber,

            previousOwnerId,
            currentOwnerId,

            previousActivationDate,
            previousDeactivationDate,
            currentActivationDate,

            reassigned,
            previousUPIMapping,
            mappingStatus,

            createdAt: new Date().toISOString()

        });


        res.status(201).json({

            success: true,
            message: "Mobile number record added successfully",
            recordId: mobileRef.key

        });

    }

    catch (error) {

        res.status(500).json({

            success: false,
            message: error.message

        });

    }

});


// CHECK MOBILE NUMBER FOR POSSIBLE REASSIGNMENT

router.get("/check/:number", async (req, res) => {

    try {

        const number = req.params.number;


        // Validate mobile number
        if (!/^[6-9]\d{9}$/.test(number)) {

            return res.status(400).json({

                success: false,
                message: "Invalid mobile number"

            });

        }


        // First check direct-key records under mobileNumbers/${number}
        let snapshot = await db
            .ref(`mobileNumbers/${number}`)
            .once("value");

        // Fallback to existing oldNumber query format
        if (!snapshot.exists()) {
            snapshot = await db
                .ref("mobileNumbers")
                .orderByChild("oldNumber")
                .equalTo(number)
                .once("value");
        }


        // No previous record
        if (!snapshot.exists()) {

            return res.json({

                success: true,
                found: false,
                mobileNumber: number,
                message: "No previous mobile number record found."

            });

        }


        // Direct-key record is a single object; query results are keyed objects
        const entries = snapshot.key === number
            ? [[number, snapshot.val()]]
            : Object.entries(snapshot.val());


        // Run detection service on each individual record
        const results = entries.map(([recordId, record]) => ({
            recordId,
            mobileNumber:
                record.mobileNumber ||
                record.MobileNumber ||
                number,
            record,
            detection: detectReassignment(record)
        }));


        res.json({

            success: true,
            found: true,
            mobileNumber: number,
            results

        });

    }

    catch (error) {

        res.status(500).json({

            success: false,
            message: error.message

        });

    }

});


module.exports = router;