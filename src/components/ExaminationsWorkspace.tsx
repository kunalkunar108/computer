"use client";
import { useEffect, useMemo, useState } from "react";
import { Plus, Search, Pencil, ClipboardList, Award, Users, X, Save, Download, FileSpreadsheet } from "lucide-react";

type Student={id:string;name:string;course:string;branch:string;batch:string;status:string};
type Exam={id:string;name:string;course:string;branch:string;batch:string;date:string;maxMarks:number;passMarks:number;status:"Scheduled"|"Completed"};
type Mark={examId:string;studentId:string;score:number|null;remarks:string};
type Props={students:Student[];branch:string};
type ExamForm={name:string;course:string;branch:string;batch:string;date:string;maxMarks:string;passMarks:string;status:Exam["status"]};
const seedExams:Exam[]=[
 {id:"EX-001",name:"November Computer Fundamentals Test",course:"DCA",branch:"Dumka",batch:"DCA-MOR-01",date:"2026-12-05",maxMarks:100,passMarks:40,status:"Scheduled"},
 {id:"EX-002",name:"ADCA Practical Assessment",course:"ADCA",branch:"Dumka",batch:"ADCA-MOR-01",date:"2026-11-25",maxMarks:100,passMarks:40,status:"Completed"},
 {id:"EX-003",name:"Tally Prime Monthly Test",course:"Tally Prime",branch:"Ranchi",batch:"TLY-AFT-01",date:"2026-12-08",maxMarks:50,passMarks:20,status:"Scheduled"}
];
const blank=():ExamForm=>({name:"",course:"DCA",branch:"Dumka",batch:"DCA-MOR-01",date:new Date().toISOString().slice(0,10),maxMarks:"100",passMarks:"40",status:"Scheduled"});
const grade=(score:number,max:number)=>{const p=score/max*100;return p>=90?"A+":p>=80?"A":p>=70?"B":p>=60?"C":p>=40?"D":"F"};
const pct=(score:number,max:number)=>Math.round(score/max*100);
export default function ExaminationsWorkspace({students,branch}:Props){
 const [exams,setExams]=useState<Exam[]>(seedExams),[marks,setMarks]=useState<Mark[]>([]),[loaded,setLoaded]=useState(false);
 const [selected,setSelected]=useState("EX-002"),[tab,setTab]=useState<"exams"|"marks"|"results">("exams");
 const [form,setForm]=useState<ExamForm>(blank()),[editing,setEditing]=useState<string|null>(null),[modal,setModal]=useState(false);
 const [query,setQuery]=useState(""),[notice,setNotice]=useState("");
 useEffect(()=>{try{const e=localStorage.getItem("instituteos_exams"),m=localStorage.getItem("instituteos_exam_marks");if(e)setExams(JSON.parse(e));if(m)setMarks(JSON.parse(m))}catch{}finally{setLoaded(true)}},[]);
 useEffect(()=>{if(loaded)localStorage.setItem("instituteos_exams",JSON.stringify(exams))},[exams,loaded]);
 useEffect(()=>{if(loaded)localStorage.setItem("instituteos_exam_marks",JSON.stringify(marks))},[marks,loaded]);
 const visible=useMemo(()=>exams.filter(e=>(branch==="All Branches"||e.branch===branch)&&[e.name,e.course,e.batch,e.branch].join(" ").toLowerCase().includes(query.toLowerCase())),[exams,branch,query]);
 const active=exams.find(e=>e.id===selected)||visible[0]||exams[0];
 const candidates=active?students.filter(s=>s.branch===active.branch&&(s.batch===active.batch||s.course===active.course)&&s.status!=="Completed"):[];
 const examMarks=active?marks.filter(m=>m.examId===active.id):[];
 const markFor=(id:string)=>examMarks.find(m=>m.studentId===id);
 const results=candidates.map(s=>({student:s,mark:markFor(s.id)})).filter(x=>x.mark&&x.mark.score!==null) as {student:Student;mark:Mark&{score:number}}[];
 const savedCount=results.length,passed=results.filter(x=>x.mark.score>=(active?.passMarks??0)).length;
 function saveExam(ev:React.FormEvent){ev.preventDefault();const max=Number(form.maxMarks),pass=Number(form.passMarks);if(!form.name.trim()||!form.batch.trim()||!Number.isInteger(max)||max<1||!Number.isInteger(pass)||pass<0||pass>max){setNotice("Check exam name, maximum marks and pass marks.");return}
 const item:Exam={id:editing||"EX-"+Date.now(),...form,name:form.name.trim(),maxMarks:max,passMarks:pass};setExams(p=>editing?p.map(e=>e.id===editing?item:e):[item,...p]);setSelected(item.id);setModal(false);setNotice("Exam saved.");}
 function editExam(e:Exam){setEditing(e.id);setForm({name:e.name,course:e.course,branch:e.branch,batch:e.batch,date:e.date,maxMarks:String(e.maxMarks),passMarks:String(e.passMarks),status:e.status});setModal(true)}
 function updateMark(studentId:string,value:string){const n=value===""?null:Number(value);if(n!==null&&(!Number.isFinite(n)||n<0||n>active.maxMarks))return;setMarks(p=>{const old=p.find(m=>m.examId===active.id&&m.studentId===studentId);return old?p.map(m=>m===old?{...m,score:n}:m):[...p,{examId:active.id,studentId,score:n,remarks:""}]})}
 function saveMarks(){if(!active)return;setExams(p=>p.map(e=>e.id===active.id?{...e,status:"Completed"}:e));setNotice("Marks saved in this browser.");setTab("results")}
 function exportCsv(){if(!active)return;const rows=[["Student ID","Student name","Batch","Marks","Maximum","Percentage","Grade","Result"],...results.map(x=>[x.student.id,x.student.name,x.student.batch,String(x.mark.score),String(active.maxMarks),String(pct(x.mark.score,active.maxMarks)),grade(x.mark.score,active.maxMarks),x.mark.score>=active.passMarks?"Pass":"Fail"] )];const csv=rows.map(r=>r.map(v=>'"'+v.replace(/"/g,'""')+'"').join(",")).join("\n");const url=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));const a=document.createElement("a");a.href=url;a.download=active.id+"-results.csv";a.click();URL.revokeObjectURL(url)}
 return <div className="exam-workspace">
  <div className="stats">
   <div className="stat-card"><div className="stat-top">Total examinations <ClipboardList size={16}/></div><div className="stat-value">{exams.filter(e=>branch==="All Branches"||e.branch===branch).length}</div><div className="stat-foot">Across selected branch scope</div></div>
   <div className="stat-card"><div className="stat-top">Completed exams <Award size={16}/></div><div className="stat-value">{exams.filter(e=>e.status==="Completed"&&(branch==="All Branches"||e.branch===branch)).length}</div><div className="stat-foot">Assessment records</div></div>
   <div className="stat-card"><div className="stat-top">Students assessed <Users size={16}/></div><div className="stat-value">{marks.filter(m=>m.score!==null&&exams.some(e=>e.id===m.examId&&(branch==="All Branches"||e.branch===branch))).length}</div><div className="stat-foot">Marks entered</div></div>
   <div className="stat-card"><div className="stat-top">Pass rate <Award size={16}/></div><div className="stat-value">{savedCount?Math.round(passed/savedCount*100):0}%</div><div className="stat-foot">For selected examination</div></div>
  </div>
  <div className="fees-tabs"><button className={tab==="exams"?"fees-tab active":"fees-tab"} onClick={()=>setTab("exams")}>Examinations</button><button className={tab==="marks"?"fees-tab active":"fees-tab"} onClick={()=>setTab("marks")}>Marks entry</button><button className={tab==="results"?"fees-tab active":"fees-tab"} onClick={()=>setTab("results")}>Results</button></div>
  {tab==="exams"?<section className="table-panel">
   <div className="filter-toolbar"><div className="search-wrap"><Search size={15}/><input className="search" placeholder="Search exam, course or batch..." value={query} onChange={e=>setQuery(e.target.value)}/></div><button className="primary-btn" onClick={()=>{setEditing(null);setForm(blank());setModal(true)}}><Plus size={14}/> Create examination</button></div>
   <div className="table-tools"><div><div className="panel-title">Examination schedule ({visible.length})</div><div className="panel-sub">Create assessments and open them to enter student marks.</div></div></div>
   <div className="table-wrap"><table><thead><tr><th>EXAMINATION</th><th>COURSE / BATCH</th><th>BRANCH</th><th>DATE</th><th>MARKS</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{visible.map(e=><tr key={e.id}><td><b>{e.name}</b><div className="sub-cell">{e.id}</div></td><td>{e.course}<div className="sub-cell">{e.batch}</div></td><td>{e.branch}</td><td>{e.date}</td><td>{e.maxMarks} max · {e.passMarks} pass</td><td><span className={"pill "+(e.status==="Completed"?"green":"blue")}>{e.status}</span></td><td><div style={{display:"flex",gap:5}}><button className="secondary-btn" onClick={()=>{setSelected(e.id);setTab("marks")}}>Enter marks</button><button className="icon-btn small-icon" onClick={()=>editExam(e)}><Pencil size={13}/></button></div></td></tr>)}</tbody></table>{!visible.length&&<div className="empty">No examinations found.</div>}</div>
  </section>:null}
  {tab!=="exams"&&<section className="table-panel">
   <div className="table-tools"><div><div className="panel-title">{tab==="marks"?"Marks entry":"Examination results"}</div><div className="panel-sub">Select an examination to view its students and assessment data.</div></div><select className="filter-select" value={active?.id||""} onChange={e=>setSelected(e.target.value)}>{visible.map(e=><option key={e.id} value={e.id}>{e.name} · {e.branch}</option>)}</select></div>
   {!active?<div className="empty">Create an examination first.</div>:tab==="marks"?<>
    <div className="filter-toolbar"><div><b>{active.name}</b><span className="sub-cell"> {active.batch} · Maximum {active.maxMarks} · Pass {active.passMarks}</span></div><button className="primary-btn" onClick={saveMarks}><Save size={13}/> Save marks & publish results</button></div>
    <div className="table-wrap"><table><thead><tr><th>STUDENT</th><th>STUDENT ID</th><th>COURSE / BATCH</th><th>MARKS OBTAINED</th><th>STATUS</th></tr></thead><tbody>{candidates.map(s=>{const m=markFor(s.id);return <tr key={s.id}><td><b>{s.name}</b></td><td>{s.id}</td><td>{s.course}<div className="sub-cell">{s.batch}</div></td><td><input className="field" style={{maxWidth:110}} type="number" min="0" max={active.maxMarks} step="1" placeholder="—" value={m?.score??""} onChange={e=>updateMark(s.id,e.target.value)}/></td><td>{m?.score===null||m?.score===undefined?<span className="pill orange">Not entered</span>:<span className={"pill "+(m.score>=active.passMarks?"green":"red")}>{m.score>=active.passMarks?"Pass":"Fail"}</span>}</td></tr>})}</tbody></table>{!candidates.length&&<div className="empty">No matching active students in this batch. Check the batch assignment and branch.</div>}</div>
   </>:<>
    <div className="filter-toolbar"><div><b>{active.name}</b><span className="sub-cell"> {results.length} of {candidates.length} students have marks</span></div><button className="secondary-btn" onClick={exportCsv}><Download size={13}/> Export CSV</button></div>
    <div className="table-wrap"><table><thead><tr><th>STUDENT</th><th>ID</th><th>MARKS</th><th>PERCENTAGE</th><th>GRADE</th><th>RESULT</th></tr></thead><tbody>{results.map(x=><tr key={x.student.id}><td><b>{x.student.name}</b></td><td>{x.student.id}</td><td>{x.mark.score} / {active.maxMarks}</td><td>{pct(x.mark.score,active.maxMarks)}%</td><td><span className="pill blue">{grade(x.mark.score,active.maxMarks)}</span></td><td><span className={"pill "+(x.mark.score>=active.passMarks?"green":"red")}>{x.mark.score>=active.passMarks?"Pass":"Fail"}</span></td></tr>)}</tbody></table>{!results.length&&<div className="empty">No published marks yet. Enter and save marks first.</div>}</div>
   </>}
  </section>}
  <div className="panel" style={{padding:15,marginTop:16}}><div className="panel-sub">Demo only: exams and marks are stored in this browser. Grades use percentage bands (A+ ≥90, A ≥80, B ≥70, C ≥60, D ≥40, F below 40). No server-side validation, external exam delivery or multi-device sync.</div></div>
  {modal&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(false)}}><form className="modal-card" onSubmit={saveExam}><div className="panel-head"><div><div className="panel-title">{editing?"Edit examination":"Create examination"}</div><div className="panel-sub">Configure the assessment and its target batch.</div></div><button type="button" className="icon-btn" onClick={()=>setModal(false)}><X size={16}/></button></div><div className="form-grid">
   <div className="form-field"><label className="field-label">Exam name *</label><input className="field" required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></div>
   <div className="form-field"><label className="field-label">Course *</label><select className="field" value={form.course} onChange={e=>setForm({...form,course:e.target.value})}>{["DCA","ADCA","Advanced Excel","Tally Prime","Graphic Design","Web Development"].map(c=><option key={c}>{c}</option>)}</select></div>
   <div className="form-field"><label className="field-label">Branch *</label><select className="field" value={form.branch} onChange={e=>setForm({...form,branch:e.target.value})}><option>Dumka</option><option>Ranchi</option></select></div>
   <div className="form-field"><label className="field-label">Batch *</label><input className="field" required value={form.batch} onChange={e=>setForm({...form,batch:e.target.value.toUpperCase()})}/></div>
   <div className="form-field"><label className="field-label">Exam date *</label><input className="field" type="date" required value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></div>
   <div className="form-field"><label className="field-label">Maximum marks *</label><input className="field" type="number" min="1" step="1" required value={form.maxMarks} onChange={e=>setForm({...form,maxMarks:e.target.value})}/></div>
   <div className="form-field"><label className="field-label">Pass marks *</label><input className="field" type="number" min="0" step="1" required value={form.passMarks} onChange={e=>setForm({...form,passMarks:e.target.value})}/></div>
   <div className="form-field"><label className="field-label">Status</label><select className="field" value={form.status} onChange={e=>setForm({...form,status:e.target.value as Exam["status"]})}><option>Scheduled</option><option>Completed</option></select></div>
  </div><div className="modal-footer"><button type="button" className="secondary-btn" onClick={()=>setModal(false)}>Cancel</button><button className="primary-btn" type="submit"><Save size={13}/> Save examination</button></div></form></div>}
  {notice&&<div className="toast" onClick={()=>setNotice("")}>{notice}</div>}
 </div>;
}
