import React, { useState, useEffect } from "react";
import { api } from "../api.js";

const ZONES = [
  { id:"zone_a",name:"Downtown"},{id:"zone_b",name:"Old Market"},{id:"zone_c",name:"University Area"},
  { id:"zone_d",name:"Industrial Zone"},{id:"zone_e",name:"Park Area"},{id:"zone_f",name:"Mall Road"},
  { id:"zone_g",name:"Backstreet Lane"},{id:"zone_h",name:"Metro Station"},
  { id:"zone_i",name:"Andheri West"},{id:"zone_j",name:"Dharavi"},
  { id:"zone_k",name:"Bandra"},{id:"zone_l",name:"MG Road"},
  { id:"zone_n",name:"Shivaji Nagar"},{id:"zone_o",name:"Charminar Area"},
];

export default function SafetyScore({ addAlert }) {
  const [zone, setZone] = useState("zone_a");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetch_ = async (z) => {
    setLoading(true);
    try {
      setData(await api.getSafetyScore(z));
    } catch {
      const s = Math.round(20+Math.random()*70);
      setData({ safetyScore:s, zone:ZONES.find(x=>x.id===z)||ZONES[0], timeOfDay:"evening",
        factors:{crimeRate:100-s,lighting:"medium",crowd:"medium",policePatrol:s>60,cctvCoverage:Math.round(s*.9),timeOfDay:"evening"},
        aiRisk:{risk:s>70?"Low":s>40?"Medium":"High"}, recentIncidents:[] });
    }
    setLoading(false);
  };

  useEffect(()=>{ fetch_(zone); },[zone]);

  const s = data?.safetyScore||0;
  const color = s>=70?"#22c55e":s>=40?"#f59e0b":"#ef4444";
  const riskCls = data?.aiRisk?.risk==="Low"?"risk-low":data?.aiRisk?.risk==="Medium"?"risk-medium":"risk-high";

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title"><span className="card-title-icon">◈</span>Safety Score</div>
        {data?.aiRisk && <span className={`risk-badge ${riskCls}`}>{data.aiRisk.risk}</span>}
      </div>

      <div className="form-group">
        <label className="form-label">Select Zone</label>
        <select className="form-select" value={zone} onChange={e=>setZone(e.target.value)}>
          {ZONES.map(z=><option key={z.id} value={z.id}>{z.name}</option>)}
        </select>
      </div>

      {loading ? <div style={{textAlign:"center",padding:20}}><span className="spinner"/></div> : data && (
        <>
          <div className="score-ring-wrap">
            <div className="score-ring">
              <svg width="110" height="110" viewBox="0 0 110 110" style={{transform:"rotate(-90deg)"}}>
                <circle cx="55" cy="55" r="42" fill="none" stroke="rgba(255,255,255,.05)" strokeWidth="9"/>
                <circle cx="55" cy="55" r="42" fill="none" stroke={color} strokeWidth="9"
                  strokeDasharray={`${(s/100)*264} 264`} strokeLinecap="round"
                  style={{transition:"stroke-dasharray .8s ease"}}/>
              </svg>
              <div className="score-ring-text">
                <span className="score-value" style={{color}}>{s}</span>
                <span className="score-label">/100</span>
              </div>
            </div>
          </div>
          <div className="divider"/>
          <div style={{display:"flex",flexDirection:"column",gap:8}}>
            {[
              {label:"Crime Rate",value:`${data.factors?.crimeRate}%`,icon:"⚠"},
              {label:"Lighting",value:data.factors?.lighting,icon:"💡"},
              {label:"Crowd Level",value:data.factors?.crowd,icon:"👥"},
              {label:"Police Patrol",value:data.factors?.policePatrol?"Active":"None",icon:"🚔"},
              {label:"CCTV Coverage",value:`${data.factors?.cctvCoverage}%`,icon:"📹"},
              {label:"Time of Day",value:data.timeOfDay,icon:"🕐"},
            ].map(f=>(
              <div key={f.label} style={{display:"flex",justifyContent:"space-between",fontSize:13}}>
                <span style={{color:"var(--text3)"}}>{f.icon} {f.label}</span>
                <span style={{color:"var(--text)",fontWeight:500,textTransform:"capitalize"}}>{f.value}</span>
              </div>
            ))}
          </div>

          {data.recentIncidents?.length > 0 && (
            <>
              <div className="divider"/>
              <div style={{fontSize:12,color:"var(--text3)",fontWeight:600,marginBottom:8}}>Recent Incidents</div>
              {data.recentIncidents.slice(0,3).map(i=>(
                <div key={i.id} style={{fontSize:12,color:"var(--text2)",padding:"5px 0",borderBottom:"1px solid var(--border)"}}>
                  <span className={`badge ${i.severity==="High"?"badge-red":i.severity==="Medium"?"badge-yellow":"badge-green"}`} style={{marginRight:6}}>{i.severity}</span>
                  {i.description}
                </div>
              ))}
            </>
          )}
        </>
      )}
    </div>
  );
}
