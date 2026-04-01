import React, { useState, useEffect } from "react";
import { api } from "../api.js";

const TIMES   = ["morning","day","evening","night"];
const LIGHTS  = ["low","medium","high"];
const CROWDS  = ["low","medium","high"];

function genMockLog(n=20) {
  return Array.from({length:n},(_,i)=>{
    const t=TIMES[Math.floor(Math.random()*4)];
    const l=LIGHTS[Math.floor(Math.random()*3)];
    const c=CROWDS[Math.floor(Math.random()*3)];
    let s=0;
    if(t==="night")s+=40; else if(t==="evening")s+=25; else if(t==="morning")s+=10; else s+=5;
    if(l==="low")s+=35; else if(l==="medium")s+=15; else s+=5;
    if(c==="low")s+=25; else if(c==="medium")s+=10; else s+=2;
    const risk=s>=70?"High":s>=40?"Medium":"Low";
    return { id:`log_${i}`, time:t, lighting:l, crowd:c, result:risk, score:s,
      timestamp:new Date(Date.now()-(i*180000+Math.random()*60000)).toISOString(),
      source: i===0?"manual": i<3?"route_check":"auto" };
  });
}

const riskColor = { High:"var(--red2)", Medium:"var(--yellow2)", Low:"var(--green2)" };
const riskBg    = { High:"rgba(239,68,68,.12)", Medium:"rgba(245,158,11,.12)", Low:"rgba(34,197,94,.12)" };
const riskIcon  = { High:"🔴", Medium:"🟡", Low:"🟢" };

function timeStr(ts) {
  const d=new Date(ts);
  return d.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
}
function dateStr(ts) {
  const d=new Date(ts);
  return d.toLocaleDateString([],{month:"short",day:"numeric"});
}

export default function AILog({ addAlert }) {
  const [log, setLog]         = useState([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [filter, setFilter]   = useState("all");

  // Batch test form
  const [batchTime, setBatchTime]   = useState("night");
  const [batchLight, setBatchLight] = useState("low");
  const [batchCrowd, setBatchCrowd] = useState("low");

  useEffect(() => {
    api.getAILog()
      .then(r => setLog(r.predictions?.length ? r.predictions : genMockLog()))
      .catch(() => setLog(genMockLog()))
      .finally(() => setLoading(false));
  }, []);

  const runPrediction = async () => {
    setRunning(true);
    try {
      const res = await api.predictRisk({ time:batchTime, lighting:batchLight, crowd:batchCrowd });
      const entry = { id:`m_${Date.now()}`, time:batchTime, lighting:batchLight, crowd:batchCrowd,
        result:res.risk, score:res.riskScore, timestamp:new Date().toISOString(), source:"manual" };
      setLog(p => [entry,...p]);
      addAlert(`AI: ${res.risk} Risk (score ${res.riskScore})`, res.risk==="High"?"error":res.risk==="Medium"?"warning":"success");
    } catch {
      let s=0;
      if(batchTime==="night")s+=40; else if(batchTime==="evening")s+=25; else s+=5;
      if(batchLight==="low")s+=35; else if(batchLight==="medium")s+=15; else s+=5;
      if(batchCrowd==="low")s+=25; else if(batchCrowd==="medium")s+=10; else s+=2;
      const risk=s>=70?"High":s>=40?"Medium":"Low";
      const entry={id:`m_${Date.now()}`,time:batchTime,lighting:batchLight,crowd:batchCrowd,result:risk,score:s,timestamp:new Date().toISOString(),source:"manual"};
      setLog(p=>[entry,...p]);
      addAlert(`AI Prediction: ${risk} (demo mode)`,"info");
    }
    setRunning(false);
  };

  const filtered = filter==="all" ? log : log.filter(e=>e.result===filter);

  // Compute stats
  const counts = log.reduce((acc,e)=>{acc[e.result]=(acc[e.result]||0)+1;return acc;},{High:0,Medium:0,Low:0});
  const avgScore = log.length ? Math.round(log.reduce((s,e)=>s+e.score,0)/log.length) : 0;

  return (
    <div>
      {/* Stats */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12, marginBottom:18 }}>
        {[
          { label:"Total Predictions", value:log.length,     icon:"◆", color:"var(--accent2)" },
          { label:"High Risk",         value:counts.High,    icon:"🔴", color:"var(--red2)"    },
          { label:"Medium Risk",       value:counts.Medium,  icon:"🟡", color:"var(--yellow2)" },
          { label:"Avg Score",         value:avgScore,       icon:"◉", color:avgScore>60?"var(--red2)":avgScore>40?"var(--yellow2)":"var(--green2)" },
        ].map(s=>(
          <div key={s.label} className="stat-card">
            <div style={{ fontSize:20, marginBottom:4 }}>{s.icon}</div>
            <div className="stat-value" style={{ color:s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="two-col">
        {/* Run New Prediction */}
        <div className="card">
          <div className="card-header">
            <div className="card-title"><span className="card-title-icon">◆</span>Run New Prediction</div>
          </div>
          <div className="form-group">
            <label className="form-label">Time of Day</label>
            <select className="form-select" value={batchTime} onChange={e=>setBatchTime(e.target.value)}>
              {TIMES.map(t=><option key={t} value={t} style={{textTransform:"capitalize"}}>{t.charAt(0).toUpperCase()+t.slice(1)}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Lighting Level</label>
            <select className="form-select" value={batchLight} onChange={e=>setBatchLight(e.target.value)}>
              {LIGHTS.map(l=><option key={l} value={l} style={{textTransform:"capitalize"}}>{l.charAt(0).toUpperCase()+l.slice(1)}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Crowd Level</label>
            <select className="form-select" value={batchCrowd} onChange={e=>setBatchCrowd(e.target.value)}>
              {CROWDS.map(c=><option key={c} value={c} style={{textTransform:"capitalize"}}>{c.charAt(0).toUpperCase()+c.slice(1)}</option>)}
            </select>
          </div>
          <button className="btn-primary" onClick={runPrediction} disabled={running} style={{width:"100%"}}>
            {running?<><span className="spinner"/>Predicting...</>:"◆ Run AI Prediction"}
          </button>

          <div className="divider"/>
          {/* Distribution chart */}
          <div style={{fontSize:12,color:"var(--text3)",fontWeight:600,marginBottom:10}}>Prediction Distribution</div>
          {["High","Medium","Low"].map(r=>{
            const pct=log.length?Math.round((counts[r]/log.length)*100):0;
            return (
              <div key={r} style={{marginBottom:10}}>
                <div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:4}}>
                  <span style={{color:riskColor[r]}}>{riskIcon[r]} {r}</span>
                  <span style={{color:"var(--text3)"}}>{counts[r]} ({pct}%)</span>
                </div>
                <div style={{height:6,background:"var(--bg3)",borderRadius:3,overflow:"hidden"}}>
                  <div style={{height:"100%",width:`${pct}%`,background:riskColor[r].replace("2",""),borderRadius:3,transition:"width .8s ease"}}/>
                </div>
              </div>
            );
          })}
        </div>

        {/* Log list */}
        <div className="card">
          <div className="card-header">
            <div className="card-title"><span className="card-title-icon">◉</span>Prediction History</div>
            <div style={{display:"flex",gap:6}}>
              {["all","High","Medium","Low"].map(f=>(
                <button key={f} className={filter===f?"btn-primary":"btn-ghost"}
                  onClick={()=>setFilter(f)}
                  style={{padding:"4px 10px",fontSize:11}}>
                  {f}
                </button>
              ))}
            </div>
          </div>

          {loading?<div style={{textAlign:"center",padding:20}}><span className="spinner"/></div>:(
            <div className="ai-log-list">
              {filtered.slice(0,25).map(e=>(
                <div key={e.id} className="ai-log-item" style={{borderLeft:`3px solid ${e.result==="High"?"#ef4444":e.result==="Medium"?"#f59e0b":"#22c55e"}`,paddingLeft:12}}>
                  <div style={{background:riskBg[e.result],borderRadius:6,padding:"4px 8px",fontSize:12,fontWeight:700,color:riskColor[e.result],whiteSpace:"nowrap"}}>
                    {riskIcon[e.result]} {e.result}
                  </div>
                  <div className="ai-log-inputs">
                    <span className="ai-log-tag">🕐 {e.time}</span>
                    <span className="ai-log-tag">💡 {e.lighting}</span>
                    <span className="ai-log-tag">👥 {e.crowd}</span>
                    <span className="ai-log-tag">Score: {e.score}</span>
                  </div>
                  <div style={{marginLeft:"auto",textAlign:"right",flexShrink:0}}>
                    <div style={{fontSize:11,color:"var(--text3)"}}>{timeStr(e.timestamp)}</div>
                    <div style={{fontSize:10,color:"var(--text3)"}}>{dateStr(e.timestamp)}</div>
                  </div>
                  {e.source==="manual"&&<span className="badge badge-purple" style={{fontSize:10}}>manual</span>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
