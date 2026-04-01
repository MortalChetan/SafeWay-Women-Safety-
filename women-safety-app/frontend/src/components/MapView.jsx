import React, { useState } from "react";

const CITY_LAYOUTS = {
  delhi: [
    { id: "downtown",       x: 300, y: 200, crime: 35, name: "Downtown" },
    { id: "old_market",     x: 420, y: 150, crime: 72, name: "Old Market" },
    { id: "university",     x: 190, y: 310, crime: 20, name: "University" },
    { id: "industrial",     x: 100, y: 140, crime: 85, name: "Industrial" },
    { id: "park_area",      x: 460, y: 265, crime: 45, name: "Park Area" },
    { id: "mall_road",      x: 280, y: 110, crime: 15, name: "Mall Road" },
    { id: "backstreet",     x: 370, y: 315, crime: 90, name: "Backstreet" },
    { id: "metro_stn",      x: 320, y: 255, crime: 25, name: "Metro Stn" },
    { id: "saket",          x: 220, y: 200, crime: 18, name: "Saket" },
    { id: "lajpat_nagar",   x: 390, y: 210, crime: 38, name: "Lajpat Ngr" },
    { id: "dwarka",         x: 120, y: 270, crime: 30, name: "Dwarka" },
    { id: "rohini",         x: 160, y: 180, crime: 55, name: "Rohini" },
  ],
  mumbai: [
    { id: "andheri_west",   x: 200, y: 130, crime: 40, name: "Andheri W" },
    { id: "dharavi",        x: 330, y: 230, crime: 78, name: "Dharavi" },
    { id: "bandra",         x: 250, y: 200, crime: 22, name: "Bandra" },
    { id: "cst",            x: 400, y: 280, crime: 28, name: "CST" },
    { id: "dadar",          x: 300, y: 170, crime: 50, name: "Dadar" },
    { id: "juhu_beach",     x: 130, y: 220, crime: 33, name: "Juhu Beach" },
    { id: "kurla",          x: 380, y: 160, crime: 68, name: "Kurla" },
    { id: "powai",          x: 470, y: 130, crime: 15, name: "Powai" },
    { id: "lower_parel",    x: 340, y: 290, crime: 12, name: "Lower Parel" },
    { id: "worli",          x: 270, y: 310, crime: 20, name: "Worli" },
  ],
  bangalore: [
    { id: "mg_road",        x: 300, y: 200, crime: 18, name: "MG Road" },
    { id: "electronic_city",x: 380, y: 320, crime: 30, name: "Elec. City" },
    { id: "koramangala",    x: 380, y: 230, crime: 25, name: "Koramangala" },
    { id: "whitefield",     x: 480, y: 180, crime: 22, name: "Whitefield" },
    { id: "majestic",       x: 220, y: 180, crime: 65, name: "Majestic" },
    { id: "jayanagar",      x: 290, y: 300, crime: 35, name: "Jayanagar" },
    { id: "hsr_layout",     x: 430, y: 290, crime: 20, name: "HSR Layout" },
    { id: "btm_layout",     x: 330, y: 280, crime: 42, name: "BTM Layout" },
    { id: "indiranagar",    x: 420, y: 175, crime: 28, name: "Indiranagar" },
  ],
  hyderabad: [
    { id: "charminar",      x: 350, y: 270, crime: 65, name: "Charminar" },
    { id: "jubilee_hills",  x: 220, y: 180, crime: 20, name: "Jubilee Hills" },
    { id: "hitech_city",    x: 150, y: 150, crime: 15, name: "HiTech City" },
    { id: "banjara_hills",  x: 270, y: 200, crime: 18, name: "Banjara Hills" },
    { id: "secunderabad",   x: 400, y: 150, crime: 48, name: "Secunderabad" },
    { id: "old_city",       x: 420, y: 290, crime: 70, name: "Old City" },
    { id: "madhapur",       x: 160, y: 230, crime: 12, name: "Madhapur" },
  ],
  chennai: [
    { id: "t_nagar",        x: 280, y: 230, crime: 38, name: "T. Nagar" },
    { id: "marina_beach",   x: 450, y: 200, crime: 45, name: "Marina Beach" },
    { id: "anna_nagar",     x: 200, y: 170, crime: 22, name: "Anna Nagar" },
    { id: "central_rly",    x: 380, y: 170, crime: 55, name: "Central Rly" },
    { id: "velachery",      x: 330, y: 310, crime: 20, name: "Velachery" },
    { id: "george_town",    x: 420, y: 270, crime: 62, name: "George Town" },
    { id: "adyar",          x: 310, y: 300, crime: 18, name: "Adyar" },
  ],
  kolkata: [
    { id: "park_street",    x: 310, y: 200, crime: 28, name: "Park Street" },
    { id: "howrah",         x: 200, y: 220, crime: 60, name: "Howrah" },
    { id: "salt_lake",      x: 440, y: 150, crime: 15, name: "Salt Lake" },
    { id: "burrabazar",     x: 260, y: 160, crime: 72, name: "Burrabazar" },
    { id: "new_town",       x: 490, y: 200, crime: 18, name: "New Town" },
    { id: "kalighat",       x: 290, y: 290, crime: 50, name: "Kalighat" },
  ],
  pune: [
    { id: "shivaji_nagar",  x: 280, y: 180, crime: 48, name: "Shivaji Ngr" },
    { id: "koregaon_park",  x: 380, y: 170, crime: 20, name: "Koregaon Pk" },
    { id: "hinjewadi",      x: 130, y: 180, crime: 12, name: "Hinjewadi" },
    { id: "fc_road",        x: 250, y: 250, crime: 32, name: "FC Road" },
    { id: "pimpri",         x: 170, y: 130, crime: 55, name: "Pimpri" },
    { id: "kothrud",        x: 200, y: 280, crime: 22, name: "Kothrud" },
  ],
  jaipur: [
    { id: "pink_city",      x: 310, y: 200, crime: 58, name: "Pink City" },
    { id: "mansarovar",     x: 200, y: 300, crime: 25, name: "Mansarovar" },
    { id: "vaishali_nagar", x: 160, y: 220, crime: 20, name: "Vaishali Ngr" },
    { id: "sindhi_camp",    x: 350, y: 170, crime: 62, name: "Sindhi Camp" },
    { id: "malviya_nagar",  x: 300, y: 300, crime: 30, name: "Malviya Ngr" },
    { id: "c_scheme",       x: 260, y: 170, crime: 28, name: "C-Scheme" },
  ],
  lucknow: [
    { id: "hazratganj",     x: 300, y: 200, crime: 35, name: "Hazratganj" },
    { id: "aminabad",       x: 230, y: 170, crime: 65, name: "Aminabad" },
    { id: "gomti_nagar",    x: 420, y: 180, crime: 18, name: "Gomti Nagar" },
    { id: "charbagh",       x: 250, y: 270, crime: 58, name: "Charbagh" },
    { id: "aliganj",        x: 390, y: 270, crime: 28, name: "Aliganj" },
  ],
  agra: [
    { id: "taj_ganj",       x: 310, y: 260, crime: 42, name: "Taj Ganj" },
    { id: "fatehabad_road", x: 240, y: 200, crime: 30, name: "Fatehabad Rd" },
    { id: "agra_cantt",     x: 180, y: 260, crime: 35, name: "Agra Cantt" },
    { id: "sikandra",       x: 160, y: 160, crime: 55, name: "Sikandra" },
    { id: "sadar_bazar",    x: 370, y: 200, crime: 50, name: "Sadar Bazar" },
    { id: "idgah",          x: 420, y: 270, crime: 68, name: "Idgah" },
  ],
};

const crimeColor = (c) => c < 30 ? "#22c55e" : c < 55 ? "#f59e0b" : "#ef4444";

function buildRoutes(zones, fromNode, toNode) {
  if (!fromNode || !toNode) return null;
  const others = zones.filter(z => z.id !== fromNode.id && z.id !== toNode.id);
  const sorted = [...others].sort((a, b) => a.crime - b.crime);
  const safeStops = sorted.slice(0, Math.min(2, sorted.length));
  const fastStops = [];
  const balStops = sorted.length > 0 ? [sorted[Math.floor(sorted.length / 2)]] : [];
  const buildPath = (stops) => [fromNode, ...stops, toNode];
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const pathDist = (nodes) => nodes.reduce((s, n, i) => i > 0 ? s + dist(nodes[i - 1], n) : 0, 0);
  const avgCrime = (nodes) => Math.round(nodes.reduce((s, n) => s + n.crime, 0) / nodes.length);
  const safeScore = (nodes) => Math.round(100 - avgCrime(nodes));
  const safePath = buildPath(safeStops);
  const fastPath = buildPath(fastStops);
  const balPath = buildPath(balStops);
  const toKm = (px) => (px / 600 * 12).toFixed(1);
  const toMin = (px, mult = 1) => Math.round(px / 600 * 50 * mult);
  return {
    safest:   { path: safePath, color: "#22c55e", dash: "none",  score: safeScore(safePath), dist: toKm(pathDist(safePath)), min: toMin(pathDist(safePath), 1.4) },
    balanced: { path: balPath,  color: "#f59e0b", dash: "6,4",   score: safeScore(balPath),  dist: toKm(pathDist(balPath)),  min: toMin(pathDist(balPath), 1.1)  },
    fastest:  { path: fastPath, color: "#ef4444", dash: "4,4",   score: safeScore(fastPath), dist: toKm(pathDist(fastPath)), min: toMin(pathDist(fastPath))        },
  };
}

function polylinePoints(nodes) { return nodes.map(n => `${n.x},${n.y}`).join(" "); }

function AnimatedDot({ path, color }) {
  if (!path || path.length < 2) return null;
  const d = path.map((n, i) => (i === 0 ? `M${n.x},${n.y}` : `L${n.x},${n.y}`)).join(" ");
  return (
    <circle r="7" fill={color} filter="url(#glow2)" opacity="0.9">
      <animateMotion dur="5s" repeatCount="indefinite" path={d} />
    </circle>
  );
}

export default function MapView({ routeData, city = "delhi", fromAreaId, toAreaId }) {
  const zones = CITY_LAYOUTS[city] || CITY_LAYOUTS.delhi;
  const fromNode = zones.find(z => z.id === fromAreaId);
  const toNode = zones.find(z => z.id === toAreaId);
  const routes = buildRoutes(zones, fromNode, toNode);
  const [activeRoute, setActiveRoute] = useState("safest");

  return (
    <div className="map-container">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <div className="map-label">◈ Route Map {fromNode && toNode ? `· ${fromNode.name} → ${toNode.name}` : ""}</div>
        {routes && (
          <div style={{ display: "flex", gap: 6 }}>
            {[
              { id: "safest",   label: "✓ Safe",    color: "#22c55e" },
              { id: "balanced", label: "⚖ Balance", color: "#f59e0b" },
              { id: "fastest",  label: "⚡ Fast",   color: "#ef4444" },
            ].map(r => (
              <button key={r.id} onClick={() => setActiveRoute(r.id)} style={{
                background: activeRoute === r.id ? `${r.color}22` : "transparent",
                border: `1px solid ${activeRoute === r.id ? r.color : "rgba(255,255,255,0.1)"}`,
                borderRadius: 8, padding: "3px 9px", cursor: "pointer",
                color: activeRoute === r.id ? r.color : "var(--text3)",
                fontSize: 10, fontWeight: activeRoute === r.id ? 700 : 400, transition: "all .2s",
              }}>{r.label}</button>
            ))}
          </div>
        )}
      </div>

      <svg className="map-svg" viewBox="0 0 600 400" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M40 0L0 0 0 40" fill="none" stroke="rgba(139,92,246,.05)" strokeWidth="1"/>
          </pattern>
          <filter id="glow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          <filter id="glow2"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        </defs>
        <rect width="600" height="400" fill="url(#grid)"/>
        {zones.map((a,i) => zones.slice(i+1).map(b => (
          <line key={`${a.id}-${b.id}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="rgba(255,255,255,.025)" strokeWidth="1"/>
        )))}
        {routes && Object.entries(routes).map(([key, r]) => (
          <polyline key={key} points={polylinePoints(r.path)} fill="none" stroke={r.color}
            strokeWidth={activeRoute === key ? 3.5 : 1.5} strokeDasharray={r.dash}
            opacity={activeRoute === key ? 0.95 : 0.2}
            filter={activeRoute === key ? "url(#glow)" : "none"}
            style={{ transition: "all .3s" }}/>
        ))}
        {zones.map(z => {
          const isFrom = z.id === fromAreaId;
          const isTo   = z.id === toAreaId;
          const isOnRoute = routes && routes[activeRoute]?.path.some(p => p.id === z.id);
          const c = crimeColor(z.crime);
          return (
            <g key={z.id}>
              <circle cx={z.x} cy={z.y} r={isFrom||isTo ? 26 : 18}
                fill={`${c}${isOnRoute?"28":"10"}`}
                stroke={isFrom ? "#8b5cf6" : isTo ? "#22c55e" : c}
                strokeWidth={isFrom||isTo ? 2 : 1}
                filter={isFrom||isTo ? "url(#glow)" : "none"}/>
              <circle cx={z.x} cy={z.y} r={isFrom||isTo ? 7 : 4}
                fill={isFrom ? "#8b5cf6" : isTo ? "#22c55e" : c} filter="url(#glow)"/>
              {(isFrom||isTo) && (
                <text x={z.x} y={z.y-32} textAnchor="middle"
                  fill={isFrom ? "#8b5cf6" : "#22c55e"} fontSize="9" fontWeight="700"
                  fontFamily="'DM Sans',sans-serif">{isFrom ? "FROM" : "TO"}</text>
              )}
              <text x={z.x} y={z.y+30} textAnchor="middle"
                fill={isOnRoute ? "rgba(255,255,255,.8)" : "rgba(255,255,255,.3)"}
                fontSize="8.5" fontFamily="'DM Sans',sans-serif">{z.name}</text>
            </g>
          );
        })}
        {routes && <AnimatedDot path={routes[activeRoute]?.path} color={routes[activeRoute]?.color}/>}
        {!fromNode && !toNode && (
          <text x="300" y="210" textAnchor="middle" fill="rgba(255,255,255,.22)"
            fontSize="13" fontFamily="'DM Sans',sans-serif">Select source & destination above to see routes</text>
        )}
        <g transform="translate(14,12)">
          <circle cx="6" cy="6" r="4" fill="#22c55e"/><text x="16" y="10" fill="rgba(255,255,255,.4)" fontSize="9" fontFamily="'DM Sans',sans-serif">Safest</text>
          <line x1="62" y1="6" x2="80" y2="6" stroke="#ef4444" strokeWidth="2" strokeDasharray="4,3"/>
          <text x="86" y="10" fill="rgba(255,255,255,.4)" fontSize="9" fontFamily="'DM Sans',sans-serif">Fastest</text>
          <line x1="140" y1="6" x2="158" y2="6" stroke="#f59e0b" strokeWidth="2" strokeDasharray="4,3"/>
          <text x="164" y="10" fill="rgba(255,255,255,.4)" fontSize="9" fontFamily="'DM Sans',sans-serif">Balanced</text>
        </g>
      </svg>

      {routes && (
        <div style={{ display:"flex", gap:8, marginTop:12 }}>
          {[
            { key:"safest",   icon:"✓", color:"#22c55e", label:"Safest"   },
            { key:"balanced", icon:"⚖", color:"#f59e0b", label:"Balanced" },
            { key:"fastest",  icon:"⚡", color:"#ef4444", label:"Fastest"  },
          ].map(r => {
            const route = routes[r.key];
            const isActive = activeRoute === r.key;
            return (
              <div key={r.key} onClick={() => setActiveRoute(r.key)} style={{
                flex:1, padding:"10px", borderRadius:10, cursor:"pointer",
                background: isActive ? `${r.color}15` : "rgba(255,255,255,0.03)",
                border:`1px solid ${isActive ? r.color : "rgba(255,255,255,0.07)"}`,
                transition:"all .2s",
              }}>
                <div style={{ fontSize:11, color:r.color, fontWeight:700, marginBottom:4 }}>{r.icon} {r.label}</div>
                <div style={{ fontSize:22, fontWeight:800, color:r.color }}>{route.score}</div>
                <div style={{ fontSize:9, color:"var(--text3)" }}>Safety Score</div>
                <div style={{ marginTop:6, fontSize:10, color:"var(--text2)" }}>📍 {route.dist} km · ⏱ {route.min} min</div>
                <div style={{ marginTop:4, fontSize:9, color:"var(--text3)" }}>
                  via {route.path.slice(1,-1).map(p=>p.name).join(" → ") || "Direct"}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
