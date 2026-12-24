import { useState } from "react";
import api, { errorMessage } from "../api";

// ML features and their corresponding Firebase fields
const flags = [
  ["Reassigned", "Number was reassigned", "reassigned"],
  ["Old_UPI_Mapping", "Old UPI mapping exists", "oldUPIMapping"],
  ["Old_Bank_Mapping", "Old bank mapping exists", "oldBankMapping"],
  ["Multiple_Identity_Records", "Multiple identity records", "multipleIdentityRecords"],
  ["Ownership_Mismatch", "Ownership mismatch", "ownershipMismatch"],
  ["Unresolved_Mapping", "Unresolved mapping", "unresolvedMapping"],
  ["New_Device", "New device detected", "newDevice"],
];

const isTrue = (v) => ["true", "yes", "1"].includes(String(v).toLowerCase());

export default function RiskForm({ record }) {
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  async function submit(event) {
    event.preventDefault();

    const form = new FormData(event.target);

    // Get feature values directly from Firebase record
    const body = Object.fromEntries(
      flags.map(([key, , field]) => [
        key,
        isTrue(record?.[field]) ? 1 : 0
      ])
    );

    body.Days_Since_Revocation = Number(form.get("days"));
    body.Recovery_Attempts = Number(form.get("attempts"));

    setError(null);
    setResult(null);

    try {
      setResult((await api.post("/ml/predict", body)).data);
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  return (
    <form className="info-card form wide" onSubmit={submit}>

      <h3>AI risk assessment</h3>

      <p>
        Risk indicators identified from the mobile number record.
      </p>

      {/* Read-only bullet points */}
      <ul className="risk-indicators">
        {flags.map(([key, label, field]) => (
          <li key={key}>
            {label}: <strong>
              {isTrue(record?.[field]) ? "Yes" : "No"}
            </strong>
          </li>
        ))}
      </ul>

      <label>
        Days since revocation
        <input
          name="days"
          type="number"
          min="0"
          defaultValue={record?.daysSinceRevocation ?? 0}
          required
        />
      </label>

      <label>
        Recovery attempts
        <input
          name="attempts"
          type="number"
          min="0"
          defaultValue={record?.recoveryAttempts ?? 0}
          required
        />
      </label>

      <button className="primary-button" type="submit">
        Predict risk
      </button>

      {error && <p className="error" role="alert">{error}</p>}

      {result && (
        <p role="status">
          Predicted risk:{" "}
          <strong>
            {result.predicted_risk} ({result.confidence}%)
          </strong>
        </p>
      )}

    </form>
  );
}