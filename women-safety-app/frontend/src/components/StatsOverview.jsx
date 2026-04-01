import React, { useState, useEffect } from "react";
import { api } from "../api.js";

const MOCK_STATS = {
  totalIncidents:32, resolvedIncidents:11, activeAlerts:21, safeZones:6, dangerZones:4,
  sosAlertsThisMonth:14, communityReportsThisMonth:28, avgResponseTime:"8 min",
  liveSOSAlerts:2, communityReports:36, activeJourneys:1, trustedContacts:3, aiPredictions:24, dangerZonesActive:3,
};
const MOCK_BY_TYPE = { Harassment:10, Stalking:7, Theft:6, Assault:4, "Poor Lighting":3, "Unsafe Road":2 };
const MOCK_BY_SEV  = { High:18, Medium:10, Low:4 };
const MOCK_DANGER  = [{name:"Backstreet Lane",crimeRate:90},{name:"Industrial Zone",crimeRate:85},{name:"Dharavi",crimeRate:78},{name:"Old Market",crimeRate:72},{name:"Charminar Area",crimeRate:65}];
const MOCK_SAFE    = [{name:"Mall Road",crimeRate:15},{name:"MG Road",crimeRate:18},{name:"University Area",crimeRate:20},{name:"Bandra",crimeRate:22},{name:"Metro Station",crimeRate:25}];

const CITIES_DATA = [
  { name:"New Delhi",   zones:8, incidents:21, safetyAvg:48 },
  { name:"Mumbai",      zones:3, incidents:7,  safetyAvg:53 },
  { name:"Bangalore",   zones:2, incidents:0,  safetyAvg:76 },
  { name:"Hyderabad",   zones:1, incidents:3,  safetyAvg:35 },
  { name:"Pune",        zones:1, incidents:1,  safetyAvg:52 },
];

const MONTHLY = [
  { month:"Jul", incidents:18, sos:6  },
  { month:"Aug", incidents:22, sos:9  },
  { month:"Sep", incidents:19, sos:7  },
  { month:"Oct", incidents:26, sos:11 },
  { month:"Nov", incidents:29, sos:13 },
  { month:"Dec", incidents:32, sos:14 },
];

export default function StatsOverview({ addAlert }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getStats()
      .then(r => setStats(r))
      .catch(() => setStats({ stats:MOCK_STATS, incidentsByType:MOCK_BY_TYPE, incidentsBySeverity:MOCK_BY_SEV, topDangerZones:MOCK_DANGER, safestZones:MOCK_SAFE }))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{textAlign:"center",padding:60}}><span className="spinner"/></div>;

  const s   = stats?.stats || MOCK_STATS;
  const byT = stats?.incidentsByType || MOCK_BY_TYPE;
  const byS = stats?.incidentsBySeverity || MOCK_BY_SEV;
  const top = stats?.topDangerZones || MOCK_DANGER;
  const safe= stats?.safestZones || MOCK_SAFE;

  const maxMonthly = Math.max(...MONTHLY.map(m=>m.incidents));

  return (
    <div>
      {/* Hero stats */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:20}}>
        {[
          { label:"Total Incidents",    value:s.totalIncidents,        icon:"⚠",  color:"var(--red2)",    change:"+4 this month",   bad:true  },
          { label:"Resolved",           value:s.resolvedIncidents,     icon:"✓",  color:"var(--green2)",  change:"34% resolved"             },
          { label:"Active Alerts",      value:s.activeAlerts,          icon:"△",  color:"var(--yellow2)", change:"3 critical",      bad:true  },
          { label:"SOS This Month",     value:s.sosAlertsThisMonth,    icon:"🚨", color:"var(--red2)",    change:"All responded",           },
          { label:"Community Reports",  value:s.communityReportsThisMonth, icon:"◉", color:"var(--accent2)", change:"+6 this week" },
          { label:"AI Predictions",     value:s.aiPredictions,         icon:"◆",  color:"var(--accent2)", change:"Live model"               },
          { label:"Trusted Contacts",   value:s.trustedContacts,       icon:"👥", color:"var(--green2)",  change:"Auto-notified"            },
          { label:"Avg Response Time",  value:s.avgResponseTime,       icon:"⏱",  color:"var(--text)",    change:"Emergency services"       },
        ].map(c=>(
          <div key={c.label} className="stat-card">
            <div style={{fontSize:18,marginBottom:2}}>{c.icon}</div>
            <div className="stat-value" style={{color:c.color,fontSize:c.value?.toString().length>4?20:28}}>{c.value}</div>
            <div className="stat-label">{c.label}</div>
            <div className={`stat-change ${c.bad?"bad":"up"}`}>{c.change}</div>
          </div>
        ))}
      </div>

      <div className="two-col" style={{marginBottom:20}}>
        {/* Monthly trend */}
        <div className="card">
          <div className="card-header">
            <div className="card-title"><span className="card-title-icon">📊</span>Monthly Incidents Trend</div>
          </div>
          <div style={{display:"flex",alignItems:"flex-end",gap:10,height:120,padding:"0 4px"}}>
            {MONTHLY.map(m=>(
              <div key={m.month} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
                <div style={{fontSize:11,color:"var(--text3)"}}>{m.incidents}</div>
                <div style={{width:"100%",borderRadius:4,background:"rgba(239,68,68,.7)",height:`${(m.incidents/maxMonthly)*90}px`,minHeight:6,transition:"height .8s ease"}}/>
                <div style={{width:"60%",borderRadius:4,background:"rgba(139,92,246,.6)",height:`${(m.sos/maxMonthly)*90}px`,minHeight:4}}/>
                <div style={{fontSize:10,color:"var(--text3)"}}>{m.month}</div>
              </div>
            ))}
          </div>
          <div style={{display:"flex",gap:16,marginTop:12,fontSize:11,color:"var(--text3)"}}>
            <div style={{display:"flex",alignItems:"center",gap:5}}><div style={{width:10,height:10,borderRadius:2,background:"rgba(239,68,68,.7)"}}/>Incidents</div>
            <div style={{display:"flex",alignItems:"center",gap:5}}><div style={{width:10,height:10,borderRadius:2,background:"rgba(139,92,246,.6)"}}/>SOS Alerts</div>
          </div>
        </div>

        {/* Incidents by type */}
        <div className="card">
          <div className="card-header">
            <div className="card-title"><span className="card-title-icon">◉</span>Incidents by Type</div>
          </div>
          {Object.entries(byT).sort((a,b)=>b[1]-a[1]).map(([type,count])=>{
            const total=Object.values(byT).reduce((s,v)=>s+v,0);
            const pct=Math.round((count/total)*100);
            return (
              <div key={type} style={{marginBottom:10}}>
                <div style={{display:"flex",justifyContent:"space-between",fontSize:13,marginBottom:4}}>
                  <span style={{color:"var(--text2)"}}>{type}</span>
                  <span style={{color:"var(--text3)"}}>{count} ({pct}%)</span>
                </div>
                <div style={{height:6,background:"var(--bg3)",borderRadius:3,overflow:"hidden"}}>
                  <div style={{height:"100%",width:`${pct}%`,background:"linear-gradient(90deg,var(--accent),var(--pink))",borderRadius:3,transition:"width .8s ease"}}/>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="two-col" style={{marginBottom:20}}>
        {/* Top danger zones */}
        <div className="card">
          <div className="card-header">
            <div className="card-title"><span className="card-title-icon">🔴</span>Top Danger Zones</div>
          </div>
          {top.map((z,i)=>(
            <div key={z.name} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 0",borderBottom:"1px solid var(--border)"}}>
              <div style={{fontFamily:"'Syne',sans-serif",fontSize:18,fontWeight:800,color:"var(--text3)",width:24}}>{i+1}</div>
              <div style={{flex:1}}>
                <div style={{fontSize:13,fontWeight:600,color:"var(--text)",marginBottom:3}}>{z.name}</div>
                <div style={{height:5,background:"var(--bg3)",borderRadius:3,overflow:"hidden"}}>
                  <div style={{height:"100%",width:`${z.crimeRate}%`,background:z.crimeRate>=75?"#dc2626":z.crimeRate>=50?"#ef4444":"#f59e0b",borderRadius:3}}/>
                </div>
              </div>
              <span style={{fontFamily:"'Syne',sans-serif",fontWeight:800,color:z.crimeRate>=75?"var(--red2)":"var(--yellow2)",fontSize:16}}>{z.crimeRate}</span>
            </div>
          ))}
        </div>

        {/* Safest zones */}
        <div className="card">
          <div className="card-header">
            <div className="card-title"><span className="card-title-icon">🟢</span>Safest Zones</div>
          </div>
          {safe.map((z,i)=>(
            <div key={z.name} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 0",borderBottom:"1px solid var(--border)"}}>
              <div style={{fontFamily:"'Syne',sans-serif",fontSize:18,fontWeight:800,color:"var(--text3)",width:24}}>{i+1}</div>
              <div style={{flex:1}}>
                <div style={{fontSize:13,fontWeight:600,color:"var(--text)",marginBottom:3}}>{z.name}</div>
                <div style={{height:5,background:"var(--bg3)",borderRadius:3,overflow:"hidden"}}>
                  <div style={{height:"100%",width:`${z.crimeRate}%`,background:"#22c55e",borderRadius:3}}/>
                </div>
              </div>
              <span style={{fontFamily:"'Syne',sans-serif",fontWeight:800,color:"var(--green2)",fontSize:16}}>{z.crimeRate}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Cities coverage */}
      <div className="card">
        <div className="card-header">
          <div className="card-title"><span className="card-title-icon">🌐</span>City Coverage</div>
          <span className="badge badge-purple">10 cities tracked</span>
        </div>
        <div style={{overflowX:"auto"}}>
          <table className="incidents-table">
            <thead>
              <tr><th>City</th><th>Zones Monitored</th><th>Incidents Logged</th><th>Avg Safety Score</th><th>Status</th></tr>
            </thead>
            <tbody>
              {CITIES_DATA.map(c=>(
                <tr key={c.name}>
                  <td style={{fontWeight:600,color:"var(--text)"}}>{c.name}</td>
                  <td>{c.zones} zones</td>
                  <td>{c.incidents}</td>
                  <td>
                    <div style={{display:"flex",alignItems:"center",gap:8}}>
                      <div style={{flex:1,height:5,background:"var(--bg3)",borderRadius:3,overflow:"hidden",maxWidth:60}}>
                        <div style={{height:"100%",width:`${c.safetyAvg}%`,background:c.safetyAvg>=65?"#22c55e":c.safetyAvg>=45?"#f59e0b":"#ef4444",borderRadius:3}}/>
                      </div>
                      <span style={{fontSize:13,fontWeight:700,color:"var(--text)"}}>{c.safetyAvg}</span>
                    </div>
                  </td>
                  <td><span className={`badge ${c.safetyAvg>=65?"badge-green":c.safetyAvg>=45?"badge-yellow":"badge-red"}`}>{c.safetyAvg>=65?"Safe":c.safetyAvg>=45?"Moderate":"Caution"}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
