import sys
import json
import joblib
import pandas as pd
import os

# Load trained model
model_path = os.path.join(
    os.path.dirname(__file__),
    "..",
    "models",
    "upi_relink_model.pkl"
)

model = joblib.load(model_path)

# Receive JSON input from Node.js
input_data = json.loads(sys.argv[1])

# Prepare input features in training order
features = [
    "Reassigned",
    "Days_Since_Revocation",
    "Old_UPI_Mapping",
    "Old_Bank_Mapping",
    "Multiple_Identity_Records",
    "Ownership_Mismatch",
    "Unresolved_Mapping",
    "New_Device",
    "Recovery_Attempts"
]

sample = pd.DataFrame([input_data], columns=features)

# Predict risk
prediction = model.predict(sample)[0]

# Probability scores
probabilities = model.predict_proba(sample)[0]

result = {
    "predicted_risk": str(prediction),
    "probabilities": {
        str(risk): round(float(probability), 4)
        for risk, probability in zip(model.classes_, probabilities)
    }
}

# Output JSON only for Node.js
print(json.dumps(result))