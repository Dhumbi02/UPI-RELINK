const express = require("express");
const router = express.Router();
const db = require("../firebase");


// Add Mobile Number Record
router.post("/add", async (req, res) => {

    try {

        const {
            oldNumber,
            currentMobileNumber,
            previousOwnerId,
            currentOwnerId,
            previousUPIMapping,
            linkedUPI,
            
        } = req.body;
        const reassigned = previousOwnerId !== currentOwnerId;

        const mobileRef = db.ref("mobileNumbers").push();


     await mobileRef.set({

    oldNumber,
    currentMobileNumber,
    previousOwnerId,
    currentOwnerId,
    previousUPIMapping,
    reassigned,
    createdAt: new Date().toISOString()

});


        res.json({

            success: true,
            message: "Mobile number added successfully"

        });


    } catch(error) {

        res.status(500).json({

            success:false,
            message:error.message

        });

    }

});


// Check Mobile Number
router.get("/check/:number", async (req, res) => {

    try {

        const number = req.params.number;


        const snapshot = await db
            .ref("mobileNumbers")
            .orderByChild("oldNumber")
            .equalTo(number)
            .once("value");


        if(snapshot.exists()) {

            res.json({

                success:true,
                found:true,
                data:snapshot.val()

            });

        } else {

            res.json({

                success:true,
                found:false,
                message:"No previous record found"

            });

        }


    } catch(error) {

        res.status(500).json({

            success:false,
            message:error.message

        });

    }

});


module.exports = router;