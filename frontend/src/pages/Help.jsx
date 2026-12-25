import { useState } from "react";
import api, { errorMessage } from "../api";

export default function Help() {
  const [chat, setChat] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  async function send(event) {
    event.preventDefault();
    if (busy) return;

    const form = event.target;
    const text = String(new FormData(form).get("message") || "").trim();
    if (!text) return;

    const history = chat
      .filter((m) => !m.failed)
      .map((m) => ({
        role: m.from === "You" ? "user" : "model",
        text: m.text,
      }));

    form.reset();
    setError(null);
    setBusy(true);
    setChat((c) => [...c, { from: "You", text }]);

    try {
      const res = await api.post("/help/chat", { message: text, history });
      setChat((c) => [...c, { from: "Assistant", text: res.data.message }]);
    } catch (err) {
      setChat((c) =>
        c.map((m, i) => (i === c.length - 1 ? { ...m, failed: true } : m))
      );
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="info-card form" onSubmit={send}>
      {chat.map((m, i) => <p key={i}><strong>{m.from}:</strong> {m.text}</p>)}
      {busy && <p role="status"><strong>Assistant:</strong> Thinking...</p>}
      {error && <p className="error" role="alert">{error}</p>}
      <label>Your question<input name="message" disabled={busy} required /></label>
      <button className="primary-button" disabled={busy}>
        {busy ? "Sending..." : "Send"}
      </button>
    </form>
  );
}
