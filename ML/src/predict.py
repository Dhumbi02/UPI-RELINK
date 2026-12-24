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
    "Unresolved_Mapping",
    "New_Device",
    "Recovery_Attempts"
]

sample = pd.DataFrame([input_data], columns=features)

# Predict risk
prediction = model.predict(sample)[0]

# Probability scores
probabilities = model.predict_proba(sample)[0]

# Get probability of the predicted class only
predicted_index = list(model.classes_).index(prediction)

confidence = round(
    float(probabilities[predicted_index]) * 100,
    2
)

result = {
    "predicted_risk": str(prediction),
    "confidence": confidence
}


# Output JSON only for Node.js
print(json.dumps(result))