import React, { useState, useEffect, useRef } from "react";
import { api } from "../api.js";

const CALLERS = [
  { name:"Mom",      number:"+91-98765-43210", avatar:"👩" },
  { name:"Sister",   number:"+91-87654-32109", avatar:"👧" },
  { name:"Husband",  number:"+91-76543-21098", avatar:"👨" },
  { name:"Boss",     number:"+91-65432-10987", avatar:"👔" },
  { name:"Doctor",   number:"+91-54321-09876", avatar:"👨‍⚕️" },
  { name:"Friend",   number:"+91-43210-98765", avatar:"🧑" },
];

const DELAYS = [
  { label:"5 seconds",  value:5  },
  { label:"10 seconds", value:10 },
  { label:"30 seconds", value:30 },
  { label:"1 minute",   value:60 },
];

export default function FakeCall({ addAlert }) {
  const [caller, setCaller]       = useState(CALLERS[0]);
  const [delay, setDelay]         = useState(5);
  const [countdown, setCountdown] = useState(null);
  const [ringing, setRinging]     = useState(false);
  const [onCall, setOnCall]       = useState(false);
  const [callTimer, setCallTimer] = useState(0);
  const countRef = useRef(null);
  const callRef  = useRef(null);

  const scheduleFakeCall = async () => {
    try { await api.triggerFakeCall({ callerName: caller.name, delay }); } catch {}
    addAlert(`Fake call from "${caller.name}" in ${delay} seconds`, "info");
    setCountdown(delay);
    countRef.current = setInterval(() => {
      setCountdown(p => {
        if (p <= 1) {
          clearInterval(countRef.current);
          setCountdown(null);
          setRinging(true);
          return null;
        }
        return p - 1;
      });
    }, 1000);
  };

  const answerCall = () => {
    setRinging(false);
    setOnCall(true);
    setCallTimer(0);
    callRef.current = setInterval(() => setCallTimer(p => p + 1), 1000);
  };

  const declineCall = () => {
    setRinging(false);
    addAlert("Call declined", "info");
  };

  const endCall = () => {
    setOnCall(false);
    clearInterval(callRef.current);
    addAlert("Call ended", "info");
  };

  const cancel = () => {
    clearInterval(countRef.current);
    setCountdown(null);
    addAlert("Fake call cancelled", "info");
  };

  useEffect(() => () => { clearInterval(countRef.current); clearInterval(callRef.current); }, []);

  const fmtTimer = (s) => `${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;

  // ── Ringing UI ──
  if (ringing) return (
    <div style={{ maxWidth:420, margin:"40px auto" }}>
      <div style={{ background:"linear-gradient(135deg,#1a1a2e,#16213e)", border:"1px solid var(--border2)", borderRadius:24, padding:40, textAlign:"center", boxShadow:"0 0 60px rgba(139,92,246,.15)" }}>
        <div style={{ fontSize:64, marginBottom:8, animation:"phoneRing .8s ease infinite" }}>{caller.avatar}</div>
        <div style={{ fontFamily:"'Syne',sans-serif", fontSize:28, fontWeight:800, marginBottom:4 }}>{caller.name}</div>
        <div style={{ fontSize:14, color:"var(--text2)", marginBottom:4 }}>{caller.number}</div>
        <div style={{ fontSize:13, color:"var(--text3)", marginBottom:32 }}>Incoming call…</div>
        <div style={{ display:"flex", justifyContent:"center", gap:40 }}>
          <div style={{ textAlign:"center" }}>
            <button onClick={declineCall} style={{ width:64, height:64, borderRadius:"50%", background:"#dc2626", border:"none", color:"#fff", fontSize:24, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto" }}>✕</button>
            <div style={{ fontSize:12, color:"var(--text3)", marginTop:8 }}>Decline</div>
          </div>
          <div style={{ textAlign:"center" }}>
            <button onClick={answerCall} style={{ width:64, height:64, borderRadius:"50%", background:"#16a34a", border:"none", color:"#fff", fontSize:24, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto", animation:"pulse2 1s infinite" }}>📞</button>
            <div style={{ fontSize:12, color:"var(--text3)", marginTop:8 }}>Answer</div>
          </div>
        </div>
      </div>
    </div>
  );

  // ── On-Call UI ──
  if (onCall) return (
    <div style={{ maxWidth:420, margin:"40px auto" }}>
      <div style={{ background:"linear-gradient(135deg,#0a1a0a,#0d2010)", border:"1px solid rgba(34,197,94,.25)", borderRadius:24, padding:40, textAlign:"center" }}>
        <div style={{ fontSize:64, marginBottom:8 }}>{caller.avatar}</div>
        <div style={{ fontFamily:"'Syne',sans-serif", fontSize:28, fontWeight:800, marginBottom:4 }}>{caller.name}</div>
        <div style={{ fontSize:13, color:"var(--green2)", marginBottom:4 }}>● Call Connected</div>
        <div style={{ fontFamily:"'Syne',sans-serif", fontSize:36, fontWeight:800, color:"var(--green)", margin:"16px 0" }}>{fmtTimer(callTimer)}</div>
        <div style={{ fontSize:13, color:"var(--text3)", marginBottom:32 }}>Use this time to escape safely</div>
        <button onClick={endCall} style={{ width:64, height:64, borderRadius:"50%", background:"#dc2626", border:"none", color:"#fff", fontSize:24, cursor:"pointer", margin:"0 auto", display:"block" }}>📵</button>
        <div style={{ fontSize:12, color:"var(--text3)", marginTop:8 }}>End Call</div>
      </div>
    </div>
  );

  // ── Setup UI ──
  return (
    <div style={{ maxWidth:700, margin:"0 auto" }}>
      <div className="card" style={{ marginBottom:18 }}>
        <div className="card-header">
          <div>
            <div className="card-title"><span className="card-title-icon">📞</span>Fake Call — Safe Exit Tool</div>
            <div className="card-subtitle">Simulate an incoming call to escape uncomfortable situations</div>
          </div>
          {countdown !== null && (
            <div style={{ fontFamily:"'Syne',sans-serif", fontSize:28, fontWeight:800, color:"var(--accent2)" }}>
              {countdown}s
            </div>
          )}
        </div>

        {/* How it works banner */}
        <div style={{ background:"rgba(139,92,246,.07)", border:"1px solid rgba(139,92,246,.15)", borderRadius:10, padding:"12px 16px", marginBottom:20, fontSize:13, color:"var(--text2)", display:"flex", alignItems:"center", gap:10 }}>
          <span style={{ fontSize:20 }}>💡</span>
          <span>Schedule a fake incoming call — your phone will ring as if someone is calling you. Use it to leave unsafe situations naturally.</span>
        </div>

        {/* Caller selection */}
        <div className="form-group">
          <label className="form-label">Choose Caller</label>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10 }}>
            {CALLERS.map(c => (
              <button key={c.name} onClick={() => setCaller(c)}
                style={{ background: caller.name===c.name ? "rgba(139,92,246,.2)" : "var(--bg3)", border:`1px solid ${caller.name===c.name?"var(--accent)":"var(--border)"}`, borderRadius:10, padding:"12px 8px", cursor:"pointer", textAlign:"center", transition:"all .2s" }}>
                <div style={{ fontSize:24, marginBottom:4 }}>{c.avatar}</div>
                <div style={{ fontSize:13, fontWeight:600, color:"var(--text)" }}>{c.name}</div>
                <div style={{ fontSize:10, color:"var(--text3)" }}>{c.number}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Delay selection */}
        <div className="form-group">
          <label className="form-label">Call Delay</label>
          <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
            {DELAYS.map(d => (
              <button key={d.value} onClick={() => setDelay(d.value)}
                className={delay===d.value ? "btn-primary" : "btn-secondary"}>
                {d.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display:"flex", gap:12 }}>
          <button className="btn-primary" onClick={scheduleFakeCall}
            disabled={countdown !== null} style={{ flex:1, padding:"13px", fontSize:14 }}>
            {countdown !== null ? `📞 Call in ${countdown}s…` : `📞 Schedule Fake Call from ${caller.name}`}
          </button>
          {countdown !== null && (
            <button className="btn-secondary" onClick={cancel}>✕ Cancel</button>
          )}
        </div>
      </div>

      {/* Tips */}
      <div className="card">
        <div className="card-title" style={{ marginBottom:14 }}><span className="card-title-icon">💡</span>Safety Tips for Unsafe Situations</div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
          {[
            { icon:"📞", tip:"Use fake call to exit uncomfortable conversations" },
            { icon:"🚶", tip:"Walk towards crowded, well-lit areas" },
            { icon:"📍", tip:"Share your live location before entering risky areas" },
            { icon:"🚨", tip:"Press SOS if you feel genuinely threatened" },
            { icon:"👥", tip:"Call a real contact while walking in dark areas" },
            { icon:"🏪", tip:"Enter a shop or restaurant if being followed" },
          ].map((t, i) => (
            <div key={i} style={{ background:"var(--bg3)", border:"1px solid var(--border)", borderRadius:10, padding:"12px 14px", display:"flex", gap:10, alignItems:"flex-start" }}>
              <span style={{ fontSize:20, flexShrink:0 }}>{t.icon}</span>
              <span style={{ fontSize:13, color:"var(--text2)" }}>{t.tip}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
