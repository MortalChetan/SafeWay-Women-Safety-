import React, { useState, useEffect } from "react";
import { api } from "../api.js";

const EMERGENCY = [
  { name:"Police",number:"100",icon:"🚔" },
  { name:"Women Helpline",number:"1091",icon:"👩" },
  { name:"Ambulance",number:"108",icon:"🚑" },
  { name:"National Emergency",number:"112",icon:"🆘" },
];

export default function ContactsManager({ addAlert }) {
  const [contacts, setContacts] = useState([]);
  const [form, setForm] = useState({ name:"",phone:"",relation:"" });
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(()=>{
    api.getContacts()
      .then(r=>setContacts(r.contacts||[]))
      .catch(()=>setContacts([
        {id:"c1",name:"Mom",phone:"+91-98765-43210",relation:"Mother",trusted:true},
        {id:"c2",name:"Sister Priya",phone:"+91-87654-32109",relation:"Sister",trusted:true},
        {id:"c3",name:"Best Friend Riya",phone:"+91-76543-21098",relation:"Friend",trusted:true},
      ]))
      .finally(()=>setLoading(false));
  },[]);

  const addContact = async () => {
    if(!form.name||!form.phone){addAlert("Name and phone required","warning");return;}
    setAdding(true);
    try {
      const r = await api.addContact(form);
      setContacts(p=>[...p,r.contact]);
      addAlert(`${form.name} added to trusted contacts!`,"success");
    } catch {
      setContacts(p=>[...p,{id:Date.now().toString(),...form,trusted:true,addedAt:new Date().toISOString()}]);
      addAlert(`${form.name} added (demo)`,"success");
    }
    setForm({name:"",phone:"",relation:""});
    setShowForm(false);
    setAdding(false);
  };

  const del = async (id,name) => {
    try { await api.deleteContact(id); } catch {}
    setContacts(p=>p.filter(c=>c.id!==id));
    addAlert(`${name} removed`,"info");
  };

  const initials = (n) => n.split(" ").map(x=>x[0]).join("").slice(0,2).toUpperCase();

  return (
    <div className="two-col">
      {/* Trusted Contacts */}
      <div className="card">
        <div className="card-header">
          <div className="card-title"><span className="card-title-icon">👥</span>Trusted Contacts</div>
          <button className="btn-primary" onClick={()=>setShowForm(!showForm)} style={{padding:"7px 14px",fontSize:12}}>
            {showForm?"✕ Cancel":"+ Add"}
          </button>
        </div>

        {showForm && (
          <div style={{background:"var(--bg3)",borderRadius:10,padding:16,marginBottom:16}}>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Name</label>
                <input className="form-input" placeholder="e.g. Mom" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>
              </div>
              <div className="form-group"><label className="form-label">Relation</label>
                <input className="form-input" placeholder="e.g. Mother" value={form.relation} onChange={e=>setForm({...form,relation:e.target.value})}/>
              </div>
            </div>
            <div className="form-group"><label className="form-label">Phone Number</label>
              <input className="form-input" placeholder="+91-XXXXX-XXXXX" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/>
            </div>
            <button className="btn-primary" onClick={addContact} disabled={adding} style={{width:"100%"}}>
              {adding?<><span className="spinner"/>Adding...</>:"👥 Add Contact"}
            </button>
          </div>
        )}

        {loading?<div style={{textAlign:"center",padding:20}}><span className="spinner"/></div>:(
          <div className="contact-list">
            {contacts.map(c=>(
              <div key={c.id} className="contact-item">
                <div className="contact-avatar">{initials(c.name)}</div>
                <div className="contact-info">
                  <div className="contact-name">{c.name}</div>
                  <div className="contact-phone">{c.phone} · {c.relation}</div>
                </div>
                <div className="contact-actions">
                  <span className="badge badge-green">✓ Trusted</span>
                  <button className="btn-ghost" onClick={()=>del(c.id,c.name)} style={{fontSize:12,padding:"4px 8px"}}>✕</button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="divider"/>
        <div style={{fontSize:12,color:"var(--text3)"}}>
          ✓ These contacts are auto-notified when SOS is triggered
        </div>
      </div>

      {/* Emergency Numbers */}
      <div className="card">
        <div className="card-header">
          <div className="card-title"><span className="card-title-icon">🆘</span>Emergency Numbers</div>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {EMERGENCY.map(e=>(
            <div key={e.number} style={{background:"var(--bg3)",border:"1px solid var(--border)",borderRadius:10,padding:"14px 16px",display:"flex",alignItems:"center",gap:12}}>
              <div style={{fontSize:24}}>{e.icon}</div>
              <div style={{flex:1}}>
                <div style={{fontSize:14,fontWeight:600,color:"var(--text)"}}>{e.name}</div>
                <div style={{fontFamily:"'Syne',sans-serif",fontSize:22,fontWeight:800,color:"var(--accent2)"}}>{e.number}</div>
              </div>
              <button className="btn-danger" onClick={()=>addAlert(`Calling ${e.name}: ${e.number} [SIMULATED]`,"error")}
                style={{padding:"8px 16px",fontSize:12}}>
                📞 Call
              </button>
            </div>
          ))}
        </div>

        <div className="divider"/>
        <div style={{background:"rgba(239,68,68,.08)",border:"1px solid rgba(239,68,68,.2)",borderRadius:10,padding:14,fontSize:12,color:"var(--red2)"}}>
          <div style={{fontWeight:700,marginBottom:4}}>⚠ In case of emergency:</div>
          <div>Press SOS button to instantly notify all trusted contacts with your live location</div>
        </div>
      </div>
    </div>
  );
}
