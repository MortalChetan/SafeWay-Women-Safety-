import React, { useState, useEffect } from "react";
import { api } from "../api.js";

const MOCK_ALERTS = [
  { id:"da1", zone:"Backstreet Lane",  message:"High crime activity in last 2 hours — 3 incidents reported",      severity:"High",   time: new Date(Date.now()-1800000).toISOString()  },
  { id:"da2", zone:"Industrial Zone",  message:"Avoid after 8 PM — police patrol suspended tonight",              severity:"High",   time: new Date(Date.now()-3600000).toISOString()  },
  { id:"da3", zone:"Old Market",       message:"Bag snatching incident 30 minutes ago near Gate 3",               severity:"High",   time: new Date(Date.now()-1800000).toISOString()  },
  { id:"da4", zone:"Dharavi",          message:"Street harassment report — woman followed near transit stop",     severity:"High",   time: new Date(Date.now()-5400000).toISOString()  },
  { id:"da5", zone:"Park Area",        message:"Street lighting outage — exercise extra caution after dark",      severity:"Medium", time: new Date(Date.now()-7200000).toISOString()  },
  { id:"da6", zone:"Charminar Area",   message:"Chain snatching reported — avoid isolated paths",                 severity:"Medium", time: new Date(Date.now()-9000000).toISOString()  },
  { id:"da7", zone:"Shivaji Nagar",    message:"Suspicious group spotted near underpass",                         severity:"Medium", time: new Date(Date.now()-10800000).toISOString() },
  { id:"da8", zone:"Metro Station",    message:"Increased foot traffic — normal safety measures apply",           severity:"Low",    time: new Date(Date.now()-14400000).toISOString() },
  { id:"da9", zone:"University Area",  message:"Late-night library closure — extra security deployed",            severity:"Low",    time: new Date(Date.now()-18000000).toISOString() },
];

const sevColor  = { High:"var(--red2)",    Medium:"var(--yellow2)",    Low:"var(--green2)"  };
const sevBorder = { High:"var(--red)",     Medium:"var(--yellow)",     Low:"var(--green)"   };
const sevBg     = { High:"rgba(239,68,68,.06)", Medium:"rgba(245,158,11,.06)", Low:"rgba(34,197,94,.06)" };
const sevIcon   = { High:"🔴", Medium:"🟡", Low:"🟢" };

function timeSince(ts) {
  const d = Date.now() - new Date(ts).getTime();
  const h = Math.floor(d/3600000), m = Math.floor((d%3600000)/60000);
  return h > 0 ? `${h}h ago` : m > 0 ? `${m}m ago` : "just now";
}

export default function DangerAlerts({ addAlert, compact, expanded }) {
  const [alerts, setAlerts]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState("all");

  useEffect(() => {
    api.getDangerAlerts()
      .then(r => setAlerts(r.alerts?.length ? r.alerts : MOCK_ALERTS))
      .catch(() => setAlerts(MOCK_ALERTS))
      .finally(() => setLoading(false));

    // Simulate new alert every 30s in expanded mode
    if (expanded) {
      const iv = setInterval(() => {
        const newAlert = {
          id: `da_live_${Date.now()}`,
          zone: ["Old Market","Backstreet Lane","Park Area"][Math.floor(Math.random()*3)],
          message: ["New harassment report filed","Lighting failure detected","Community report submitted"][Math.floor(Math.random()*3)],
          severity: ["High","Medium","Low"][Math.floor(Math.random()*3)],
          time: new Date().toISOString(),
        };
        setAlerts(p => [newAlert, ...p.slice(0,14)]);
      }, 30000);
      return () => clearInterval(iv);
    }
  }, [expanded]);

  const filtered = filter==="all" ? alerts : alerts.filter(a=>a.severity===filter);
  const display  = compact ? filtered.slice(0,3) : filtered;

  if (compact) return (
    <div className="card">
      <div className="card-header">
        <div className="card-title"><span className="card-title-icon">△</span>Active Danger Alerts</div>
        <span className="badge badge-red">{alerts.filter(a=>a.severity==="High").length} High</span>
      </div>
      <div className="alert-feed">
        {display.map(a => (
          <div key={a.id} className={`alert-feed-item ${a.severity}`}>
            <div style={{ fontSize:16, flexShrink:0 }}>{sevIcon[a.severity]}</div>
            <div style={{ flex:1 }}>
              <div className="alert-feed-zone">{a.zone}</div>
              <div className="alert-feed-msg">{a.message}</div>
              <div className="alert-feed-time">{timeSince(a.time)}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div>
      {/* Summary row */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12, marginBottom:18 }}>
        {["High","Medium","Low"].map(sev => {
          const count = alerts.filter(a=>a.severity===sev).length;
          return (
            <div key={sev} style={{ background:"var(--surface)", border:`1px solid ${sevBorder[sev]}22`, borderRadius:12, padding:"16px 20px", display:"flex", alignItems:"center", gap:14 }}>
              <div style={{ fontSize:32 }}>{sevIcon[sev]}</div>
              <div>
                <div style={{ fontFamily:"'Syne',sans-serif", fontSize:28, fontWeight:800, color:sevColor[sev] }}>{count}</div>
                <div style={{ fontSize:12, color:"var(--text3)", textTransform:"uppercase", letterSpacing:.8 }}>{sev} Alerts</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title"><span className="card-title-icon">△</span>Danger Alert Feed</div>
            <div className="card-subtitle">Real-time community safety alerts — auto-refreshed</div>
          </div>
          <div style={{ display:"flex", gap:6, alignItems:"center" }}>
            <span style={{ width:7, height:7, borderRadius:"50%", background:"var(--green)", display:"inline-block", animation:"pulse2 1.5s infinite" }}/>
            <span style={{ fontSize:11, color:"var(--text3)" }}>Live</span>
          </div>
        </div>

        {/* Filter */}
        <div style={{ display:"flex", gap:8, marginBottom:16, flexWrap:"wrap" }}>
          {["all","High","Medium","Low"].map(f => (
            <button key={f} className={filter===f?"btn-primary":"btn-ghost"}
              onClick={() => setFilter(f)}
              style={filter===f?{padding:"5px 12px",fontSize:12}:{padding:"5px 12px",fontSize:12}}>
              {f==="all" ? "All" : `${sevIcon[f]} ${f}`}
            </button>
          ))}
        </div>

        {loading ? <div style={{textAlign:"center",padding:20}}><span className="spinner"/></div> : (
          <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
            {display.map(a => (
              <div key={a.id} style={{ background:sevBg[a.severity], border:`1px solid ${sevBorder[a.severity]}33`, borderLeft:`3px solid ${sevBorder[a.severity]}`, borderRadius:"0 10px 10px 0", padding:"14px 16px", display:"flex", gap:12, alignItems:"flex-start" }}>
                <div style={{ fontSize:20, flexShrink:0 }}>{sevIcon[a.severity]}</div>
                <div style={{ flex:1 }}>
                  <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:8, marginBottom:4 }}>
                    <div style={{ fontSize:14, fontWeight:700, color:"var(--text)" }}>{a.zone}</div>
                    <span className={`badge ${a.severity==="High"?"badge-red":a.severity==="Medium"?"badge-yellow":"badge-green"}`}>{a.severity}</span>
                  </div>
                  <div style={{ fontSize:13, color:"var(--text2)" }}>{a.message}</div>
                  <div style={{ fontSize:11, color:"var(--text3)", marginTop:5 }}>⏱ {timeSince(a.time)}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
