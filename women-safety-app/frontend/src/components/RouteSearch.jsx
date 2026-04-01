import React, { useState, useRef, useEffect } from "react";

// ── Full city + area data ──────────────────────────────────────────────────
const CITY_DATA = {
  delhi: {
    name: "New Delhi",
    areas: [
      { id: "downtown",       label: "Downtown / Connaught Place",  crimeRate: 35, icon: "🏙" },
      { id: "old_market",     label: "Old Market / Chandni Chowk",  crimeRate: 72, icon: "🏪" },
      { id: "university",     label: "University Area / North Campus", crimeRate: 20, icon: "🎓" },
      { id: "industrial",     label: "Industrial Zone / Okhla",     crimeRate: 85, icon: "🏭" },
      { id: "park_area",      label: "Park Area / Lodhi Garden",    crimeRate: 45, icon: "🌳" },
      { id: "mall_road",      label: "Mall Road / Karol Bagh",      crimeRate: 15, icon: "🛍" },
      { id: "backstreet",     label: "Backstreet Lane / Paharganj",  crimeRate: 90, icon: "⚠" },
      { id: "metro_stn",      label: "Metro Station / Rajiv Chowk", crimeRate: 25, icon: "🚇" },
      { id: "saket",          label: "Saket / Select City Walk",    crimeRate: 18, icon: "🛒" },
      { id: "lajpat_nagar",   label: "Lajpat Nagar Market",        crimeRate: 38, icon: "🏬" },
      { id: "dwarka",         label: "Dwarka / Sector 10",          crimeRate: 30, icon: "🏘" },
      { id: "rohini",         label: "Rohini / Sector 7",           crimeRate: 55, icon: "🏠" },
    ],
  },
  mumbai: {
    name: "Mumbai",
    areas: [
      { id: "andheri_west",   label: "Andheri West",               crimeRate: 40, icon: "🌆" },
      { id: "dharavi",        label: "Dharavi",                    crimeRate: 78, icon: "⚠" },
      { id: "bandra",         label: "Bandra / Linking Road",       crimeRate: 22, icon: "🎭" },
      { id: "cst",            label: "CST / Fort",                  crimeRate: 28, icon: "🚂" },
      { id: "dadar",          label: "Dadar Market",               crimeRate: 50, icon: "🏪" },
      { id: "juhu_beach",     label: "Juhu Beach Area",             crimeRate: 33, icon: "🏖" },
      { id: "kurla",          label: "Kurla Station",               crimeRate: 68, icon: "🚉" },
      { id: "powai",          label: "Powai / Hiranandani",         crimeRate: 15, icon: "🏙" },
      { id: "lower_parel",    label: "Lower Parel / BKC",          crimeRate: 12, icon: "🏢" },
      { id: "worli",          label: "Worli Sea Face",              crimeRate: 20, icon: "🌊" },
    ],
  },
  bangalore: {
    name: "Bangalore",
    areas: [
      { id: "mg_road",        label: "MG Road / Brigade Road",      crimeRate: 18, icon: "🛍" },
      { id: "electronic_city",label: "Electronic City / IT Park",   crimeRate: 30, icon: "💻" },
      { id: "koramangala",    label: "Koramangala",                 crimeRate: 25, icon: "🏘" },
      { id: "whitefield",     label: "Whitefield / ITPL",           crimeRate: 22, icon: "🏢" },
      { id: "majestic",       label: "Majestic Bus Stand",          crimeRate: 65, icon: "🚌" },
      { id: "jayanagar",      label: "Jayanagar Market",            crimeRate: 35, icon: "🏬" },
      { id: "hsr_layout",     label: "HSR Layout",                  crimeRate: 20, icon: "🌿" },
      { id: "btm_layout",     label: "BTM Layout",                  crimeRate: 42, icon: "🏙" },
      { id: "indiranagar",    label: "Indiranagar / 100ft Road",    crimeRate: 28, icon: "🍽" },
    ],
  },
  hyderabad: {
    name: "Hyderabad",
    areas: [
      { id: "charminar",      label: "Charminar Area",              crimeRate: 65, icon: "🕌" },
      { id: "jubilee_hills",  label: "Jubilee Hills",               crimeRate: 20, icon: "🌟" },
      { id: "hitech_city",    label: "Hi-Tech City / Cyberabad",    crimeRate: 15, icon: "💻" },
      { id: "banjara_hills",  label: "Banjara Hills",               crimeRate: 18, icon: "🏡" },
      { id: "secunderabad",   label: "Secunderabad Station",        crimeRate: 48, icon: "🚂" },
      { id: "old_city",       label: "Old City / Laad Bazaar",      crimeRate: 70, icon: "⚠" },
      { id: "madhapur",       label: "Madhapur IT Cluster",         crimeRate: 12, icon: "🏢" },
    ],
  },
  chennai: {
    name: "Chennai",
    areas: [
      { id: "t_nagar",        label: "T. Nagar Shopping District",  crimeRate: 38, icon: "🛍" },
      { id: "marina_beach",   label: "Marina Beach Road",           crimeRate: 45, icon: "🏖" },
      { id: "anna_nagar",     label: "Anna Nagar",                  crimeRate: 22, icon: "🏘" },
      { id: "central_rly",    label: "Chennai Central Station",     crimeRate: 55, icon: "🚂" },
      { id: "velachery",      label: "Velachery IT Corridor",       crimeRate: 20, icon: "💻" },
      { id: "george_town",    label: "George Town / Broadway",      crimeRate: 62, icon: "⚠" },
      { id: "adyar",          label: "Adyar / RA Puram",            crimeRate: 18, icon: "🌳" },
    ],
  },
  kolkata: {
    name: "Kolkata",
    areas: [
      { id: "park_street",    label: "Park Street",                 crimeRate: 28, icon: "🎭" },
      { id: "howrah",         label: "Howrah Station",              crimeRate: 60, icon: "🚂" },
      { id: "salt_lake",      label: "Salt Lake / Sector V",        crimeRate: 15, icon: "💻" },
      { id: "burrabazar",     label: "Burrabazar Market",           crimeRate: 72, icon: "⚠" },
      { id: "new_town",       label: "New Town / Rajarhat",         crimeRate: 18, icon: "🏙" },
      { id: "kalighat",       label: "Kalighat Area",               crimeRate: 50, icon: "🛕" },
    ],
  },
  pune: {
    name: "Pune",
    areas: [
      { id: "shivaji_nagar",  label: "Shivaji Nagar",               crimeRate: 48, icon: "🏬" },
      { id: "koregaon_park",  label: "Koregaon Park",               crimeRate: 20, icon: "🌳" },
      { id: "hinjewadi",      label: "Hinjewadi IT Park",           crimeRate: 12, icon: "💻" },
      { id: "fc_road",        label: "FC Road / Deccan",            crimeRate: 32, icon: "🎓" },
      { id: "pimpri",         label: "Pimpri Chinchwad",            crimeRate: 55, icon: "🏭" },
      { id: "kothrud",        label: "Kothrud Residential",         crimeRate: 22, icon: "🏘" },
    ],
  },
  jaipur: {
    name: "Jaipur",
    areas: [
      { id: "pink_city",      label: "Pink City / Walled City",     crimeRate: 58, icon: "🏰" },
      { id: "mansarovar",     label: "Mansarovar Colony",           crimeRate: 25, icon: "🏘" },
      { id: "vaishali_nagar", label: "Vaishali Nagar",              crimeRate: 20, icon: "🌿" },
      { id: "sindhi_camp",    label: "Sindhi Camp / Station",       crimeRate: 62, icon: "🚂" },
      { id: "malviya_nagar",  label: "Malviya Nagar",               crimeRate: 30, icon: "🏬" },
      { id: "c_scheme",       label: "C-Scheme / MI Road",          crimeRate: 28, icon: "🏙" },
    ],
  },
  lucknow: {
    name: "Lucknow",
    areas: [
      { id: "hazratganj",     label: "Hazratganj Market",           crimeRate: 35, icon: "🛍" },
      { id: "aminabad",       label: "Aminabad Bazar",              crimeRate: 65, icon: "⚠" },
      { id: "gomti_nagar",    label: "Gomti Nagar",                 crimeRate: 18, icon: "🏙" },
      { id: "charbagh",       label: "Charbagh Station",            crimeRate: 58, icon: "🚂" },
      { id: "aliganj",        label: "Aliganj Sector",              crimeRate: 28, icon: "🏘" },
    ],
  },
  agra: {
    name: "Agra",
    areas: [
      { id: "taj_ganj",       label: "Taj Ganj / Taj Mahal Area",   crimeRate: 42, icon: "🕌" },
      { id: "fatehabad_road", label: "Fatehabad Road Hotels",       crimeRate: 30, icon: "🏨" },
      { id: "agra_cantt",     label: "Agra Cantonment Station",     crimeRate: 35, icon: "🚂" },
      { id: "sikandra",       label: "Sikandra / GT Road",          crimeRate: 55, icon: "🛣" },
      { id: "sadar_bazar",    label: "Sadar Bazar",                 crimeRate: 50, icon: "🏪" },
      { id: "idgah",          label: "Idgah / Bijli Ghar",          crimeRate: 68, icon: "⚠" },
    ],
  },
};

const CITIES = Object.entries(CITY_DATA).map(([id, d]) => ({ id, name: d.name }));

function safetyColor(rate) {
  if (rate < 30) return "#22c55e";
  if (rate < 55) return "#f59e0b";
  return "#ef4444";
}
function safetyLabel(rate) {
  if (rate < 30) return "Safe";
  if (rate < 55) return "Moderate";
  return "High Risk";
}

// ── Autocomplete dropdown ─────────────────────────────────────────────────
function AreaDropdown({ label, icon, value, onChange, areas, disabled }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef(null);

  const filtered = areas.filter(a =>
    a.label.toLowerCase().includes(query.toLowerCase())
  );

  const selected = areas.find(a => a.id === value);

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleSelect = (area) => {
    onChange(area.id, area.label);
    setOpen(false);
    setQuery("");
  };

  return (
    <div ref={ref} style={{ position: "relative", flex: 1 }}>
      <div
        onClick={() => !disabled && setOpen(o => !o)}
        style={{
          display: "flex", alignItems: "center", gap: 8,
          background: "rgba(255,255,255,0.04)",
          border: `1px solid ${open ? "var(--accent)" : "rgba(255,255,255,0.1)"}`,
          borderRadius: 10, padding: "10px 14px", cursor: disabled ? "not-allowed" : "pointer",
          transition: "border-color .2s", opacity: disabled ? 0.5 : 1,
        }}
      >
        <span style={{ fontSize: 16 }}>{icon}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 10, color: "var(--text3)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 2 }}>{label}</div>
          <div style={{ fontSize: 13, color: selected ? "var(--text1)" : "var(--text3)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {selected ? (
              <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span>{selected.icon}</span>
                <span>{selected.label}</span>
                <span style={{ marginLeft: "auto", fontSize: 10, color: safetyColor(selected.crimeRate), background: `${safetyColor(selected.crimeRate)}18`, borderRadius: 8, padding: "1px 6px" }}>
                  {safetyLabel(selected.crimeRate)}
                </span>
              </span>
            ) : "Select area..."}
          </div>
        </div>
        <span style={{ color: "var(--text3)", fontSize: 12, transition: "transform .2s", transform: open ? "rotate(180deg)" : "none" }}>▾</span>
      </div>

      {open && (
        <div style={{
          position: "absolute", zIndex: 9999, top: "calc(100% + 6px)", left: 0, right: 0,
          background: "var(--surface2)", border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: 12, boxShadow: "0 16px 40px rgba(0,0,0,.5)", overflow: "hidden",
        }}>
          <div style={{ padding: "8px 10px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <input
              autoFocus
              placeholder="Search area..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              style={{
                width: "100%", background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8,
                padding: "7px 12px", color: "var(--text1)", fontSize: 13, outline: "none",
              }}
            />
          </div>
          <div style={{ maxHeight: 230, overflowY: "auto" }}>
            {filtered.length === 0 ? (
              <div style={{ padding: "14px", textAlign: "center", color: "var(--text3)", fontSize: 13 }}>No areas found</div>
            ) : filtered.map(a => (
              <div
                key={a.id}
                onClick={() => handleSelect(a)}
                style={{
                  display: "flex", alignItems: "center", gap: 10,
                  padding: "9px 14px", cursor: "pointer",
                  background: a.id === value ? "rgba(139,92,246,0.12)" : "transparent",
                  transition: "background .15s",
                }}
                onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.05)"}
                onMouseLeave={e => e.currentTarget.style.background = a.id === value ? "rgba(139,92,246,0.12)" : "transparent"}
              >
                <span style={{ fontSize: 16, width: 22, textAlign: "center" }}>{a.icon}</span>
                <span style={{ flex: 1, fontSize: 13, color: "var(--text1)" }}>{a.label}</span>
                <span style={{
                  fontSize: 10, color: safetyColor(a.crimeRate),
                  background: `${safetyColor(a.crimeRate)}18`,
                  borderRadius: 8, padding: "2px 7px", flexShrink: 0,
                }}>
                  {safetyLabel(a.crimeRate)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Time of day picker ────────────────────────────────────────────────────
const TIME_SLOTS = [
  { id: "morning",   label: "Morning",   sub: "6 AM – 12 PM",  icon: "🌅" },
  { id: "afternoon", label: "Afternoon", sub: "12 PM – 6 PM",  icon: "☀" },
  { id: "evening",   label: "Evening",   sub: "6 PM – 10 PM",  icon: "🌆" },
  { id: "night",     label: "Night",     sub: "10 PM – 6 AM",  icon: "🌙" },
];

// ── Route type buttons ────────────────────────────────────────────────────
const ROUTE_PREFS = [
  { id: "all",      label: "All Options",  icon: "◈" },
  { id: "safest",   label: "Safest",       icon: "✓" },
  { id: "fastest",  label: "Fastest",      icon: "⚡" },
  { id: "balanced", label: "Balanced",     icon: "⚖" },
];

// ── Main component ────────────────────────────────────────────────────────
export default function RouteSearch({ onSearch, loading }) {
  const [city, setCity] = useState("delhi");
  const [fromId, setFromId] = useState("");
  const [fromLabel, setFromLabel] = useState("");
  const [toId, setToId] = useState("");
  const [toLabel, setToLabel] = useState("");
  const [timeOfDay, setTimeOfDay] = useState("evening");
  const [routePref, setRoutePref] = useState("all");

  const areas = CITY_DATA[city]?.areas || [];

  const handleSearch = () => {
    if (!fromId || !toId) return;
    if (fromId === toId) return;
    const fromArea = areas.find(a => a.id === fromId);
    const toArea = areas.find(a => a.id === toId);
    onSearch({
      source: fromLabel,
      destination: toLabel,
      city,
      cityName: CITY_DATA[city].name,
      fromArea,
      toArea,
      timeOfDay,
      routePref,
    });
  };

  const canSearch = fromId && toId && fromId !== toId;

  return (
    <div style={{
      background: "var(--surface)",
      borderBottom: "1px solid rgba(255,255,255,0.06)",
      padding: "18px 20px",
    }}>
      {/* City selector */}
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: 11, color: "var(--text3)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>
          🏙 Select City
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {CITIES.map(c => (
            <button
              key={c.id}
              onClick={() => { setCity(c.id); setFromId(""); setToId(""); setFromLabel(""); setToLabel(""); }}
              style={{
                background: city === c.id ? "rgba(139,92,246,0.2)" : "rgba(255,255,255,0.04)",
                border: `1px solid ${city === c.id ? "var(--accent)" : "rgba(255,255,255,0.08)"}`,
                borderRadius: 20, padding: "5px 14px", cursor: "pointer",
                color: city === c.id ? "var(--accent)" : "var(--text2)",
                fontSize: 12, fontWeight: city === c.id ? 700 : 400,
                transition: "all .2s",
              }}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* From / To area pickers */}
      <div style={{ display: "flex", gap: 10, alignItems: "stretch", marginBottom: 14, flexWrap: "wrap" }}>
        <AreaDropdown
          label="FROM"
          icon="◉"
          value={fromId}
          onChange={(id, label) => { setFromId(id); setFromLabel(label); }}
          areas={areas}
        />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 4px" }}>
          <div style={{ width: 1, height: 14, background: "rgba(255,255,255,0.1)" }} />
          <div style={{ padding: "6px 10px", background: "rgba(139,92,246,0.15)", border: "1px solid rgba(139,92,246,0.3)", borderRadius: 20, color: "var(--accent)", fontSize: 14, fontWeight: 700 }}>→</div>
          <div style={{ width: 1, height: 14, background: "rgba(255,255,255,0.1)" }} />
        </div>
        <AreaDropdown
          label="TO"
          icon="◎"
          value={toId}
          onChange={(id, label) => { setToId(id); setToLabel(label); }}
          areas={areas}
        />
      </div>

      {/* Time of day */}
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: 11, color: "var(--text3)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>
          🕐 Time of Travel
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {TIME_SLOTS.map(t => (
            <button
              key={t.id}
              onClick={() => setTimeOfDay(t.id)}
              style={{
                flex: 1, background: timeOfDay === t.id ? "rgba(139,92,246,0.2)" : "rgba(255,255,255,0.04)",
                border: `1px solid ${timeOfDay === t.id ? "var(--accent)" : "rgba(255,255,255,0.08)"}`,
                borderRadius: 10, padding: "8px 6px", cursor: "pointer",
                color: timeOfDay === t.id ? "var(--text1)" : "var(--text3)",
                fontSize: 11, textAlign: "center", transition: "all .2s",
              }}
            >
              <div style={{ fontSize: 18, marginBottom: 3 }}>{t.icon}</div>
              <div style={{ fontWeight: 600 }}>{t.label}</div>
              <div style={{ fontSize: 9, marginTop: 1, opacity: 0.7 }}>{t.sub}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Route preference */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 11, color: "var(--text3)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>
          ↗ Route Preference
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {ROUTE_PREFS.map(r => (
            <button
              key={r.id}
              onClick={() => setRoutePref(r.id)}
              style={{
                flex: 1, background: routePref === r.id ? "rgba(139,92,246,0.2)" : "rgba(255,255,255,0.04)",
                border: `1px solid ${routePref === r.id ? "var(--accent)" : "rgba(255,255,255,0.08)"}`,
                borderRadius: 8, padding: "8px 4px", cursor: "pointer",
                color: routePref === r.id ? "var(--accent)" : "var(--text3)",
                fontSize: 12, fontWeight: routePref === r.id ? 700 : 400,
                transition: "all .2s",
              }}
            >
              {r.icon} {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Validation hint */}
      {fromId && toId && fromId === toId && (
        <div style={{ fontSize: 12, color: "#f59e0b", marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
          ⚠ Source and destination cannot be the same area
        </div>
      )}

      {/* Search button */}
      <button
        onClick={handleSearch}
        disabled={!canSearch || loading}
        style={{
          width: "100%", padding: "13px", borderRadius: 12,
          background: canSearch
            ? "linear-gradient(135deg, var(--accent), #6d28d9)"
            : "rgba(255,255,255,0.06)",
          border: "none", cursor: canSearch ? "pointer" : "not-allowed",
          color: canSearch ? "#fff" : "var(--text3)",
          fontSize: 15, fontWeight: 700, letterSpacing: 0.5,
          transition: "all .2s",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
          boxShadow: canSearch ? "0 4px 20px rgba(139,92,246,0.3)" : "none",
        }}
      >
        {loading ? (
          <><span style={{ display: "inline-block", width: 16, height: 16, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} /> Calculating Routes...</>
        ) : (
          <><span>↗</span> Get Safe Routes {canSearch ? `· ${CITY_DATA[city].name}` : ""}</>
        )}
      </button>

      {/* Quick swap */}
      {fromId && toId && (
        <button
          onClick={() => {
            const tmpId = fromId, tmpLabel = fromLabel;
            setFromId(toId); setFromLabel(toLabel);
            setToId(tmpId); setToLabel(tmpLabel);
          }}
          style={{
            width: "100%", marginTop: 8, padding: "8px",
            background: "transparent", border: "1px dashed rgba(255,255,255,0.12)",
            borderRadius: 8, cursor: "pointer", color: "var(--text3)",
            fontSize: 12, transition: "all .2s",
          }}
        >
          ⇄ Swap Source & Destination
        </button>
      )}
    </div>
  );
}

export { CITY_DATA };
