import React, { useState, useEffect, useCallback } from "react";
import { api } from "./api.js";
import RoutePanel from "./components/RoutePanel.jsx";
import RouteSearch from "./components/RouteSearch.jsx";
import SOSButton from "./components/SOSButton.jsx";
import SafetyScore from "./components/SafetyScore.jsx";
import CommunityReports from "./components/CommunityReports.jsx";
import LiveTracking from "./components/LiveTracking.jsx";
import RiskPredictor from "./components/RiskPredictor.jsx";
import MapView from "./components/MapView.jsx";
import ContactsManager from "./components/ContactsManager.jsx";
import JourneyShare from "./components/JourneyShare.jsx";
import FakeCall from "./components/FakeCall.jsx";
import HeatMap from "./components/HeatMap.jsx";
import DangerAlerts from "./components/DangerAlerts.jsx";
import AILog from "./components/AILog.jsx";
import StatsOverview from "./components/StatsOverview.jsx";
import IncidentsPanel from "./components/IncidentsPanel.jsx";
import "./App.css";

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [routeData, setRouteData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [alerts, setAlerts] = useState([]);
  const [backendStatus, setBackendStatus] = useState("checking");
  const [dangerCount, setDangerCount] = useState(0);

  // For new search state
  const [selectedCity, setSelectedCity] = useState("delhi");
  const [fromAreaId, setFromAreaId] = useState("");
  const [toAreaId, setToAreaId] = useState("");
  const [source, setSource] = useState("");
  const [destination, setDestination] = useState("");

  const addAlert = useCallback((msg, type = "info") => {
    const id = Date.now() + Math.random();
    setAlerts(p => [...p, { id, msg, type }]);
    setTimeout(() => setAlerts(p => p.filter(a => a.id !== id)), 5000);
  }, []);

  useEffect(() => {
    fetch("http://localhost:3001/health")
      .then(() => setBackendStatus("online"))
      .catch(() => setBackendStatus("offline"));
    api.getDangerAlerts()
      .then(r => setDangerCount(r.alerts?.filter(a => a.severity === "High").length || 0))
      .catch(() => setDangerCount(3));
  }, []);

  const handleSearch = async ({ source: src, destination: dest, city, cityName, fromArea, toArea, timeOfDay, routePref }) => {
    setLoading(true);
    setSelectedCity(city);
    setFromAreaId(fromArea?.id || "");
    setToAreaId(toArea?.id || "");
    setSource(src);
    setDestination(dest);

    try {
      const data = await api.getRoute(src, dest);
      setRouteData({ ...data, city, cityName, fromArea, toArea, timeOfDay, routePref });
      addAlert(`Routes found: ${src} → ${dest}`, "success");
    } catch {
      // Mock route data using area crime rates
      const srcScore = fromArea ? Math.round(100 - fromArea.crimeRate) : 70;
      const dstScore = toArea   ? Math.round(100 - toArea.crimeRate)   : 70;
      const avgScore = Math.round((srcScore + dstScore) / 2);

      setRouteData({
        source: src, destination: dest, timeOfDay, city, cityName,
        fromArea, toArea, routePref,
        routes: {
          safest: {
            name: "Safest Route",
            path: [src, "Well-Lit Corridor", "Police Patrol Zone", dest],
            distance: "4.8 km", duration: "22 min",
            safetyScore: Math.min(95, avgScore + 15),
            highlights: ["Well-lit roads", "CCTV 90%+", "Police patrol"],
          },
          fastest: {
            name: "Fastest Route",
            path: [src, dest],
            distance: "2.6 km", duration: "9 min",
            safetyScore: Math.max(20, avgScore - 25),
            highlights: ["Shortest path", "Low lighting", "No patrol"],
          },
          balanced: {
            name: "Balanced Route",
            path: [src, "Main Road Junction", dest],
            distance: "3.5 km", duration: "15 min",
            safetyScore: avgScore,
            highlights: ["Mixed lighting", "Some CCTV coverage"],
          },
        },
        aiPrediction: {
          risk: avgScore >= 70 ? "Low" : avgScore >= 45 ? "Medium" : "High",
          riskScore: 100 - avgScore,
          recommendations: [
            `Travel during ${timeOfDay === "night" ? "daytime if possible" : "well-lit hours"}`,
            "Share your live location with trusted contacts",
            "Stay on main roads with CCTV coverage",
            `${cityName} police helpline: 100`,
          ],
        },
      });
      addAlert("Demo mode — route analysis loaded", "warning");
    }
    setLoading(false);
    setActiveTab("routes");
  };

  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: "◈" },
    { id: "routes",    label: "Routes",    icon: "↗" },
    { id: "heatmap",   label: "Heat Map",  icon: "⬡" },
    { id: "risk",      label: "AI Predict",icon: "◆" },
    { id: "ailog",     label: "AI Log",    icon: "◉" },
    { id: "alerts",    label: "Alerts",    icon: "△", badge: dangerCount },
    { id: "community", label: "Community", icon: "◎" },
    { id: "incidents", label: "Incidents", icon: "⚠" },
    { id: "contacts",  label: "Contacts",  icon: "👥" },
    { id: "journey",   label: "Journey",   icon: "🗺" },
    { id: "fakecall",  label: "Safe Exit", icon: "📞" },
    { id: "tracking",  label: "Tracking",  icon: "📍" },
    { id: "stats",     label: "Stats",     icon: "📊" },
  ];

  return (
    <div className="app">
      <div className="alerts-container">
        {alerts.map(a => (
          <div key={a.id} className={`alert alert-${a.type}`}>
            {a.type === "success" ? "✓" : a.type === "warning" ? "⚠" : a.type === "error" ? "🚨" : "ℹ"} {a.msg}
          </div>
        ))}
      </div>

      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-icon">⬡</span>
            <div>
              <h1 className="logo-title">SafeWay</h1>
              <p className="logo-sub">Women Safety Navigation System</p>
            </div>
          </div>
          <div className="header-right">
            <div className={`status-pill ${backendStatus}`}>
              <span className="dot"></span>
              {backendStatus === "online" ? "System Online" : backendStatus === "offline" ? "Demo Mode" : "Connecting..."}
            </div>
            {dangerCount > 0 && (
              <div style={{ background:"rgba(239,68,68,.12)", border:"1px solid rgba(239,68,68,.25)", borderRadius:20, padding:"5px 11px", fontSize:11, color:"var(--red2)", display:"flex", alignItems:"center", gap:5 }}>
                🔴 {dangerCount} Active Alerts
              </div>
            )}
            <SOSButton addAlert={addAlert} />
          </div>
        </div>
      </header>

      {/* ── New enhanced route search bar ── */}
      <RouteSearch onSearch={handleSearch} loading={loading} />

      <nav className="tabs">
        {tabs.map(t => (
          <button key={t.id} className={`tab ${activeTab === t.id ? "tab-active" : ""}`} onClick={() => setActiveTab(t.id)}>
            <span className="tab-icon">{t.icon}</span>
            {t.label}
            {t.badge > 0 && <span className="tab-badge">{t.badge}</span>}
          </button>
        ))}
      </nav>

      <main className="main-content">
        {activeTab === "dashboard" && (
          <div className="dashboard-grid">
            <div className="col-wide">
              <MapView routeData={routeData} city={selectedCity} fromAreaId={fromAreaId} toAreaId={toAreaId} />
              <RoutePanel routeData={routeData} />
              <DangerAlerts addAlert={addAlert} compact />
            </div>
            <div className="col-narrow">
              <SafetyScore addAlert={addAlert} />
              <LiveTracking addAlert={addAlert} />
            </div>
          </div>
        )}
        {activeTab === "routes" && (
          <div>
            <MapView routeData={routeData} city={selectedCity} fromAreaId={fromAreaId} toAreaId={toAreaId} />
            <RoutePanel routeData={routeData} expanded addAlert={addAlert} />
          </div>
        )}
        {activeTab === "heatmap"   && <HeatMap addAlert={addAlert} />}
        {activeTab === "risk"      && <RiskPredictor addAlert={addAlert} />}
        {activeTab === "ailog"     && <AILog addAlert={addAlert} />}
        {activeTab === "alerts"    && <DangerAlerts addAlert={addAlert} expanded />}
        {activeTab === "community" && <CommunityReports addAlert={addAlert} />}
        {activeTab === "incidents" && <IncidentsPanel addAlert={addAlert} />}
        {activeTab === "contacts"  && <ContactsManager addAlert={addAlert} />}
        {activeTab === "journey"   && <JourneyShare addAlert={addAlert} source={source} destination={destination} />}
        {activeTab === "fakecall"  && <FakeCall addAlert={addAlert} />}
        {activeTab === "tracking"  && <LiveTracking addAlert={addAlert} expanded />}
        {activeTab === "stats"     && <StatsOverview addAlert={addAlert} />}
      </main>
    </div>
  );
}
