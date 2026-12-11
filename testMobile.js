const  db = require("./firebase");

async function testMobile() {

    const mobileNumber = "9876543210";

    const data = {

       

        MobileNumber: mobileNumber,

        previousOwnerId: "USER002",

        currentOwnerId: "USER005",

        previousUPIMapping: true,

      

    };


    // Detect reassignment
    const reassigned =
        data.previousOwnerId !== data.currentOwnerId;


    const finalData = {

        ...data,

        reassigned: reassigned,

        createdAt: new Date().toISOString()

    };


    await db
        .ref("mobileNumbers/" + mobileNumber)
        .set(finalData);


    console.log("Saved successfully");
    console.log(finalData);

}


testMobile();