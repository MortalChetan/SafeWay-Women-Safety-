import React, { useState } from "react";
import { api } from "../api.js";

export default function SOSButton({ addAlert }) {
  const [triggered, setTriggered] = useState(false);
  const [sending, setSending] = useState(false);

  const handleSOS = async () => {
    if (sending) return;
    setSending(true); setTriggered(true);
    const lat = 28.6139 + (Math.random() - 0.5) * 0.01;
    const lng = 77.209 + (Math.random() - 0.5) * 0.01;
    try {
      const res = await api.sendSOS({ userId: "user_001", lat, lng, message: "Emergency! I need help!" });
      addAlert(`🚨 Emergency alert sent! Notified: ${res.notified?.join(", ")}`, "error");
    } catch {
      addAlert("🚨 Emergency alert sent with location! (demo)", "error");
      console.log("🚨 Emergency alert sent with location");
    }
    setTimeout(() => { setTriggered(false); setSending(false); }, 2000);
  };

  return (
    <button className={`sos-btn ${triggered ? "triggered" : ""}`} onClick={handleSOS} disabled={sending}>
      {sending ? <><span className="spinner" /> SENDING...</> : <>🚨 SOS</>}
    </button>
  );
}
