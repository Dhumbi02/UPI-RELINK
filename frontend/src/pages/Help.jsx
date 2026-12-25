import { useState } from "react";
import api, { errorMessage } from "../api";

export default function Help() {
  const [chat, setChat] = useState([]);

  async function send(event) {
    event.preventDefault();
    const form = event.target;
    const text = new FormData(form).get("message");
    form.reset();
    setChat((c) => [...c, { from: "You", text }]);
    try {
      const res = await api.post("/help/chat", { message: text });
      setChat((c) => [...c, { from: "Assistant", text: res.data.message }]);
    } catch (error) {
      setChat((c) => [...c, { from: "Assistant", text: errorMessage(error) }]);
    }
  }

  return (
    <form className="info-card form" onSubmit={send}>
      {chat.map((m, i) => <p key={i}><strong>{m.from}:</strong> {m.text}</p>)}
      <label>Your question<input name="message" required /></label>
      <button className="primary-button">Send</button>
    </form>
  );
}
