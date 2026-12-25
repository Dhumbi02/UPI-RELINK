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

# Features in the exact training order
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

# Validate input
for feature in features:
    if feature not in input_data:
        raise ValueError(f"Missing feature: {feature}")

# Prepare input
sample = pd.DataFrame(
    [[input_data[feature] for feature in features]],
    columns=features
)

# Predict risk
prediction = model.predict(sample)[0]

# Calculate confidence
probabilities = model.predict_proba(sample)[0]
predicted_index = list(model.classes_).index(prediction)

confidence = round(
    float(probabilities[predicted_index]) * 100,
    2
)

result = {
    "predicted_risk": str(prediction),
    "confidence": confidence
}

# Output JSON only
print(json.dumps(result))