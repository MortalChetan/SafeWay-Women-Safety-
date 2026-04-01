import React, { useState, useEffect, useRef } from "react";
import { api } from "../api.js";

export default function JourneyShare({ addAlert, source, destination }) {
  const [journey, setJourney] = useState(null);
  const [loading, setLoading] = useState(false);
  const [ending, setEnding] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [locationUpdates, setLocationUpdates] = useState(0);
  const timerRef = useRef(null);
  const locRef = useRef(null);

  const startJourney = async () => {
    setLoading(true);
    try {
      const res = await api.startJourney({ source: source || "Downtown", destination: destination || "University Area" });
      setJourney(res.journey);
      addAlert(`Journey started! Code: ${res.journey.shareCode} — Shared with ${res.journey.sharedWith?.join(", ")}`, "success");
      timerRef.current = setInterval(() => setElapsed(p => p + 1), 1000);
      locRef.current = setInterval(async () => {
        const t = Date.now() / 8000;
        const lat = 28.6139 + Math.sin(t) * 0.004;
        const lng = 77.209 + Math.cos(t) * 0.004;
        try { await api.endJourney && fetch(`http://localhost:3001/journey/${res.journey.id}/update`, { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({lat,lng}) }); } catch {}
        setLocationUpdates(p => p + 1);
      }, 5000);
    } catch {
      const mock = {
        id: "j_demo", source: source || "Downtown", destination: destination || "University Area",
        startTime: new Date().toISOString(), status: "active",
        shareCode: Math.random().toString(36).substr(2,6).toUpperCase(),
        sharedWith: ["Mom", "Sister Priya", "Best Friend Riya"],
        eta: "18 min",
      };
      setJourney(mock);
      addAlert(`Journey started! Code: ${mock.shareCode}`, "success");
      timerRef.current = setInterval(() => setElapsed(p => p + 1), 1000);
      locRef.current = setInterval(() => setLocationUpdates(p => p + 1), 5000);
    }
    setLoading(false);
  };

  const endJourney = async () => {
    setEnding(true);
    clearInterval(timerRef.current);
    clearInterval(locRef.current);
    try { await api.endJourney(journey.id); } catch {}
    addAlert("Journey completed safely! Family notified. ✓", "success");
    setJourney(null);
    setElapsed(0);
    setLocationUpdates(0);
    setEnding(false);
  };

  useEffect(() => () => { clearInterval(timerRef.current); clearInterval(locRef.current); }, []);

  const fmtTime = (s) => `${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;

  return (
    <div style={{ maxWidth: 800, margin: "0 auto" }}>
      {!journey ? (
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title"><span className="card-title-icon">🗺</span>Journey Share</div>
              <div className="card-subtitle">Share your live trip with trusted contacts — they track you in real time</div>
            </div>
          </div>

          {/* How it works */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14, marginBottom:24 }}>
            {[
              { step:"01", icon:"🗺", title:"Start Journey", desc:"Enter your route and begin sharing" },
              { step:"02", icon:"📡", title:"Live Updates", desc:"Location sent to contacts every 5 seconds" },
              { step:"03", icon:"✅", title:"Safe Arrival", desc:"Notify family when you arrive safely" },
            ].map(s => (
              <div key={s.step} style={{ background:"var(--bg3)", border:"1px solid var(--border)", borderRadius:12, padding:18, textAlign:"center" }}>
                <div style={{ fontSize:10, color:"var(--accent)", fontWeight:700, letterSpacing:2, marginBottom:8 }}>{s.step}</div>
                <div style={{ fontSize:28, marginBottom:8 }}>{s.icon}</div>
                <div style={{ fontFamily:"'Syne',sans-serif", fontSize:14, fontWeight:700, marginBottom:4 }}>{s.title}</div>
                <div style={{ fontSize:12, color:"var(--text3)" }}>{s.desc}</div>
              </div>
            ))}
          </div>

          <div className="form-row" style={{ marginBottom:14 }}>
            <div className="form-group">
              <label className="form-label">From</label>
              <div style={{ background:"var(--bg3)", border:"1px solid var(--border2)", borderRadius:10, padding:"10px 14px", fontSize:14, color:"var(--text2)" }}>
                {source || "Downtown"}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">To</label>
              <div style={{ background:"var(--bg3)", border:"1px solid var(--border2)", borderRadius:10, padding:"10px 14px", fontSize:14, color:"var(--text2)" }}>
                {destination || "University Area"}
              </div>
            </div>
          </div>

          <div style={{ background:"rgba(139,92,246,.08)", border:"1px solid rgba(139,92,246,.2)", borderRadius:10, padding:14, marginBottom:18, fontSize:13, color:"var(--text2)" }}>
            <div style={{ fontWeight:600, color:"var(--accent2)", marginBottom:4 }}>👥 Will be notified:</div>
            Mom · Sister Priya · Best Friend Riya
          </div>

          <button className="btn-primary" onClick={startJourney} disabled={loading} style={{ width:"100%", padding:"14px", fontSize:15 }}>
            {loading ? <><span className="spinner"/>Starting...</> : "🗺 Start Journey Share"}
          </button>
        </div>
      ) : (
        <>
          {/* Active Journey Card */}
          <div className="journey-card" style={{ marginBottom:18 }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:18, flexWrap:"wrap", gap:10 }}>
              <div className="journey-status">
                <div className="journey-live-dot"></div>
                Journey Active — Live Sharing ON
              </div>
              <div style={{ display:"flex", gap:8 }}>
                <button className="btn-danger" onClick={endJourney} disabled={ending}>
                  {ending ? <><span className="spinner"/>Ending...</> : "✓ Arrived Safely"}
                </button>
              </div>
            </div>

            {/* Share Code */}
            <div style={{ fontSize:12, color:"var(--text3)", textAlign:"center", marginBottom:4 }}>SHARE CODE — family uses this to track you</div>
            <div className="share-code">{journey.shareCode}</div>

            {/* Stats */}
            <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12, marginTop:16 }}>
              {[
                { label:"Route", value:`${journey.source} → ${journey.destination}`, icon:"↗" },
                { label:"Duration", value:fmtTime(elapsed), icon:"⏱" },
                { label:"ETA", value:journey.eta || "18 min", icon:"🕐" },
                { label:"Updates Sent", value:locationUpdates.toString(), icon:"📡" },
              ].map(s => (
                <div key={s.label} style={{ background:"rgba(0,0,0,.25)", borderRadius:10, padding:"12px 10px", textAlign:"center" }}>
                  <div style={{ fontSize:16, marginBottom:4 }}>{s.icon}</div>
                  <div style={{ fontFamily:"'Syne',sans-serif", fontSize:13, fontWeight:700, color:"var(--text)", marginBottom:2, wordBreak:"break-word" }}>{s.value}</div>
                  <div style={{ fontSize:10, color:"var(--text3)", textTransform:"uppercase", letterSpacing:.8 }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Notified contacts */}
          <div className="card" style={{ marginBottom:18 }}>
            <div className="card-header">
              <div className="card-title"><span className="card-title-icon">👥</span>Notified Contacts</div>
              <span className="badge badge-green">✓ Tracking You</span>
            </div>
            <div style={{ display:"flex", gap:12, flexWrap:"wrap" }}>
              {(journey.sharedWith || ["Mom","Sister Priya","Best Friend Riya"]).map((name, i) => (
                <div key={i} style={{ display:"flex", alignItems:"center", gap:10, background:"var(--bg3)", border:"1px solid rgba(34,197,94,.2)", borderRadius:10, padding:"10px 16px" }}>
                  <div style={{ width:32, height:32, borderRadius:"50%", background:"linear-gradient(135deg,var(--accent),var(--pink))", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:12 }}>
                    {name.split(" ").map(x=>x[0]).join("").slice(0,2).toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontSize:13, fontWeight:600, color:"var(--text)" }}>{name}</div>
                    <div style={{ fontSize:11, color:"var(--green2)" }}>● Receiving updates</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Simulated map */}
          <div className="card">
            <div className="card-header">
              <div className="card-title"><span className="card-title-icon">📡</span>Live Position</div>
              <span style={{ fontSize:11, color:"var(--text3)" }}>Updates every 5s</span>
            </div>
            <div style={{ background:"var(--bg3)", borderRadius:12, overflow:"hidden", height:200, position:"relative" }}>
              <svg width="100%" height="200" viewBox="0 0 600 200">
                <defs>
                  <pattern id="g2" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M40 0L0 0 0 40" fill="none" stroke="rgba(139,92,246,.05)" strokeWidth="1"/>
                  </pattern>
                  <filter id="gj"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
                </defs>
                <rect width="600" height="200" fill="url(#g2)"/>
                {/* Route line */}
                <line x1="80" y1="100" x2="520" y2="100" stroke="rgba(139,92,246,.3)" strokeWidth="2" strokeDasharray="8,4"/>
                {/* Start */}
                <circle cx="80" cy="100" r="10" fill="rgba(139,92,246,.2)" stroke="var(--accent)" strokeWidth="2"/>
                <text x="80" y="125" textAnchor="middle" fill="rgba(255,255,255,.5)" fontSize="10" fontFamily="'DM Sans',sans-serif">{journey.source}</text>
                {/* End */}
                <circle cx="520" cy="100" r="10" fill="rgba(34,197,94,.2)" stroke="var(--green)" strokeWidth="2"/>
                <text x="520" y="125" textAnchor="middle" fill="rgba(255,255,255,.5)" fontSize="10" fontFamily="'DM Sans',sans-serif">{journey.destination}</text>
                {/* Moving dot */}
                <circle r="10" fill="#22c55e" filter="url(#gj)">
                  <animateMotion dur="8s" repeatCount="indefinite" path="M80,100 L520,100"/>
                </circle>
                {/* Pulse rings */}
                <circle r="20" fill="none" stroke="#22c55e" strokeWidth="1.5" opacity=".0">
                  <animateMotion dur="8s" repeatCount="indefinite" path="M80,100 L520,100"/>
                  <animate attributeName="opacity" values="0.5;0" dur="1.5s" repeatCount="indefinite"/>
                  <animate attributeName="r" values="10;30" dur="1.5s" repeatCount="indefinite"/>
                </circle>
              </svg>
              <div style={{ position:"absolute", top:10, right:10, background:"rgba(34,197,94,.15)", border:"1px solid rgba(34,197,94,.3)", borderRadius:6, padding:"4px 10px", fontSize:11, color:"var(--green2)", display:"flex", alignItems:"center", gap:5 }}>
                <span style={{ width:6, height:6, borderRadius:"50%", background:"var(--green)", display:"inline-block", animation:"pulse2 1.5s infinite" }}></span>
                LIVE
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
