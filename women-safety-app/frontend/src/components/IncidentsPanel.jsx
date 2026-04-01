import React, { useState, useEffect } from "react";
import { api } from "../api.js";

const MOCK = [
  {id:"inc_001",zone:"Old Market",     type:"Harassment",         severity:"High",   time:"22:30",date:"2024-12-20",description:"Street harassment near Old Market gate",        resolved:false},
  {id:"inc_002",zone:"Industrial Zone",type:"Stalking",           severity:"High",   time:"21:00",date:"2024-12-19",description:"Woman followed from Industrial Zone bus stop",   resolved:false},
  {id:"inc_003",zone:"Backstreet Lane",type:"Theft",              severity:"Medium", time:"20:15",date:"2024-12-18",description:"Bag snatching on Backstreet Lane",               resolved:true },
  {id:"inc_004",zone:"Park Area",      type:"Poor Lighting",      severity:"Low",    time:"19:45",date:"2024-12-17",description:"Street lights non-functional in Park Area",      resolved:false},
  {id:"inc_005",zone:"Old Market",     type:"Assault",            severity:"High",   time:"23:00",date:"2024-12-16",description:"Physical altercation near market",               resolved:true },
  {id:"inc_006",zone:"Dharavi",        type:"Harassment",         severity:"Medium", time:"20:00",date:"2024-12-15",description:"Verbal harassment in Dharavi transit area",      resolved:false},
  {id:"inc_007",zone:"Backstreet Lane",type:"Unsafe Road",        severity:"High",   time:"18:30",date:"2024-12-14",description:"No CCTV, completely dark after 7 PM",           resolved:false},
  {id:"inc_008",zone:"Charminar Area", type:"Stalking",           severity:"High",   time:"21:30",date:"2024-12-13",description:"Group following women near Charminar",          resolved:false},
  {id:"inc_009",zone:"Industrial Zone",type:"Theft",              severity:"Medium", time:"17:00",date:"2024-12-12",description:"Mobile snatching near Industrial Zone",          resolved:true },
  {id:"inc_010",zone:"Park Area",      type:"Suspicious Activity",severity:"Medium", time:"22:00",date:"2024-12-11",description:"Suspicious persons loitering in park",          resolved:false},
  {id:"inc_011",zone:"Old Market",     type:"Harassment",         severity:"High",   time:"23:30",date:"2024-12-10",description:"Late night harassment near market alley",        resolved:false},
  {id:"inc_012",zone:"Shivaji Nagar",  type:"Poor Lighting",      severity:"Low",    time:"20:30",date:"2024-12-09",description:"Shivaji Nagar underpass has no lights",         resolved:false},
  {id:"inc_013",zone:"Dharavi",        type:"Assault",            severity:"High",   time:"22:15",date:"2024-12-08",description:"Attempted robbery in Dharavi",                  resolved:true },
  {id:"inc_014",zone:"Backstreet Lane",type:"Stalking",           severity:"High",   time:"21:45",date:"2024-12-07",description:"Woman followed on foot for 15 minutes",         resolved:false},
  {id:"inc_015",zone:"Industrial Zone",type:"Unsafe Road",        severity:"Medium", time:"19:00",date:"2024-12-06",description:"Broken footpath, poor visibility",              resolved:false},
  {id:"inc_016",zone:"Park Area",      type:"Harassment",         severity:"Medium", time:"20:45",date:"2024-12-05",description:"Eve-teasing reported in park area",             resolved:true },
  {id:"inc_017",zone:"Charminar Area", type:"Theft",              severity:"High",   time:"22:00",date:"2024-12-04",description:"Chain snatching near Charminar",                resolved:false},
  {id:"inc_018",zone:"Old Market",     type:"Suspicious Activity",severity:"Medium", time:"21:00",date:"2024-12-03",description:"Unknown men blocking alley entrance",           resolved:false},
  {id:"inc_019",zone:"Dharavi",        type:"Poor Lighting",      severity:"Low",    time:"18:00",date:"2024-12-02",description:"Power outage in Dharavi sector",                resolved:true },
  {id:"inc_020",zone:"Backstreet Lane",type:"Assault",            severity:"High",   time:"23:00",date:"2024-12-01",description:"Attempted physical assault, escaped safely",    resolved:true },
  {id:"inc_021",zone:"Industrial Zone",type:"Harassment",         severity:"High",   time:"20:00",date:"2024-11-30",description:"Harassment near factory exit gate",             resolved:false},
  {id:"inc_022",zone:"Shivaji Nagar",  type:"Stalking",           severity:"Medium", time:"19:30",date:"2024-11-29",description:"Being followed near bus stop",                  resolved:false},
  {id:"inc_023",zone:"Park Area",      type:"Theft",              severity:"Medium", time:"17:45",date:"2024-11-28",description:"Wallet snatching near park entrance",           resolved:true },
  {id:"inc_024",zone:"Old Market",     type:"Unsafe Road",        severity:"Low",    time:"21:15",date:"2024-11-27",description:"Broken street lights, road hazard",             resolved:false},
  {id:"inc_025",zone:"Dharavi",        type:"Harassment",         severity:"High",   time:"22:30",date:"2024-11-26",description:"Late night harassment in transit zone",         resolved:false},
  {id:"inc_026",zone:"Charminar Area", type:"Suspicious Activity",severity:"Medium", time:"20:00",date:"2024-11-25",description:"Group of men blocking main road",               resolved:false},
  {id:"inc_027",zone:"Backstreet Lane",type:"Theft",              severity:"High",   time:"21:00",date:"2024-11-24",description:"Mobile phone snatched by motorcycle",           resolved:true },
  {id:"inc_028",zone:"Industrial Zone",type:"Poor Lighting",      severity:"Low",    time:"19:00",date:"2024-11-23",description:"Industrial zone roads have no streetlights",    resolved:false},
  {id:"inc_029",zone:"Old Market",     type:"Assault",            severity:"High",   time:"23:45",date:"2024-11-22",description:"Woman attacked near market back lane",           resolved:true },
  {id:"inc_030",zone:"Park Area",      type:"Stalking",           severity:"Medium", time:"20:30",date:"2024-11-21",description:"Person following woman through park",           resolved:false},
  {id:"inc_031",zone:"Shivaji Nagar",  type:"Harassment",         severity:"High",   time:"22:00",date:"2024-11-20",description:"Night harassment near Shivaji Nagar",           resolved:false},
  {id:"inc_032",zone:"Dharavi",        type:"Unsafe Road",        severity:"Medium", time:"18:30",date:"2024-11-19",description:"Unlit underpass, dangerous at night",           resolved:false},
];

const ALL_TYPES = ["All",...new Set(MOCK.map(i=>i.type))];
const ALL_SEVS  = ["All","High","Medium","Low"];

const sevColor  = { High:"badge-red", Medium:"badge-yellow", Low:"badge-green" };
const typeIcon  = { Harassment:"😠", Stalking:"👁", Theft:"💰", Assault:"✊", "Poor Lighting":"💡", "Unsafe Road":"🚧", "Suspicious Activity":"🔍" };

export default function IncidentsPanel({ addAlert }) {
  const [incidents, setIncidents] = useState(MOCK);
  const [typeFilter, setTypeFilter] = useState("All");
  const [sevFilter,  setSevFilter]  = useState("All");
  const [showResolved, setShowResolved] = useState(true);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api.getIncidents()
      .then(r => { if(r.incidents?.length) setIncidents(r.incidents); })
      .catch(() => {});
  }, []);

  const filtered = incidents.filter(i => {
    if (typeFilter !== "All" && i.type !== typeFilter) return false;
    if (sevFilter  !== "All" && i.severity !== sevFilter)  return false;
    if (!showResolved && i.resolved) return false;
    if (search && !i.description.toLowerCase().includes(search.toLowerCase()) && !i.zone.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const counts = { High:incidents.filter(i=>i.severity==="High").length, Medium:incidents.filter(i=>i.severity==="Medium").length, Low:incidents.filter(i=>i.severity==="Low").length };

  return (
    <div>
      {/* Summary */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12,marginBottom:18}}>
        {[
          {label:"Total Incidents",value:incidents.length,color:"var(--text)"},
          {label:"High Severity",  value:counts.High,      color:"var(--red2)"},
          {label:"Unresolved",     value:incidents.filter(i=>!i.resolved).length, color:"var(--yellow2)"},
          {label:"Resolved",       value:incidents.filter(i=>i.resolved).length,  color:"var(--green2)"},
        ].map(c=>(
          <div key={c.label} className="stat-card">
            <div className="stat-value" style={{color:c.color}}>{c.value}</div>
            <div className="stat-label">{c.label}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title"><span className="card-title-icon">⚠</span>Incident Log — {filtered.length} of {incidents.length}</div>
        </div>

        {/* Filters */}
        <div style={{display:"flex",gap:10,marginBottom:14,flexWrap:"wrap",alignItems:"center"}}>
          <input className="form-input" placeholder="🔍 Search incidents..." value={search}
            onChange={e=>setSearch(e.target.value)} style={{maxWidth:220,flex:1}}/>
          <select className="form-select" value={sevFilter} onChange={e=>setSevFilter(e.target.value)} style={{maxWidth:130}}>
            {ALL_SEVS.map(s=><option key={s}>{s}</option>)}
          </select>
          <select className="form-select" value={typeFilter} onChange={e=>setTypeFilter(e.target.value)} style={{maxWidth:180}}>
            {ALL_TYPES.map(t=><option key={t}>{t}</option>)}
          </select>
          <label style={{display:"flex",alignItems:"center",gap:6,fontSize:13,color:"var(--text2)",cursor:"pointer",whiteSpace:"nowrap"}}>
            <input type="checkbox" checked={showResolved} onChange={e=>setShowResolved(e.target.checked)}
              style={{accentColor:"var(--accent)"}}/>
            Show Resolved
          </label>
        </div>

        {/* Table */}
        <div style={{overflowX:"auto"}}>
          <table className="incidents-table">
            <thead>
              <tr><th>#</th><th>Date & Time</th><th>Zone</th><th>Type</th><th>Severity</th><th>Description</th><th>Status</th></tr>
            </thead>
            <tbody>
              {filtered.map((inc,idx)=>(
                <tr key={inc.id} onClick={()=>setSelected(selected===inc.id?null:inc.id)}
                  style={{cursor:"pointer",background:selected===inc.id?"var(--surface2)":""}}>
                  <td style={{color:"var(--text3)",fontSize:11}}>{String(idx+1).padStart(2,"0")}</td>
                  <td style={{whiteSpace:"nowrap"}}>
                    <div style={{fontSize:12,color:"var(--text)"}}>{inc.date}</div>
                    <div style={{fontSize:11,color:"var(--text3)"}}>{inc.time}</div>
                  </td>
                  <td style={{fontWeight:600,color:"var(--text)",whiteSpace:"nowrap"}}>{inc.zone}</td>
                  <td style={{whiteSpace:"nowrap"}}>
                    <span>{typeIcon[inc.type]||"📋"} {inc.type}</span>
                  </td>
                  <td><span className={`badge ${sevColor[inc.severity]}`}>{inc.severity}</span></td>
                  <td style={{maxWidth:200,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{inc.description}</td>
                  <td>
                    {inc.resolved
                      ? <span className="badge badge-green">✓ Resolved</span>
                      : <span className="badge badge-red">● Active</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="empty-state"><div className="empty-icon">🔍</div><div className="empty-text">No incidents match your filters</div></div>
        )}
      </div>
    </div>
  );
}
