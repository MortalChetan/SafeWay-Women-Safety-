import React, { useState, useEffect } from "react";
import { api } from "../api.js";

const MOCK_ZONES = [
  { id:"zone_a", name:"Downtown",      x:300, y:200, crime:35, city:"Delhi",     policePatrol:true,  cctv:85,  crowd:"high"   },
  { id:"zone_b", name:"Old Market",    x:420, y:150, crime:72, city:"Delhi",     policePatrol:false, cctv:20,  crowd:"low"    },
  { id:"zone_c", name:"University",    x:190, y:305, crime:20, city:"Delhi",     policePatrol:true,  cctv:90,  crowd:"high"   },
  { id:"zone_d", name:"Industrial",    x:100, y:145, crime:85, city:"Delhi",     policePatrol:false, cctv:10,  crowd:"low"    },
  { id:"zone_e", name:"Park Area",     x:460, y:265, crime:45, city:"Delhi",     policePatrol:false, cctv:50,  crowd:"medium" },
  { id:"zone_f", name:"Mall Road",     x:280, y:115, crime:15, city:"Delhi",     policePatrol:true,  cctv:95,  crowd:"high"   },
  { id:"zone_g", name:"Backstreet",    x:370, y:308, crime:90, city:"Delhi",     policePatrol:false, cctv:5,   crowd:"low"    },
  { id:"zone_h", name:"Metro Stn",     x:320, y:252, crime:25, city:"Delhi",     policePatrol:true,  cctv:98,  crowd:"high"   },
  { id:"zone_i", name:"Andheri West",  x:155, y:200, crime:40, city:"Mumbai",    policePatrol:true,  cctv:70,  crowd:"high"   },
  { id:"zone_j", name:"Dharavi",       x:90,  y:255, crime:78, city:"Mumbai",    policePatrol:false, cctv:15,  crowd:"medium" },
  { id:"zone_k", name:"Bandra",        x:130, y:310, crime:22, city:"Mumbai",    policePatrol:true,  cctv:88,  crowd:"high"   },
  { id:"zone_l", name:"MG Road",       x:490, y:200, crime:18, city:"Bangalore", policePatrol:true,  cctv:92,  crowd:"high"   },
  { id:"zone_m", name:"Elec. City",    x:555, y:280, crime:30, city:"Bangalore", policePatrol:true,  cctv:80,  crowd:"high"   },
  { id:"zone_n", name:"Shivaji Ngr",   x:490, y:330, crime:48, city:"Pune",      policePatrol:false, cctv:45,  crowd:"medium" },
  { id:"zone_o", name:"Charminar",     x:380, y:380, crime:65, city:"Hyderabad", policePatrol:false, cctv:30,  crowd:"medium" },
];

const heatColor = (c) => {
  if (c < 25)  return { fill:"rgba(34,197,94,.22)",  stroke:"#22c55e", label:"Safe"    };
  if (c < 50)  return { fill:"rgba(245,158,11,.18)", stroke:"#f59e0b", label:"Moderate"};
  if (c < 75)  return { fill:"rgba(239,68,68,.18)",  stroke:"#ef4444", label:"Unsafe"  };
  return             { fill:"rgba(239,68,68,.32)",  stroke:"#dc2626", label:"Danger"  };
};

export default function HeatMap({ addAlert }) {
  const [zones, setZones]       = useState(MOCK_ZONES);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter]     = useState("all");

  useEffect(() => {
    api.getZones()
      .then(r => { if (r.zones?.length) setZones(MOCK_ZONES); })
      .catch(() => {});
  }, []);

  const filtered = filter === "all" ? zones
    : filter === "safe"    ? zones.filter(z => z.crime < 40)
    : filter === "danger"  ? zones.filter(z => z.crime >= 60)
    : zones;

  const sel = selected ? zones.find(z => z.id === selected) : null;

  return (
    <div>
      <div className="card" style={{ marginBottom:18 }}>
        <div className="card-header">
          <div>
            <div className="card-title"><span className="card-title-icon">⬡</span>Crime Heat Map</div>
            <div className="card-subtitle">15 zones across 5 cities — click any zone for details</div>
          </div>
          <div style={{ display:"flex", gap:8 }}>
            {["all","safe","danger"].map(f => (
              <button key={f} className={filter===f?"btn-primary":"btn-ghost"}
                onClick={() => setFilter(f)}
                style={filter===f ? {padding:"6px 14px",fontSize:12} : {padding:"6px 14px",fontSize:12}}>
                {f==="all"?"All Zones":f==="safe"?"🟢 Safe":"🔴 Danger"}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display:"grid", gridTemplateColumns: sel ? "1fr 280px" : "1fr", gap:16 }}>
          {/* SVG Map */}
          <div style={{ background:"var(--bg3)", borderRadius:12, overflow:"hidden", height:420, position:"relative" }}>
            <svg width="100%" height="420" viewBox="0 0 620 420" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="hg" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M40 0L0 0 0 40" fill="none" stroke="rgba(139,92,246,.05)" strokeWidth="1"/>
                </pattern>
                <filter id="hglow">
                  <feGaussianBlur stdDeviation="4" result="b"/>
                  <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
                </filter>
                <filter id="hglow2">
                  <feGaussianBlur stdDeviation="7" result="b"/>
                  <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
                </filter>
              </defs>
              <rect width="620" height="420" fill="url(#hg)"/>

              {/* City labels */}
              {[
                { label:"Delhi",     x:290, y:60  },
                { label:"Mumbai",    x:125, y:180 },
                { label:"Bangalore", x:520, y:170 },
                { label:"Pune",      x:490, y:300 },
                { label:"Hyderabad", x:385, y:355 },
              ].map(c => (
                <text key={c.label} x={c.x} y={c.y} textAnchor="middle"
                  fill="rgba(139,92,246,.3)" fontSize="11" fontFamily="'Syne',sans-serif"
                  fontWeight="700" letterSpacing="2">{c.label.toUpperCase()}</text>
              ))}

              {/* Zone bubbles */}
              {zones.map(z => {
                const hc  = heatColor(z.crime);
                const r   = 18 + z.crime * 0.18;
                const isSel = selected === z.id;
                const isFiltered = filter === "all" || (filter==="safe"&&z.crime<40) || (filter==="danger"&&z.crime>=60);
                return (
                  <g key={z.id} style={{ cursor:"pointer" }} onClick={() => setSelected(isSel ? null : z.id)}>
                    {/* Heat glow */}
                    <circle cx={z.x} cy={z.y} r={r+10} fill={hc.fill.replace(".22",".08").replace(".18",".06").replace(".32",".12")} filter="url(#hglow2)"/>
                    {/* Main circle */}
                    <circle cx={z.x} cy={z.y} r={r} fill={hc.fill} stroke={hc.stroke}
                      strokeWidth={isSel ? 3 : 1.5} opacity={isFiltered ? 1 : 0.2}
                      filter={isSel ? "url(#hglow)" : undefined}/>
                    {/* Crime label */}
                    <text x={z.x} y={z.y+4} textAnchor="middle" fill={hc.stroke}
                      fontSize="11" fontFamily="'Syne',sans-serif" fontWeight="800">{z.crime}</text>
                    {/* Zone name */}
                    <text x={z.x} y={z.y+r+13} textAnchor="middle"
                      fill={isFiltered?"rgba(255,255,255,.55)":"rgba(255,255,255,.15)"}
                      fontSize="9" fontFamily="'DM Sans',sans-serif">{z.name}</text>
                  </g>
                );
              })}
            </svg>
            {/* Legend */}
            <div style={{ position:"absolute", bottom:12, left:12, display:"flex", gap:10, flexWrap:"wrap" }}>
              {[["#22c55e","Safe (<25)"],["#f59e0b","Moderate"],["#ef4444","Unsafe"],["#dc2626","Danger (75+)"]].map(([c,l])=>(
                <div key={l} style={{ display:"flex", alignItems:"center", gap:5, background:"rgba(7,7,13,.75)", padding:"3px 8px", borderRadius:5 }}>
                  <div style={{ width:8, height:8, borderRadius:"50%", background:c }}/>
                  <span style={{ fontSize:10, color:"rgba(255,255,255,.5)" }}>{l}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Zone Detail Panel */}
          {sel && (
            <div style={{ background:"var(--bg3)", border:"1px solid var(--border2)", borderRadius:12, padding:18 }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:14 }}>
                <div>
                  <div style={{ fontFamily:"'Syne',sans-serif", fontSize:17, fontWeight:800 }}>{sel.name}</div>
                  <div style={{ fontSize:12, color:"var(--text3)" }}>{sel.city}</div>
                </div>
                <button className="btn-ghost" onClick={() => setSelected(null)} style={{ padding:"4px 8px", fontSize:12 }}>✕</button>
              </div>

              {/* Crime score big display */}
              <div style={{ textAlign:"center", padding:"16px 0", background:"var(--surface)", borderRadius:10, marginBottom:14 }}>
                <div style={{ fontSize:10, color:"var(--text3)", textTransform:"uppercase", letterSpacing:1, marginBottom:4 }}>Crime Rate</div>
                <div style={{ fontFamily:"'Syne',sans-serif", fontSize:42, fontWeight:800, color:heatColor(sel.crime).stroke }}>{sel.crime}</div>
                <div style={{ fontSize:12, color:"var(--text2)" }}>{heatColor(sel.crime).label}</div>
              </div>

              {/* Stats */}
              {[
                { label:"Police Patrol", value: sel.policePatrol ? "Active ✓" : "None ✗", color: sel.policePatrol ? "var(--green2)" : "var(--red2)" },
                { label:"CCTV Coverage", value: `${sel.cctv}%` },
                { label:"Crowd Level",   value: sel.crowd, color:"var(--text)" },
              ].map(s => (
                <div key={s.label} style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", borderBottom:"1px solid var(--border)", fontSize:13 }}>
                  <span style={{ color:"var(--text3)" }}>{s.label}</span>
                  <span style={{ fontWeight:600, color: s.color || "var(--text)", textTransform:"capitalize" }}>{s.value}</span>
                </div>
              ))}

              {/* CCTV bar */}
              <div style={{ marginTop:14 }}>
                <div style={{ fontSize:11, color:"var(--text3)", marginBottom:5 }}>CCTV Coverage</div>
                <div style={{ height:6, background:"var(--bg)", borderRadius:3, overflow:"hidden" }}>
                  <div style={{ height:"100%", width:`${sel.cctv}%`, background: sel.cctv > 70 ? "#22c55e" : sel.cctv > 40 ? "#f59e0b" : "#ef4444", borderRadius:3, transition:"width .8s ease" }}/>
                </div>
              </div>

              <div style={{ marginTop:14, padding:"10px 12px", background: sel.crime >= 60 ? "rgba(239,68,68,.08)" : "rgba(34,197,94,.08)", borderRadius:8, fontSize:12, color: sel.crime >= 60 ? "var(--red2)" : "var(--green2)" }}>
                {sel.crime >= 75 ? "⛔ Avoid at night — extremely unsafe"
                  : sel.crime >= 60 ? "⚠ Use with caution — high risk area"
                  : sel.crime >= 40 ? "🟡 Moderate risk — stay alert"
                  : "✓ Generally safe — standard precautions"}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Zone Table */}
      <div className="card">
        <div className="card-header">
          <div className="card-title"><span className="card-title-icon">⚠</span>Zone Rankings</div>
          <span style={{ fontSize:12, color:"var(--text3)" }}>{zones.length} zones tracked</span>
        </div>
        <div style={{ overflowX:"auto" }}>
          <table className="incidents-table">
            <thead>
              <tr>
                <th>Zone</th><th>City</th><th>Crime Rate</th><th>Lighting</th>
                <th>Police</th><th>CCTV</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {[...zones].sort((a,b)=>b.crime-a.crime).map(z=>{
                const hc = heatColor(z.crime);
                return (
                  <tr key={z.id} style={{ cursor:"pointer" }} onClick={()=>setSelected(z.id)}>
                    <td style={{ fontWeight:600, color:"var(--text)" }}>{z.name}</td>
                    <td>{z.city}</td>
                    <td>
                      <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                        <div style={{ flex:1, height:5, background:"var(--bg3)", borderRadius:3, overflow:"hidden", maxWidth:60 }}>
                          <div style={{ height:"100%", width:`${z.crime}%`, background:hc.stroke }}/>
                        </div>
                        <span style={{ color:hc.stroke, fontWeight:700 }}>{z.crime}</span>
                      </div>
                    </td>
                    <td style={{ textTransform:"capitalize" }}>{z.lightingLevel||"medium"}</td>
                    <td style={{ color:z.policePatrol?"var(--green2)":"var(--red2)" }}>{z.policePatrol?"Active":"None"}</td>
                    <td>{z.cctv}%</td>
                    <td><span className={`badge ${z.crime<40?"badge-green":z.crime<70?"badge-yellow":"badge-red"}`}>{hc.label}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
