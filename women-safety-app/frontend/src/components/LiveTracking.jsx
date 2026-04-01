import React, { useState, useEffect, useRef } from "react";
import { api } from "../api.js";

export default function LiveTracking({ addAlert, expanded }) {
  const [location, setLocation] = useState(null);
  const [history, setHistory] = useState([]);
  const [tracking, setTracking] = useState(false);
  const ref = useRef(null);

  const fetchLoc = async () => {
    try {
      const r = await api.getLocation();
      setLocation(r.location);
      setHistory(r.history||[]);
    } catch {
      const t = Date.now()/8000;
      const loc = { lat:28.6139+Math.sin(t)*0.004, lng:77.209+Math.cos(t)*0.004, accuracy:10+Math.random()*5, speed:Math.round(Math.random()*28), heading:Math.round((t*57.3)%360), timestamp:new Date().toISOString() };
      setLocation(loc);
      setHistory(p=>[...p.slice(-9),loc]);
    }
  };

  const start = () => { setTracking(true); fetchLoc(); ref.current=setInterval(fetchLoc,3000); addAlert("Live tracking started","success"); };
  const stop  = () => { setTracking(false); clearInterval(ref.current); addAlert("Tracking stopped","info"); };
  useEffect(()=>()=>clearInterval(ref.current),[]);

  const hd = (deg) => ["N","NE","E","SE","S","SW","W","NW"][Math.round(deg/45)%8];

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <div className="card-title">
            <span className="card-title-icon">📍</span>Live Tracking
            {tracking&&<span style={{fontSize:10,color:"var(--green)",marginLeft:6}}>● LIVE</span>}
          </div>
          <div className="card-subtitle">Simulated GPS — updates every 3s</div>
        </div>
        {!tracking
          ?<button className="btn-primary" onClick={start} style={{padding:"8px 14px",fontSize:12}}>▶ Start</button>
          :<button className="btn-secondary" onClick={stop}>■ Stop</button>}
      </div>

      {!location?<div className="empty-state"><div className="empty-icon">📍</div><div className="empty-text">Click Start to begin tracking</div></div>:(
        <>
          <div className="tracking-info">
            {[
              {label:"Latitude",value:`${location.lat?.toFixed(5)}°`,sub:"N"},
              {label:"Longitude",value:`${location.lng?.toFixed(5)}°`,sub:"E"},
              {label:"Speed",value:`${location.speed} km/h`,sub:location.speed<5?"Stationary":location.speed<20?"Walking":"Moving"},
              {label:"Heading",value:hd(location.heading||0),sub:`${location.heading||0}°`},
            ].map(i=>(
              <div key={i.label} className="tracking-item">
                <div className="tracking-item-label">{i.label}</div>
                <div className="tracking-item-value">{i.value}</div>
                <div className="tracking-item-sub">{i.sub}</div>
              </div>
            ))}
          </div>

          {expanded && history.length>2 && (
            <>
              <div className="divider"/>
              <div className="card-title" style={{fontSize:13,marginBottom:10}}><span className="card-title-icon">◎</span>Path Trace</div>
              <div style={{background:"var(--bg3)",borderRadius:10,overflow:"hidden",height:150}}>
                <svg width="100%" height="150" viewBox="0 0 500 150">
                  <defs><filter id="g3"><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
                  {(()=>{
                    const lats=history.map(h=>h.lat), lngs=history.map(h=>h.lng);
                    const [mnLat,mxLat,mnLng,mxLng]=[Math.min(...lats),Math.max(...lats),Math.min(...lngs),Math.max(...lngs)];
                    const p=24;
                    const tx=(lng)=>mxLng===mnLng?250:p+((lng-mnLng)/(mxLng-mnLng))*(500-p*2);
                    const ty=(lat)=>mxLat===mnLat?75:p+((mxLat-lat)/(mxLat-mnLat))*(150-p*2);
                    const pts=history.map(h=>`${tx(h.lng)},${ty(h.lat)}`).join(" ");
                    return (<>
                      <polyline points={pts} fill="none" stroke="var(--accent)" strokeWidth="2" opacity=".7"/>
                      {history.map((h,i)=><circle key={i} cx={tx(h.lng)} cy={ty(h.lat)}
                        r={i===history.length-1?6:3}
                        fill={i===history.length-1?"#22c55e":"var(--accent)"}
                        filter={i===history.length-1?"url(#g3)":undefined}
                        opacity={.4+.6*(i/history.length)}/>)}
                    </>);
                  })()}
                </svg>
              </div>
            </>
          )}

          <div className="divider"/>
          <div style={{fontSize:11,color:"var(--text3)",display:"flex",justifyContent:"space-between"}}>
            <span>Accuracy ±{Math.round(location.accuracy)}m</span>
            <span>Updated {new Date(location.timestamp).toLocaleTimeString()}</span>
          </div>
        </>
      )}
    </div>
  );
}
