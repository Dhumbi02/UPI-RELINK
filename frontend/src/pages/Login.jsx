import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import api, { errorMessage } from "../api";

export default function Login({ onLogin }) {
  const [registering, setRegistering] = useState(false);
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    setBusy(true);
    setMessage(null);
    try {
      if (registering) await api.post("/auth/register", data);
      const res = await api.post("/auth/login", { mobile: data.mobile });
      onLogin({ token: res.data.token, user: res.data.user });
    } catch (error) {
      setMessage(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login-screen">
      <form className="info-card form" onSubmit={submit}>
        <div className="placeholder-icon"><ShieldCheck size={40} /></div>
        <h2>{registering ? "Create account" : "Log in to UPI-RELINK"}</h2>
        {registering && (
          <>
            <label>Name<input name="name" required /></label>
            <label>Email<input name="email" type="email" required /></label>
          </>
        )}
        <label>
          Mobile number
          <input name="mobile" inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} required />
        </label>
        {message && <p className="error" role="alert">{message}</p>}
        <button className="primary-button" disabled={busy}>
          {busy ? "Please wait..." : registering ? "Register" : "Log in"}
        </button>
        <button
          type="button"
          className="link-button"
          onClick={() => { setRegistering(!registering); setMessage(null); }}
        >
          {registering ? "I already have an account" : "New here? Register"}
        </button>
      </form>
    </div>
  );
}
