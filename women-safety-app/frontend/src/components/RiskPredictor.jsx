import React, { useState } from "react";
import { api } from "../api.js";

export default function RiskPredictor({ addAlert }) {
  const [time, setTime] = useState("night");
  const [lighting, setLighting] = useState("low");
  const [crowd, setCrowd] = useState("low");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const predict = async () => {
    setLoading(true);
    try {
      const r = await api.predictRisk({ time, lighting, crowd });
      setResult(r);
      addAlert(`AI Prediction: ${r.risk} Risk (score: ${r.riskScore})`, r.risk==="High"?"error":r.risk==="Medium"?"warning":"success");
    } catch {
      let score=0;
      if(time==="night")score+=40; else if(time==="evening")score+=25; else score+=5;
      if(lighting==="low")score+=35; else if(lighting==="medium")score+=15; else score+=5;
      if(crowd==="low")score+=25; else if(crowd==="medium")score+=10; else score+=2;
      const risk=score>=70?"High":score>=40?"Medium":"Low";
      const color={Low:"#22c55e",Medium:"#f59e0b",High:"#ef4444"}[risk];
      const recs={Low:["Route appears safe!","Stay alert.","Keep phone charged."],
        Medium:["Stay on well-lit roads.","Inform someone of your route.","Keep SOS ready."],
        High:["Avoid this route if possible!","Travel with a companion.","Notify family now.","Use SOS if needed."]};
      setResult({risk,riskScore:score,color,recommendations:recs[risk]});
    }
    setLoading(false);
  };

  const riskCls = result?.risk==="Low"?"risk-low":result?.risk==="Medium"?"risk-medium":"risk-high";

  return (
    <div style={{maxWidth:720,margin:"0 auto"}}>
      <div className="card">
        <div className="card-header">
          <div><div className="card-title"><span className="card-title-icon">◆</span>AI Risk Predictor</div>
          <div className="card-subtitle">Rule-based logistic model — predicts danger level from environment inputs</div></div>
        </div>

        <div className="factors-grid">
          {[
            {label:"🕐 Time of Day",val:time,setter:setTime,opts:[["morning","Morning"],["day","Day"],["evening","Evening"],["night","Night"]]},
            {label:"💡 Lighting",val:lighting,setter:setLighting,opts:[["low","Low"],["medium","Medium"],["high","High"]]},
            {label:"👥 Crowd Level",val:crowd,setter:setCrowd,opts:[["low","Low"],["medium","Medium"],["high","High"]]},
          ].map(f=>(
            <div key={f.label} className="factor-card">
              <div className="factor-label">{f.label}</div>
              <select className="factor-select" value={f.val} onChange={e=>f.setter(e.target.value)}>
                {f.opts.map(([v,l])=><option key={v} value={v}>{l}</option>)}
              </select>
            </div>
          ))}
        </div>

        <button className="btn-primary" onClick={predict} disabled={loading} style={{width:"100%"}}>
          {loading?<><span className="spinner"/> Analyzing...</>:"◆ Predict Risk Level"}
        </button>

        {result && (
          <div className="risk-result">
            <div style={{fontSize:12,color:"var(--text3)",marginBottom:4}}>AI Risk Assessment Result</div>
            <div className="risk-level-display" style={{color:result.color}}>
              {result.risk==="Low"?"🟢":result.risk==="Medium"?"🟡":"🔴"} {result.risk} Risk
            </div>
            <span className={`risk-badge ${riskCls}`}>Score: {result.riskScore}/100</span>
            <div className="risk-bar" style={{marginTop:14}}>
              <div className="risk-bar-fill" style={{width:`${result.riskScore}%`,background:result.color}}/>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,margin:"12px 0"}}>
              {[{l:"Time",v:time},{l:"Lighting",v:lighting},{l:"Crowd",v:crowd}].map(f=>(
                <div key={f.l} style={{background:"var(--surface2)",borderRadius:8,padding:"9px",fontSize:12,textTransform:"capitalize"}}>
                  <div style={{color:"var(--text3)",marginBottom:3,fontSize:10}}>{f.l}</div>
                  <div style={{fontWeight:600,color:"var(--text)"}}>{f.v}</div>
                </div>
              ))}
            </div>
            <ul className="recs">
              {result.recommendations.map((r,i)=>(
                <li key={i} className="rec-item"><span className="rec-icon">→</span>{r}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
