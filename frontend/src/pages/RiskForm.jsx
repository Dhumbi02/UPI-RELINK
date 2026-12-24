import { useState } from "react";
import api, { errorMessage } from "../api";

// [model feature, label, field name in the Firebase record]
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
    const body = Object.fromEntries(flags.map(([key]) => [key, form.has(key) ? 1 : 0]));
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
      <p>Pre-filled from the record where available. Review the values before running.</p>
      {flags.map(([key, label, field]) => (
        <label key={key} className="check">
          <input type="checkbox" name={key} defaultChecked={isTrue(record[field])} />
          {label}
        </label>
      ))}
      <label>
        Days since revocation
        <input name="days" type="number" min="0" defaultValue={record.daysSinceRevocation} required />
      </label>
      <label>
        Recovery attempts
        <input name="attempts" type="number" min="0" defaultValue={record.recoveryAttempts} required />
      </label>
      <button className="primary-button">Predict risk</button>
      {error && <p className="error" role="alert">{error}</p>}
      {result && (
        <p role="status">
          Predicted risk: <strong>{result.predicted_risk}</strong> (
          {Object.entries(result.probabilities)
            .map(([level, p]) => `${level} ${Math.round(p * 100)}%`)
            .join(", ")}
          )
        </p>
      )}
    </form>
  );
}
