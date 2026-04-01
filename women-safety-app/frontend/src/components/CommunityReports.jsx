import React, { useState, useEffect } from "react";
import { api } from "../api.js";

const TYPES = ["Harassment","Stalking","Theft","Assault","Poor Lighting","Unsafe Road","Suspicious Activity","Other"];

export default function CommunityReports({ addAlert }) {
  const [reports, setReports] = useState([]);
  const [form, setForm] = useState({ location:"", description:"", reportType:"Harassment" });
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    api.getReports()
      .then(r=>setReports(r.reports||[]))
      .catch(()=>setReports([
        {id:"1",location:"Old Market",description:"Poor street lighting near east entrance",reportType:"Poor Lighting",timestamp:new Date(Date.now()-3600000).toISOString(),status:"active",severity:"Low",upvotes:5},
        {id:"2",location:"Backstreet Lane",description:"Group following women at night",reportType:"Suspicious Activity",timestamp:new Date(Date.now()-7200000).toISOString(),status:"active",severity:"High",upvotes:12},
        {id:"3",location:"Industrial Zone",description:"No CCTV, dark after 8 PM",reportType:"Unsafe Road",timestamp:new Date(Date.now()-10800000).toISOString(),status:"active",severity:"High",upvotes:8},
        {id:"4",location:"Park Area",description:"Eve-teasing reported near benches",reportType:"Harassment",timestamp:new Date(Date.now()-14400000).toISOString(),status:"resolved",severity:"Medium",upvotes:15},
      ]))
      .finally(()=>setLoading(false));
  }, []);

  const submit = async () => {
    if (!form.location||!form.description) { addAlert("Fill location and description","warning"); return; }
    setSubmitting(true);
    try {
      const r = await api.submitReport(form);
      setReports(p=>[r.report,...p]);
      addAlert("Report submitted!","success");
    } catch {
      setReports(p=>[{id:Date.now().toString(),...form,timestamp:new Date().toISOString(),status:"active",upvotes:0},...p]);
      addAlert("Report added (demo)","success");
    }
    setForm({location:"",description:"",reportType:"Harassment"});
    setSubmitting(false);
  };

  const upvote = async (id) => {
    try { await api.upvoteReport(id); } catch {}
    setReports(p=>p.map(r=>r.id===id?{...r,upvotes:(r.upvotes||0)+1}:r));
  };

  const since = (ts) => {
    const d = Date.now()-new Date(ts).getTime();
    const h=Math.floor(d/3600000), m=Math.floor((d%3600000)/60000);
    return h>0?`${h}h ago`:`${m}m ago`;
  };

  const dotColor = (s) => s==="High"?"#ef4444":s==="Medium"?"#f59e0b":"#22c55e";
  const filtered = filter==="all"?reports:reports.filter(r=>r.status===filter||r.severity===filter||r.reportType===filter);

  return (
    <div className="two-col">
      <div className="card">
        <div className="card-header">
          <div className="card-title"><span className="card-title-icon">◉</span>Report Unsafe Area</div>
        </div>
        <div className="form-group">
          <label className="form-label">Location</label>
          <input className="form-input" placeholder="e.g. Old Market, Gate 3" value={form.location} onChange={e=>setForm({...form,location:e.target.value})}/>
        </div>
        <div className="form-group">
          <label className="form-label">Report Type</label>
          <select className="form-select" value={form.reportType} onChange={e=>setForm({...form,reportType:e.target.value})}>
            {TYPES.map(t=><option key={t}>{t}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea className="form-textarea" placeholder="Describe the unsafe situation..." value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/>
        </div>
        <button className="btn-primary" onClick={submit} disabled={submitting} style={{width:"100%"}}>
          {submitting?<><span className="spinner"/>Submitting...</>:"◉ Submit Report"}
        </button>

        <div className="divider"/>
        <div style={{fontSize:12,color:"var(--text3)",fontWeight:600,marginBottom:8}}>Quick Tips</div>
        {["Be specific about the location","Note time and lighting conditions","Your report helps others stay safe"].map((t,i)=>(
          <div key={i} style={{fontSize:12,color:"var(--text2)",padding:"5px 0",display:"flex",gap:8}}>
            <span style={{color:"var(--accent)"}}>→</span>{t}
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title"><span className="card-title-icon">◎</span>Community Feed</div>
          <span style={{fontSize:12,color:"var(--text3)"}}>{reports.length} total</span>
        </div>
        <div style={{display:"flex",gap:6,marginBottom:14,flexWrap:"wrap"}}>
          {["all","active","resolved","High","Medium"].map(f=>(
            <button key={f} className={filter===f?"btn-primary":"btn-ghost"} onClick={()=>setFilter(f)}
              style={filter===f?{padding:"4px 10px",fontSize:11}:{padding:"4px 10px",fontSize:11}}>
              {f}
            </button>
          ))}
        </div>
        {loading?<div style={{textAlign:"center",padding:20}}><span className="spinner"/></div>:
          <div className="report-list">
            {filtered.map(r=>(
              <div key={r.id} className="report-item">
                <div className="report-dot" style={{background:dotColor(r.severity||"Low")}}/>
                <div className="report-content">
                  <div className="report-location">{r.location}</div>
                  <div className="report-desc">{r.description}</div>
                  <div className="report-meta">
                    <span className={`badge ${r.severity==="High"?"badge-red":r.severity==="Medium"?"badge-yellow":"badge-green"}`}>{r.severity||"Low"}</span>
                    <span className="badge badge-gray">{r.reportType}</span>
                    <span>{since(r.timestamp)}</span>
                    <button className="report-upvote" onClick={()=>upvote(r.id)}>▲ {r.upvotes||0}</button>
                    {r.status==="resolved"&&<span className="badge badge-green">✓ Resolved</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        }
      </div>
    </div>
  );
}
