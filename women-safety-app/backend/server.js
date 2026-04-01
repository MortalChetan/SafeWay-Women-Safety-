const express = require("express");
const cors = require("cors");
const axios = require("axios");
const { v4: uuidv4 } = require("uuid");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3001;
const AI_SERVICE_URL = "http://localhost:5001";

app.use(cors());
app.use(express.json());

// ─── Load data ────────────────────────────────────────────────────────────────
const crimeDataPath = path.join(__dirname, "../data/crimeData.json");
let crimeData = JSON.parse(fs.readFileSync(crimeDataPath, "utf8"));

// ─── In-memory stores ─────────────────────────────────────────────────────────
let reports = [];
let sosAlerts = [];
let locationHistory = [];
let contacts = [
  { id: "c_001", name: "Mom", phone: "+91-98765-43210", relation: "Mother", trusted: true },
  { id: "c_002", name: "Sister Priya", phone: "+91-87654-32109", relation: "Sister", trusted: true },
  { id: "c_003", name: "Best Friend Riya", phone: "+91-76543-21098", relation: "Friend", trusted: true },
];
let journeys = [];
let aiPredictionLog = [];
let dangerAlerts = [
  { id: "da_1", zone: "Backstreet Lane", message: "High crime activity reported in last 2 hours", severity: "High", time: new Date(Date.now() - 1800000).toISOString() },
  { id: "da_2", zone: "Industrial Zone", message: "Avoid after 8 PM — no police patrol tonight", severity: "High", time: new Date(Date.now() - 3600000).toISOString() },
  { id: "da_3", zone: "Old Market", message: "Bag snatching incident 30 minutes ago", severity: "Medium", time: new Date(Date.now() - 1800000).toISOString() },
  { id: "da_4", zone: "Park Area", message: "Lighting outage — extra caution advised", severity: "Medium", time: new Date(Date.now() - 7200000).toISOString() },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function getCurrentTimeOfDay() {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return "morning";
  if (h >= 12 && h < 17) return "day";
  if (h >= 17 && h < 20) return "evening";
  return "night";
}

function calculateSafetyScore(zoneIds, timeOfDay) {
  const zones = crimeData.zones.filter((z) => zoneIds.includes(z.id));
  if (!zones.length) return 50;

  let avg = zones.reduce((s, z) => s + z.crimeRate, 0) / zones.length;
  let score = 100 - avg;

  const penalty = { morning: 0, day: -5, evening: 10, night: 20 };
  score -= penalty[timeOfDay] || 0;

  const lightBonus = zones.map((z) => z.lightingLevel === "high" ? 8 : z.lightingLevel === "medium" ? 0 : -12);
  score += lightBonus.reduce((a, b) => a + b, 0) / lightBonus.length;

  const patrolBonus = zones.filter((z) => z.policePatrol).length * 5;
  score += patrolBonus;

  const cctvBonus = zones.reduce((s, z) => s + z.cctvCoverage, 0) / zones.length / 20;
  score += cctvBonus;

  return Math.max(0, Math.min(100, Math.round(score)));
}

async function getAIRisk(time, lighting, crowd) {
  try {
    const r = await axios.post(`${AI_SERVICE_URL}/predict-risk`, { time, lighting, crowd }, { timeout: 3000 });
    return r.data;
  } catch {
    const score = (time === "night" ? 40 : time === "evening" ? 25 : 5)
      + (lighting === "low" ? 35 : lighting === "medium" ? 15 : 5)
      + (crowd === "low" ? 25 : crowd === "medium" ? 10 : 2);
    const risk = score >= 70 ? "High" : score >= 40 ? "Medium" : "Low";
    return { risk, riskScore: score, color: risk === "High" ? "#ef4444" : risk === "Medium" ? "#f59e0b" : "#22c55e", recommendations: [] };
  }
}

// ─── ROUTES API ───────────────────────────────────────────────────────────────
app.get("/route", async (req, res) => {
  const { source = "Downtown", destination = "University Area" } = req.query;
  const timeOfDay = getCurrentTimeOfDay();

  const buildRoute = (r) => ({
    ...r,
    source,
    destination,
    safetyScore: calculateSafetyScore(r.zones, timeOfDay),
  });

  const safestRoute = buildRoute(crimeData.routes.safest);
  const fastestRoute = buildRoute(crimeData.routes.fastest);
  const balancedRoute = buildRoute(crimeData.routes.balanced);

  const avgLighting = safestRoute.safetyScore > 70 ? "high" : safestRoute.safetyScore > 40 ? "medium" : "low";
  const avgCrowd = safestRoute.safetyScore > 60 ? "high" : "low";
  const aiRisk = await getAIRisk(timeOfDay, avgLighting, avgCrowd);

  // Log AI prediction
  const logEntry = { id: uuidv4(), time: timeOfDay, lighting: avgLighting, crowd: avgCrowd, result: aiRisk.risk, score: aiRisk.riskScore, timestamp: new Date().toISOString(), source: "route_check" };
  aiPredictionLog.unshift(logEntry);
  if (aiPredictionLog.length > 50) aiPredictionLog.pop();

  res.json({
    success: true, source, destination, timeOfDay,
    routes: { safest: safestRoute, fastest: fastestRoute, balanced: balancedRoute },
    aiPrediction: aiRisk,
    timestamp: new Date().toISOString(),
  });
});

// ─── SAFETY SCORE API ─────────────────────────────────────────────────────────
app.get("/safety-score", async (req, res) => {
  const { zone = "zone_a", time } = req.query;
  const timeOfDay = time || getCurrentTimeOfDay();
  const zoneInfo = crimeData.zones.find((z) => z.id === zone) || crimeData.zones[0];
  const score = calculateSafetyScore([zone], timeOfDay);
  const aiRisk = await getAIRisk(timeOfDay, zoneInfo.lightingLevel, zoneInfo.crowdLevel);

  // Zone incidents
  const zoneIncidents = crimeData.incidents.filter((i) => i.zone === zone).slice(0, 5);

  res.json({
    success: true, zone: zoneInfo, safetyScore: score, timeOfDay, aiRisk,
    recentIncidents: zoneIncidents,
    factors: { crimeRate: zoneInfo.crimeRate, lighting: zoneInfo.lightingLevel, crowd: zoneInfo.crowdLevel, policePatrol: zoneInfo.policePatrol, cctvCoverage: zoneInfo.cctvCoverage, timeOfDay },
  });
});

// ─── REPORT API ───────────────────────────────────────────────────────────────
app.post("/report", (req, res) => {
  const { location, description, reportType, lat, lng } = req.body;
  if (!location || !description) return res.status(400).json({ success: false, message: "Location and description required." });
  const report = {
    id: uuidv4(), location, description, reportType: reportType || "general",
    lat: lat || 28.6139 + (Math.random() - 0.5) * 0.05,
    lng: lng || 77.209 + (Math.random() - 0.5) * 0.05,
    timestamp: new Date().toISOString(), status: "active", upvotes: 0,
  };
  reports.unshift(report);
  console.log(`📋 Community report: [${reportType}] ${location} — ${description}`);
  res.json({ success: true, message: "Report submitted.", report });
});

app.get("/reports", (req, res) => {
  const all = [...reports, ...crimeData.incidents.map((i) => ({
    id: i.id, location: crimeData.zones.find((z) => z.id === i.zone)?.name || i.zone,
    description: i.description, reportType: i.type,
    timestamp: `${i.date}T${i.time}:00`, status: i.resolved ? "resolved" : "active",
    severity: i.severity, upvotes: Math.floor(Math.random() * 20),
  }))];
  res.json({ success: true, reports: all, total: all.length });
});

app.post("/report/:id/upvote", (req, res) => {
  const r = reports.find((r) => r.id === req.params.id);
  if (r) { r.upvotes = (r.upvotes || 0) + 1; res.json({ success: true, upvotes: r.upvotes }); }
  else res.status(404).json({ success: false });
});

// ─── SOS API ─────────────────────────────────────────────────────────────────
app.post("/sos", (req, res) => {
  const { userId = "anonymous", lat, lng, message } = req.body;
  const alert = {
    id: uuidv4(), userId,
    lat: lat || 28.6139, lng: lng || 77.209,
    message: message || "Emergency! Need help immediately!",
    timestamp: new Date().toISOString(), status: "sent",
    notifiedContacts: contacts.filter((c) => c.trusted).map((c) => c.name),
  };
  sosAlerts.unshift(alert);

  console.log("🚨 ═══════════════════════════════════════════════════");
  console.log("🚨  EMERGENCY ALERT TRIGGERED!");
  console.log(`🚨  User     : ${userId}`);
  console.log(`🚨  Location : ${alert.lat.toFixed(5)}, ${alert.lng.toFixed(5)}`);
  console.log(`🚨  Message  : ${alert.message}`);
  console.log(`🚨  Time     : ${alert.timestamp}`);
  console.log("🚨  Emergency alert sent with location");
  console.log("🚨  SMS dispatched to: " + alert.notifiedContacts.join(", ") + " [SIMULATED]");
  console.log("🚨  Police notification sent [SIMULATED]");
  console.log("🚨  Live location sharing activated [SIMULATED]");
  console.log("🚨 ═══════════════════════════════════════════════════");

  // Auto-add danger alert
  dangerAlerts.unshift({ id: uuidv4(), zone: "Your Location", message: "SOS triggered — emergency services notified", severity: "High", time: new Date().toISOString() });

  res.json({
    success: true, message: "Emergency alert sent with location", alert,
    notified: alert.notifiedContacts, emergencyNumbers: ["100", "1091", "112"], simulated: true,
  });
});

app.get("/sos/alerts", (req, res) => res.json({ success: true, alerts: sosAlerts }));

// ─── CONTACTS API ─────────────────────────────────────────────────────────────
app.get("/contacts", (req, res) => res.json({ success: true, contacts }));

app.post("/contacts", (req, res) => {
  const { name, phone, relation } = req.body;
  if (!name || !phone) return res.status(400).json({ success: false, message: "Name and phone required." });
  const c = { id: uuidv4(), name, phone, relation: relation || "Contact", trusted: true, addedAt: new Date().toISOString() };
  contacts.push(c);
  console.log(`👤 New contact added: ${name} (${phone})`);
  res.json({ success: true, contact: c });
});

app.delete("/contacts/:id", (req, res) => {
  contacts = contacts.filter((c) => c.id !== req.params.id);
  res.json({ success: true });
});

// ─── JOURNEY SHARE API ───────────────────────────────────────────────────────
app.post("/journey/start", (req, res) => {
  const { source, destination, userId = "user_001" } = req.body;
  const journey = {
    id: uuidv4(), userId, source, destination,
    startTime: new Date().toISOString(), status: "active",
    shareCode: Math.random().toString(36).substr(2, 6).toUpperCase(),
    locations: [], eta: "18 min",
    sharedWith: contacts.filter((c) => c.trusted).map((c) => c.name),
  };
  journeys.unshift(journey);
  console.log(`🗺️  Journey started: ${source} → ${destination} | Code: ${journey.shareCode}`);
  res.json({ success: true, journey, message: `Journey shared with ${journey.sharedWith.join(", ")}` });
});

app.post("/journey/:id/update", (req, res) => {
  const j = journeys.find((j) => j.id === req.params.id);
  if (!j) return res.status(404).json({ success: false });
  j.locations.push({ lat: req.body.lat, lng: req.body.lng, timestamp: new Date().toISOString() });
  res.json({ success: true, journey: j });
});

app.post("/journey/:id/end", (req, res) => {
  const j = journeys.find((j) => j.id === req.params.id);
  if (j) { j.status = "completed"; j.endTime = new Date().toISOString(); }
  console.log(`✅ Journey ${req.params.id} completed safely`);
  res.json({ success: true, journey: j });
});

app.get("/journey/active", (req, res) => res.json({ success: true, journeys: journeys.filter((j) => j.status === "active") }));

// ─── FAKE CALL API ────────────────────────────────────────────────────────────
app.post("/fake-call", (req, res) => {
  const { callerName = "Mom", delay = 5 } = req.body;
  console.log(`📞 Fake call scheduled from "${callerName}" in ${delay} seconds`);
  res.json({
    success: true,
    message: `Fake call from "${callerName}" will trigger in ${delay} seconds`,
    callerName, delay, simulated: true,
  });
});

// ─── LIVE LOCATION API ───────────────────────────────────────────────────────
app.get("/location", (req, res) => {
  const t = Date.now() / 8000;
  const loc = {
    lat: 28.6139 + Math.sin(t) * 0.004,
    lng: 77.2090 + Math.cos(t) * 0.004,
    accuracy: 8 + Math.random() * 5,
    speed: Math.round(Math.random() * 30),
    heading: Math.round((t * 57.3) % 360),
    timestamp: new Date().toISOString(),
  };
  locationHistory.push(loc);
  if (locationHistory.length > 30) locationHistory.shift();
  res.json({ success: true, location: loc, history: locationHistory.slice(-10) });
});

// ─── DANGER ALERTS API ────────────────────────────────────────────────────────
app.get("/danger-alerts", (req, res) => {
  res.json({ success: true, alerts: dangerAlerts.slice(0, 10), total: dangerAlerts.length });
});

// ─── AI LOG API ──────────────────────────────────────────────────────────────
app.get("/ai-log", (req, res) => res.json({ success: true, predictions: aiPredictionLog }));

app.post("/ai-predict", async (req, res) => {
  const { time, lighting, crowd } = req.body;
  const result = await getAIRisk(time, lighting, crowd);
  const entry = { id: uuidv4(), time, lighting, crowd, result: result.risk, score: result.riskScore, timestamp: new Date().toISOString(), source: "manual" };
  aiPredictionLog.unshift(entry);
  res.json({ success: true, prediction: result, logEntry: entry });
});

// ─── STATS / DASHBOARD ────────────────────────────────────────────────────────
app.get("/stats", (req, res) => {
  const stats = crimeData.stats;
  res.json({
    success: true,
    stats: {
      ...stats,
      liveSOSAlerts: sosAlerts.length,
      communityReports: reports.length + crimeData.incidents.length,
      activeJourneys: journeys.filter((j) => j.status === "active").length,
      trustedContacts: contacts.length,
      aiPredictions: aiPredictionLog.length,
      dangerZonesActive: dangerAlerts.filter((a) => a.severity === "High").length,
    },
    incidentsByType: crimeData.incidents.reduce((acc, i) => { acc[i.type] = (acc[i.type] || 0) + 1; return acc; }, {}),
    incidentsBySeverity: crimeData.incidents.reduce((acc, i) => { acc[i.severity] = (acc[i.severity] || 0) + 1; return acc; }, {}),
    topDangerZones: crimeData.zones.sort((a, b) => b.crimeRate - a.crimeRate).slice(0, 5).map((z) => ({ name: z.name, crimeRate: z.crimeRate })),
    safestZones: crimeData.zones.sort((a, b) => a.crimeRate - b.crimeRate).slice(0, 5).map((z) => ({ name: z.name, crimeRate: z.crimeRate })),
  });
});

// ─── ZONES / CITIES ──────────────────────────────────────────────────────────
app.get("/zones", (req, res) => res.json({ success: true, zones: crimeData.zones }));
app.get("/cities", (req, res) => res.json({ success: true, cities: crimeData.cities }));
app.get("/incidents", (req, res) => {
  const { zone, severity, type } = req.query;
  let list = crimeData.incidents;
  if (zone) list = list.filter((i) => i.zone === zone);
  if (severity) list = list.filter((i) => i.severity === severity);
  if (type) list = list.filter((i) => i.type === type);
  res.json({ success: true, incidents: list, total: list.length });
});

// ─── HEALTH ───────────────────────────────────────────────────────────────────
app.get("/health", (req, res) => res.json({ status: "Backend running ✅", port: PORT, timestamp: new Date().toISOString(), endpoints: 20 }));

app.listen(PORT, () => {
  console.log(`\n✅  SafeWay Backend  →  http://localhost:${PORT}`);
  console.log("📍  APIs: /route /safety-score /sos /report /contacts /journey/start /fake-call /danger-alerts /stats /ai-log\n");
});
