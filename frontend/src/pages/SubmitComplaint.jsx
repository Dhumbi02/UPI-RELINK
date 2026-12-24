import { useState } from "react";
import api, { errorMessage } from "../api";

export default function SubmitComplaint({ user }) {
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const form = event.target;
    setBusy(true);
    setStatus(null);
    try {
      const res = await api.post("/complaint/report", Object.fromEntries(new FormData(form)));
      setStatus({ ok: true, text: res.data.message });
      form.reset();
    } catch (error) {
      setStatus({ ok: false, text: errorMessage(error) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="info-card form" onSubmit={submit}>
      <label>Name<input name="name" defaultValue={user.name} required /></label>
      <label>Mobile number<input name="mobile" defaultValue={user.mobile} pattern="[6-9][0-9]{9}" required /></label>
      <label>UPI ID<input name="upiId" /></label>
      <label>Transaction ID<input name="transactionId" /></label>
      <label>Amount (₹)<input name="amount" type="number" min="0" step="0.01" /></label>
      <label>Description<textarea name="description" rows={4} required /></label>
      <button className="primary-button" disabled={busy}>Submit complaint</button>
      {status && <p className={status.ok ? "success" : "error"} role="status">{status.text}</p>}
    </form>
  );
}
