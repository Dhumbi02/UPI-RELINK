const express = require("express");
const router = express.Router();
const db = require("../firebase");

// Send Notification
router.post("/send", async (req, res) => {

    try {

        const {
            userId,
            message
        } = req.body;


        const notificationRef = db.ref("notifications").push();


        await notificationRef.set({

            userId,
            message,
            status: "Unread",
            createdAt: new Date().toISOString()

        });


        res.json({

            success: true,
            message: "Notification sent successfully"

        });


    } catch (error) {

        res.status(500).json({

            success: false,
            message: error.message

        });

    }

});


// Get User Notifications
router.get("/:userId", async (req, res) => {

    try {

        const { userId } = req.params;


        const snapshot = await db
            .ref("notifications")
            .orderByChild("userId")
            .equalTo(userId)
            .once("value");


        res.json({

            success: true,
            notifications: snapshot.val()

        });


    } catch(error) {

        res.status(500).json({

            success:false,
            message:error.message

        });

    }

});


module.exports = router;