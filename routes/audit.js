const express = require("express");
const router = express.Router();
const db = require("../firebase");


// Add Audit Log
router.post("/add", async (req, res) => {

    try {

        const {
            action,
            userId,
            details
        } = req.body;


        const auditRef = db.ref("auditLogs").push();


        await auditRef.set({

            action,
            userId,
            details,
            createdAt: new Date().toISOString()

        });


        res.json({

            success: true,
            message: "Audit log added successfully"

        });


    } catch(error) {

        res.status(500).json({

            success:false,
            message:error.message

        });

    }

});


// Get All Audit Logs
router.get("/all", async (req, res) => {

    try {

        const snapshot = await db
            .ref("auditLogs")
            .once("value");


        res.json({

            success:true,
            logs:snapshot.val()

        });


    } catch(error) {

        res.status(500).json({

            success:false,
            message:error.message

        });

    }

});


module.exports = router;