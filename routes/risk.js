const express = require("express");
const router = express.Router();
const db = require("../firebase");


// Save Risk Score
router.post("/save", async (req, res) => {

    try {

        const {
            complaintId,
            score,
            level
        } = req.body;


        const riskRef = db.ref("riskScores").push();


        await riskRef.set({

            complaintId,
            score,
            level,
            createdAt: new Date().toISOString()

        });


        res.json({

            success: true,
            message: "Risk score saved successfully"

        });


    } catch(error) {

        res.status(500).json({

            success:false,
            message:error.message

        });

    }

});


// Get Risk Score by Complaint ID
router.get("/:complaintId", async (req, res) => {

    try {

        const complaintId = req.params.complaintId;


        const snapshot = await db
            .ref("riskScores")
            .orderByChild("complaintId")
            .equalTo(complaintId)
            .once("value");


        res.json({

            success:true,
            riskScore:snapshot.val()

        });


    } catch(error) {

        res.status(500).json({

            success:false,
            message:error.message

        });

    }

});


module.exports = router;