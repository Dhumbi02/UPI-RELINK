import { useState } from "react";
import api, { errorMessage } from "../api";
import RiskForm from "./RiskForm";

export default function CheckMobile() {
  const [number, setNumber] = useState("");
  const [result, setResult] = useState(null);
  const [conflict, setConflict] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function run(action) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  const check = (event) => {
    event.preventDefault();
    setResult(null);
    setConflict(null);
    run(async () => setResult((await api.get(`/mobile/check/${number}`)).data));
  };

  const checkConflict = () =>
    run(async () =>
      setConflict((await api.post("/conflict/check", { mobileNumber: result.mobileNumber })).data),
    );

  return (
    <>
      <form className="info-card form" onSubmit={check}>
        <label>
          Mobile number
          <input
            value={number}
            onChange={(e) => setNumber(e.target.value.replace(/\D/g, ""))}
            inputMode="numeric"
            pattern="[6-9][0-9]{9}"
            maxLength={10}
            required
          />
        </label>
        <button className="primary-button" disabled={busy}>Check number</button>
        {error && <p className="error" role="alert">{error}</p>}
      </form>

      {result && !result.found && <div className="info-card"><p>{result.message}</p></div>}

      {result?.results?.map(({ recordId, record, detection }) => (
        <div key={recordId}>
          <div className="info-card">
            <h3>
              {result.mobileNumber}{" "}
              <span className={`badge ${detection.verificationRequired ? "warn" : "ok"}`}>
                {detection.verificationRequired ? "Review required" : "No flag"}
              </span>
            </h3>
            {detection.reasons.map((reason) => <p key={reason}>• {reason}</p>)}
            {detection.dataQualityWarnings.map((w) => <p key={w} className="error">{w}</p>)}
            <button className="primary-button" onClick={checkConflict} disabled={busy}>
              Check identity conflict
            </button>
          </div>
          <RiskForm record={record} />
        </div>
      ))}

      {conflict && (
        <div className="info-card">
          <h3>{conflict.conflictFound ? conflict.message : "No identity conflict found."}</h3>
          {(conflict.data?.detection || conflict.detection)?.reasons.map((r) => <p key={r}>• {r}</p>)}
          {conflict.conflictId && <p>Reference: {conflict.conflictId}</p>}
        </div>
      )}
    </>
  );
}
