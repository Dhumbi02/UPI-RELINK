
const express = require("express");
const router = express.Router();
const { PythonShell } = require("python-shell");
const path = require("path");
const fs = require("fs");

const mlPath = path.join(__dirname, "..", "ML");

// PYTHON_PATH, else the ML virtual environment, else the system Python
const venvPython = process.platform === "win32"
    ? path.join(mlPath, "venv", "Scripts", "python.exe")
    : path.join(mlPath, "venv", "bin", "python");

const pythonPath = process.env.PYTHON_PATH ||
    (fs.existsSync(venvPython)
        ? venvPython
        : process.platform === "win32" ? "python" : "python3");

router.post("/predict", async (req, res) => {
    try {
        const requiredFeatures = [
            "Reassigned",
            "Days_Since_Revocation",
            "Old_UPI_Mapping",
            "Old_Bank_Mapping",
            "Multiple_Identity_Records",
            "Ownership_Mismatch",
            "Unresolved_Mapping",
            "New_Device",
            "Recovery_Attempts"
        ];

        for (const feature of requiredFeatures) {
            if (
                req.body[feature] === undefined ||
                !Number.isFinite(req.body[feature])
            ) {
                return res.status(400).json({
                    error: `Missing or invalid feature: ${feature}`
                });
            }
        }

        const options = {
            mode: "text",
            pythonPath,
            scriptPath: path.join(mlPath, "src"),
            args: [JSON.stringify(req.body)]
        };

        const output = await PythonShell.run("predict.py", options);

        const result = JSON.parse(output.join("\n"));

        res.json(result);

    } catch (error) {
        console.error("ML Prediction Error:", error);

        res.status(500).json({
            error: "ML prediction failed"
        });
    }
});

module.exports = router;
