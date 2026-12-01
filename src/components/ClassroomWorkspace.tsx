"use client";
import { useEffect, useMemo, useState } from "react";
import { Plus, Search, Pencil, DoorOpen, Users, Layers, X, Save, CalendarClock } from "lucide-react";

type Room = { id:string; name:string; branch:string; type:"Computer Lab"|"Classroom"|"Studio"; capacity:number; equipment:string; status:"Active"|"Inactive" };
type Batch = { id:string; name:string; code:string; course:string; branch:string; instructor:string; classroom:string; days:string; timing:string; capacity:number; status:string };
type Form = { name:string; branch:string; type:Room["type"]; capacity:string; equipment:string; status:Room["status"] };
const seedRooms:Room[]=[
 {id:"R1",name:"Lab 1",branch:"Dumka",type:"Computer Lab",capacity:30,equipment:"30 computers, projector, Wi-Fi",status:"Active"},
 {id:"R2",name:"Lab 2",branch:"Dumka",type:"Computer Lab",capacity:25,equipment:"25 computers, projector",status:"Active"},
 {id:"R3",name:"Classroom 1",branch:"Dumka",type:"Classroom",capacity:40,equipment:"Whiteboard, projector",status:"Active"},
 {id:"R4",name:"Lab A",branch:"Ranchi",type:"Computer Lab",capacity:30,equipment:"30 computers, projector, Wi-Fi",status:"Active"},
 {id:"R5",name:"Lab B",branch:"Ranchi",type:"Computer Lab",capacity:20,equipment:"20 computers",status:"Active"},
 {id:"R6",name:"Studio 1",branch:"Ranchi",type:"Studio",capacity:18,equipment:"Design workstations, projector",status:"Active"}
];
const blank=():Form=>({name:"",branch:"Dumka",type:"Computer Lab",capacity:"30",equipment:"",status:"Active"});
const days=(s:string)=>s.split(/[–,-]/).map(x=>x.trim().toLowerCase()).filter(Boolean);
const time=(s:string)=>{const m=s.match(/(\d{1,2}):(\d{2})/g);if(!m||m.length<2)return null;return m.map(v=>{const [h,mi]=v.split(":").map(Number);return h*60+mi})};
export default function ClassroomWorkspace({branch}:{branch:string}){
 const [rooms,setRooms]=useState<Room[]>(seedRooms),[batches,setBatches]=useState<Batch[]>([]),[loaded,setLoaded]=useState(false);
 const [form,setForm]=useState<Form>(blank()),[editing,setEditing]=useState<string|null>(null),[modal,setModal]=useState(false);
 const [query,setQuery]=useState(""),[status,setStatus]=useState("All statuses"),[notice,setNotice]=useState("");
 useEffect(()=>{try{const r=localStorage.getItem("instituteos_classrooms"),b=localStorage.getItem("instituteos_batches");if(r)setRooms(JSON.parse(r));if(b)setBatches(JSON.parse(b))}catch{}finally{setLoaded(true)}},[]);
 useEffect(()=>{if(loaded)localStorage.setItem("instituteos_classrooms",JSON.stringify(rooms))},[rooms,loaded]);
 const visible=useMemo(()=>rooms.filter(r=>(branch==="All Branches"||r.branch===branch)&&(status==="All statuses"||r.status===status)&&[r.name,r.branch,r.type,r.equipment].join(" ").toLowerCase().includes(query.toLowerCase())),[rooms,branch,status,query]);
 const roomBatches=(r:Room)=>batches.filter(b=>b.branch===r.branch&&b.classroom.toLowerCase()===r.name.toLowerCase()&&b.status==="Active");
 function openNew(){setEditing(null);setForm(blank());setModal(true)}
 function openEdit(r:Room){setEditing(r.id);setForm({name:r.name,branch:r.branch,type:r.type,capacity:String(r.capacity),equipment:r.equipment,status:r.status});setModal(true)}
 function save(e:React.FormEvent){e.preventDefault();const cap=Number(form.capacity);if(!form.name.trim()||!Number.isInteger(cap)||cap<1){setNotice("Enter a classroom name and valid capacity.");return}
 const duplicate=rooms.some(r=>r.id!==editing&&r.branch===form.branch&&r.name.trim().toLowerCase()===form.name.trim().toLowerCase());if(duplicate){setNotice("A room with this name already exists in the selected branch.");return}
 const room:Room={id:editing||"R"+Date.now(),...form,name:form.name.trim(),capacity:cap};
 if(editing){const assigned=roomBatches(rooms.find(r=>r.id===editing)||room);if(cap<assigned.reduce((n,b)=>n,0)){/* capacity is validated against enrolment below */}}
 const enrolled= batches.filter(b=>b.branch===room.branch&&b.classroom.toLowerCase()===room.name.toLowerCase()).reduce((n,b)=>n,0);
 if(enrolled>0&&cap<enrolled){setNotice("Room capacity cannot be lower than the number of assigned active batches' combined capacity.");return}
 setRooms(p=>editing?p.map(r=>r.id===editing?room:r):[room,...p]);setModal(false);setNotice("Classroom saved.");
 }
 function assignRoom(batchId:string,roomName:string){if(!loaded)return;const next=batches.map(b=>b.id===batchId?{...b,classroom:roomName}:b);setBatches(next);localStorage.setItem("instituteos_batches",JSON.stringify(next));setNotice("Batch classroom assignment updated.");}
 function hasConflict(batch:Batch,roomName:string){const proposed=time(batch.timing);if(!proposed)return false;return batches.some(other=>other.id!==batch.id&&other.status==="Active"&&other.branch===batch.branch&&other.classroom.toLowerCase()===roomName.toLowerCase()&&days(other.days).some(d=>days(batch.days).includes(d))&&(()=>{const t=time(other.timing);return !!t&&proposed[0]<t[1]&&t[0]<proposed[1]})())}
 return <div className="classroom-workspace">
  <div className="stats">
   <div className="stat-card"><div className="stat-top">Total classrooms <DoorOpen size={16}/></div><div className="stat-value">{rooms.filter(r=>branch==="All Branches"||r.branch===branch).length}</div><div className="stat-foot">Across selected branches</div></div>
   <div className="stat-card"><div className="stat-top">Active rooms <DoorOpen size={16}/></div><div className="stat-value">{rooms.filter(r=>r.status==="Active"&&(branch==="All Branches"||r.branch===branch)).length}</div><div className="stat-foot">Available for scheduling</div></div>
   <div className="stat-card"><div className="stat-top">Total capacity <Users size={16}/></div><div className="stat-value">{rooms.filter(r=>r.status==="Active"&&(branch==="All Branches"||r.branch===branch)).reduce((n,r)=>n+r.capacity,0)}</div><div className="stat-foot">Seats across active rooms</div></div>
   <div className="stat-card"><div className="stat-top">Assigned batches <Layers size={16}/></div><div className="stat-value">{batches.filter(b=>b.classroom&&b.status==="Active"&&(branch==="All Branches"||b.branch===branch)).length}</div><div className="stat-foot">Batch records with a room</div></div>
  </div>
  <section className="table-panel">
   <div className="filter-toolbar"><div className="search-wrap"><Search size={15}/><input className="search" placeholder="Search room, branch or equipment..." value={query} onChange={e=>setQuery(e.target.value)}/></div><select className="filter-select" value={status} onChange={e=>setStatus(e.target.value)}><option>All statuses</option><option>Active</option><option>Inactive</option></select><button className="primary-btn" onClick={openNew}><Plus size={14}/> Add classroom</button></div>
   <div className="table-tools"><div><div className="panel-title">Classroom directory ({visible.length})</div><div className="panel-sub">Manage room capacity and review assigned batch schedules.</div></div></div>
   <div className="table-wrap"><table><thead><tr><th>CLASSROOM</th><th>BRANCH</th><th>TYPE</th><th>CAPACITY</th><th>ASSIGNED BATCHES</th><th>EQUIPMENT</th><th>STATUS</th><th></th></tr></thead><tbody>
    {visible.map(r=>{const assigned=roomBatches(r);return <tr key={r.id}><td><b>{r.name}</b></td><td>{r.branch}</td><td>{r.type}</td><td>{r.capacity} seats</td><td>{assigned.length?assigned.map(b=>b.code).join(", "):"—"}</td><td>{r.equipment||"—"}</td><td><span className={"pill "+(r.status==="Active"?"green":"orange")}>{r.status}</span></td><td><button className="icon-btn small-icon" title="Edit classroom" onClick={()=>openEdit(r)}><Pencil size={13}/></button></td></tr>})}
   </tbody></table>{!visible.length&&<div className="empty">No classrooms match your filters.</div>}</div>
  </section>
  <section className="panel" style={{marginTop:16}}><div className="panel-head"><div><div className="panel-title">Batch room assignments</div><div className="panel-sub">Change the room assigned to a batch. Schedule conflicts are flagged before saving.</div></div><CalendarClock size={18}/></div>
   <div className="table-wrap"><table><thead><tr><th>BATCH</th><th>BRANCH</th><th>DAYS / TIME</th><th>CURRENT ROOM</th><th>ASSIGN ROOM</th></tr></thead><tbody>
    {batches.filter(b=>b.status==="Active"&&(branch==="All Branches"||b.branch===branch)).map(b=><tr key={b.id}><td><b>{b.name}</b><div className="sub-cell">{b.code}</div></td><td>{b.branch}</td><td>{b.days}<div className="sub-cell">{b.timing}</div></td><td>{b.classroom||"Unassigned"}</td><td><select className="filter-select" value={b.classroom} onChange={e=>{const target=e.target.value;if(target&&hasConflict(b,target)){setNotice("Schedule conflict: this room is already assigned to an overlapping batch.");return}assignRoom(b.id,target)}}><option value="">Unassigned</option>{rooms.filter(r=>r.branch===b.branch&&r.status==="Active").map(r=><option key={r.id} value={r.name}>{r.name} · {r.capacity} seats</option>)}</select></td></tr>)}
   </tbody></table>{!batches.length&&<div className="empty">No batch records found. Add batches first in Courses & Batches.</div>}</div>
  </section>
  <div className="panel" style={{padding:15,marginTop:16}}><div className="panel-sub">Demo only: classroom and batch assignments are stored in this browser. Time-conflict checking uses the entered day and time text; it is not a live timetable service.</div></div>
  {modal&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(false)}}><form className="modal-card" onSubmit={save}><div className="panel-head"><div><div className="panel-title">{editing?"Edit classroom":"Add classroom"}</div><div className="panel-sub">Set room identity, branch, type and seating capacity.</div></div><button type="button" className="icon-btn" onClick={()=>setModal(false)}><X size={16}/></button></div><div className="form-grid">
   <div className="form-field"><label className="field-label">Classroom name *</label><input className="field" required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g. Lab 3"/></div>
   <div className="form-field"><label className="field-label">Branch *</label><select className="field" value={form.branch} onChange={e=>setForm({...form,branch:e.target.value})}><option>Dumka</option><option>Ranchi</option></select></div>
   <div className="form-field"><label className="field-label">Room type</label><select className="field" value={form.type} onChange={e=>setForm({...form,type:e.target.value as Room["type"]})}><option>Computer Lab</option><option>Classroom</option><option>Studio</option></select></div>
   <div className="form-field"><label className="field-label">Seating capacity *</label><input className="field" type="number" min="1" step="1" required value={form.capacity} onChange={e=>setForm({...form,capacity:e.target.value})}/></div>
   <div className="form-field"><label className="field-label">Equipment / facilities</label><input className="field" value={form.equipment} onChange={e=>setForm({...form,equipment:e.target.value})} placeholder="Computers, projector, Wi-Fi"/></div>
   <div className="form-field"><label className="field-label">Status</label><select className="field" value={form.status} onChange={e=>setForm({...form,status:e.target.value as Room["status"]})}><option>Active</option><option>Inactive</option></select></div>
  </div><div className="modal-footer"><button type="button" className="secondary-btn" onClick={()=>setModal(false)}>Cancel</button><button className="primary-btn" type="submit"><Save size={13}/> Save classroom</button></div></form></div>}
  {notice&&<div className="toast" onClick={()=>setNotice("")}>{notice}</div>}
 </div>;
}
