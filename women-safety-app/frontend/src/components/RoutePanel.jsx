import React from "react";

function ScoreRing({ score, size = 90 }) {
  const r = 36, circ = 2 * Math.PI * r;
  const fill = (score / 100) * circ;
  const color = score >= 70 ? "#22c55e" : score >= 40 ? "#f59e0b" : "#ef4444";
  return (
    <div style={{ position:"relative", width:size, height:size, flexShrink:0 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform:"rotate(-90deg)" }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,.05)" strokeWidth="8"/>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth="8"
          strokeDasharray={`${fill} ${circ}`} strokeLinecap="round"
          style={{ transition:"stroke-dasharray .9s ease" }}/>
      </svg>
      <div style={{ position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center" }}>
        <span style={{ fontFamily:"'Syne',sans-serif",fontSize:18,fontWeight:800,color }}>{score}</span>
        <span style={{ fontSize:8,color:"var(--text3)",textTransform:"uppercase",letterSpacing:1 }}>safety</span>
      </div>
    </div>
  );
}

const ROUTE_STYLES = {
  safest: { cls:"safe-route", accent:"#22c55e", icon:"✓" },
  fastest: { cls:"fast-route", accent:"#ef4444", icon:"⚡" },
  balanced: { cls:"balanced-route", accent:"#f59e0b", icon:"⚖" },
};

function getRiskCls(r) {
  if (!r) return "";
  return r === "Low" ? "risk-low" : r === "Medium" ? "risk-medium" : "risk-high";
}

export default function RoutePanel({ routeData, expanded, addAlert }) {
  if (!routeData) {
    return (
      <div className="card">
        <div className="card-header">
          <div><div className="card-title"><span className="card-title-icon">↗</span>Route Analysis</div>
          <div className="card-subtitle">Enter source & destination above and click "Get Safe Routes"</div></div>
        </div>
        <div className="empty-state"><div className="empty-icon">🗺️</div>
          <div className="empty-text">No routes yet — enter your journey details above</div></div>
      </div>
    );
  }

  const { routes, aiPrediction, timeOfDay, source, destination } = routeData;

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <div className="card-title"><span className="card-title-icon">↗</span>Route Analysis</div>
          <div className="card-subtitle">{source} → {destination} · {timeOfDay?.toUpperCase()}</div>
        </div>
        {aiPrediction && <div className={`risk-badge ${getRiskCls(aiPrediction.risk)}`}>⬡ AI: {aiPrediction.risk} Risk</div>}
      </div>

      <div className="route-cards">
        {Object.entries(routes).map(([key, route]) => {
          const style = ROUTE_STYLES[key] || ROUTE_STYLES.balanced;
          return (
            <div key={key} className={`route-card ${style.cls}`}>
              <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:8, marginBottom:10 }}>
                <div>
                  <div className="route-card-name">{style.icon} {route.name}</div>
                  <div className="route-meta">
                    <div className="route-meta-item">📍 {route.distance}</div>
                    <div className="route-meta-item">⏱ {route.duration}</div>
                  </div>
                </div>
                <ScoreRing score={route.safetyScore} />
              </div>
              <div className="route-path">
                {route.path?.map((stop,i) => (
                  <div key={i} className="route-path-item">
                    <div className="route-path-dot" style={{ background: i===0||i===route.path.length-1 ? style.accent : "var(--accent)" }}/>
                    {stop}
                  </div>
                ))}
              </div>
              {route.highlights?.length > 0 && (
                <div className="route-highlights">
                  {route.highlights.map((h,i)=><span key={i} className="highlight-tag">{h}</span>)}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {aiPrediction?.recommendations?.length > 0 && (
        <>
          <div className="divider"/>
          <div className="card-title" style={{ fontSize:14, marginBottom:10 }}>
            <span className="card-title-icon">⬡</span> AI Safety Recommendations
          </div>
          <ul className="recs">
            {aiPrediction.recommendations.map((r,i)=>(
              <li key={i} className="rec-item"><span className="rec-icon">→</span>{r}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
